# Packaging & Signing

From `out/` to installers a stranger's OS will trust. Covers electron-builder configuration, per-OS targets, ASAR, macOS Developer ID + notarization, Windows signing options, Linux realities, and the store-vs-direct decision.

**Version baseline (verified 2026-11-11):** electron-builder **26 stable (26.18.0**, npm registry; docs site v26 section) · Electron 45 (45.3.0) · @electron/fuses 2.1.3. The docs site's default landing pages describe **unreleased v27 ("next")** — v27-only changes are flagged below, not presented as current. Verified against electron.build/v26 docs (configuration, mac, win, nsis, linux, code-signing, notarization) and `app-builder-lib` source at tag v26.0.20.

> For native macOS distribution outside Electron (Xcode signing, Sparkle, App Store submission), see **osx-design-and-develop** (`references/lifecycle/direct-distribution.md`). For CI secret injection and the release pipeline, see [ci-release](ci-release.md). For update-feed requirements, see [auto-update](auto-update.md).

---

## 1. Configuration skeleton

electron-builder reads `electron-builder.yml` (or `package.json` `"build"`, or `--config`). Verified defaults: `asar: true`, `compression: normal`, `npmRebuild: true`, `forceCodeSigning: false`, `artifactName: ${productName}-${version}.${ext}`.

```yaml
# electron-builder.yml
appId: com.example.notesdesk        # CFBundleIdentifier (mac) / AppUserModelID (win)
productName: NotesDesk
directories:
  output: release
  buildResources: build
files:
  - out/**                          # electron-vite build output
  - package.json
asar: true
asarUnpack:
  - "**/*.node"                     # native modules must be real files
mac:
  target: [dmg, zip]                # zip REQUIRED for auto-update feed
  category: public.app-category.productivity
  hardenedRuntime: true             # default true; required for notarization
  entitlements: build/entitlements.mac.plist
  entitlementsInherit: build/entitlements.mac.inherit.plist
  notarize: true
win:
  target: [nsis]
  azureSignOptions:                 # OR signtoolOptions — never both
    publisherName: CN=Example Corp
    endpoint: https://eus.codesigning.azure.net
    codeSigningAccountName: example-signing
    certificateProfileName: example-public
linux:
  target: [AppImage, deb]
  category: Office
nsis:
  oneClick: false
  perMachine: false
  allowToChangeInstallationDirectory: true
  differentialPackage: true
publish:
  provider: github
  owner: example-org
  repo: notesdesk
```

Set `forceCodeSigning: true` in CI — the build then **fails** instead of silently producing an unsigned artifact. Dev dependencies are never packaged; production `node_modules` are included automatically.

## 2. Per-OS targets & artifact naming

| OS | Target | Use | Notes (verified v26 docs) |
|---|---|---|---|
| macOS | `dmg` | Consumer distribution | Default pair is **dmg + zip** |
| macOS | `zip` | **Auto-update feed** | Required for Squirrel.Mac; without it `latest-mac.yml` can't be created and `autoUpdater` errors |
| macOS | `pkg` | System-level/managed installs | Needs Developer ID **Installer** cert (`CSC_INSTALLER_LINK`) |
| macOS | `mas` / `mas-dev` | Mac App Store | Separate entitlements/sandbox regime (§7) |
| Windows | `nsis` | Default installer | oneClick default `true`; assisted installer via `oneClick: false` |
| Windows | `nsis-web` | Small web installer | Downloads the arch-matched package (7z) at install time; configure under `nsisWeb`, **not** `nsis`; offline fallback = package file beside installer |
| Windows | `msi` | Enterprise/GPO deployment | Cannot be dual-signed; sha256 only |
| Windows | `portable` | No-install exe | No auto-update |
| Linux | `AppImage` | Portable, default target | Never wrap an AppImage in another archive; needs FUSE at runtime |
| Linux | `deb` / `rpm` | Distro packages | Built via FPM; deb pulls `libsecret-1-0`, gtk3, nss etc. as deps |
| Linux | `pacman` | Arch | **Beta** — test thoroughly |
| Linux | `snap` / `flatpak` | Stores | Store-side signing/updates (§7) |

Artifact naming: keep defaults or set `artifactName` explicitly (NSIS default: `${productName} Setup ${version}.${ext}`). **Whatever you choose, the names in `latest*.yml` must match the uploaded assets** — the updater resolves downloads from the feed, not by guessing. Include arch in names when shipping x64 + arm64 (`${version}-${arch}.${ext}`) to avoid collisions.

macOS archs: ship `arm64` + `x64` separately, or `universal` (merged via @electron/universal — native modules must support both archs; test the merged binary, it can silently drop a slice).

## 3. ASAR

- `asar: true` (default) packs app source into `app.asar`: faster reads on Windows, avoids `MAX_PATH` issues, casual tamper resistance. **It is not encryption** — `npx asar extract` reads everything. Never put secrets in the bundle (see [hardening-and-auth](../security/hardening-and-auth.md) §10).
- `asarUnpack` for anything that must be a real file: `*.node` native modules, spawned binaries, files read by non-Node tools. electron-builder auto-detects some; be explicit.
- Pair with the `EnableEmbeddedAsarIntegrityValidation` + `OnlyLoadAppFromAsar` fuses (mac/win enforcement) — flipped in `afterPack`, **before signing**. Full fuse table and hook code: [hardening-and-auth](../security/hardening-and-auth.md) §7.
- Native modules: `npmRebuild: true` (default) rebuilds against Electron's headers; prebuilds (`prebuild-install`) avoid toolchain needs in CI. A module that fails rebuild fails the package step — surface it, don't `npmRebuild: false` it away.

## 4. macOS — Developer ID, hardened runtime, notarization

Verified: 2026-11-11 against electron.build/v26 code-signing + notarization docs.

**Certificate:** `Developer ID Application` (Apple Developer Program, $99/yr) for direct distribution. Mac App Store certs are a different type — using one for direct distribution yields "Package Invalid: the binary is not signed with a valid Developer ID certificate". `Developer ID Installer` signs `.pkg`.

**Signing env vars (names only — values live in CI secrets / dc):**

| Env var | Purpose |
|---|---|
| `CSC_LINK` | HTTPS URL, `file://`/local path, or **base64 `.p12`** |
| `CSC_KEY_PASSWORD` | Password for the `.p12` |
| `CSC_NAME` / `CSC_KEYCHAIN` / `CSC_IDENTITY_AUTO_DISCOVERY` | Keychain-identity selection (local builds) |
| `CSC_INSTALLER_LINK` / `CSC_INSTALLER_KEY_PASSWORD` | pkg installer cert |

**Hardened runtime:** `hardenedRuntime: true` (default) — mandatory for notarization on macOS 10.15+. Minimum Electron entitlements (both plists — the inherit plist covers helper/renderer processes):

```xml
<!-- build/entitlements.mac.plist (and .inherit.plist) -->
<dict>
  <key>com.apple.security.cs.allow-jit</key><true/>
  <key>com.apple.security.cs.allow-unsigned-executable-memory</key><true/>
  <!-- add ONLY if needed:
  com.apple.security.cs.disable-library-validation  (third-party frameworks/plugins)
  com.apple.security.device.camera / .microphone    (TCC-gated capture)
  com.apple.security.network.client / .server
  com.apple.security.files.user-selected.read-write -->
</dict>
```

**Notarization:** `mac.notarize: true` (boolean in v26; team ID comes from env). electron-builder integrates `@electron/notarize`, which drives Apple's **`notarytool`** — the legacy `altool` path is dead (Apple deprecated it in 2023; do not write new altool flows). Auth options:

| Option | Env vars | When |
|---|---|---|
| **App Store Connect API key (recommended for CI)** | `APPLE_API_KEY` (**base64-encoded `.p8` content**, not a path), `APPLE_API_KEY_ID`, `APPLE_API_ISSUER`, `APPLE_TEAM_ID` | No expiry, no 2FA; key created once in App Store Connect (Developer role; `.p8` downloads only once) |
| Apple ID | `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD` (app-specific, never the account password), `APPLE_TEAM_ID` | Simple setups; password rotation/2FA friction |
| Keychain profile | `APPLE_KEYCHAIN`, `APPLE_KEYCHAIN_PROFILE`, `APPLE_TEAM_ID` | Local dev (`notarytool store-credentials`) |

electron-builder submits, waits, and **staples automatically** — the stapled ticket lets Gatekeeper verify offline. Verify every release artifact:

```bash
spctl --assess --verbose --type exec release/mac-arm64/NotesDesk.app   # → accepted, source=Notarized Developer ID
xcrun stapler validate release/mac-arm64/NotesDesk.app               # → The validate action worked!
codesign --verify --deep --strict --verbose=2 release/mac-arm64/NotesDesk.app
```

Common failures: unsigned nested binaries (unpack `.node` files), missing JIT entitlement, hardened runtime off, wrong cert type, keychain locked in CI (`security set-key-partition-list`), Apple-side slowness (builder polls — check Apple system status before debugging your own pipeline).

## 5. Windows — signing options

Verified: 2026-11-11 against electron.build/v26 code-signing docs, `winOptions.ts` (v26.0.20), and Microsoft Learn (artifact-signing).

| Option | SmartScreen trust | CI-friendly | Cost/shape | Notes |
|---|---|---|---|---|
| **OV cert** (DigiCert/Sectigo/SSL.com…) | Builds with download reputation (days–weeks) | Yes — exportable `.pfx` | Annual cert | Most common; expect early SmartScreen prompts |
| **EV cert** | Immediate | **No** — hardware dongle/HSM | Annual cert + token | `certificateSubjectName` required; unusable in headless CI without cloud-HSM workarounds |
| **Azure Artifact Signing** (formerly **Trusted Signing**) | Immediate | Yes — service principal | Managed service, Basic/Premium SKU | **Renamed**: Microsoft Learn now documents it as *Artifact Signing*. Certs are short-lived (**72 h**, renewed daily) — timestamped signatures stay valid; some users report SmartScreen re-prompts per release as certs rotate. Identity validation is fast (org/individual) |

**`signtoolOptions` (v26 fields, verified from source):** `certificateFile` (`.pfx` path; prefer `WIN_CSC_LINK` env), `certificatePassword` (prefer `WIN_CSC_KEY_PASSWORD`), `certificateSubjectName` (EV, Windows-only), `certificateSha1`, `publisherName` (defaults to cert CN), `signingHashAlgorithms` (default `['sha1','sha256']` dual-sign; AppX/MSI sha256-only), `rfc3161TimeStampServer` (default `http://timestamp.digicert.com`), `timeStampServer` (legacy Authenticode), `additionalCertificateFile`, `sign` (custom hook: function or module path, invoked per hash pass).

**`azureSignOptions` (v26, verified):** required `publisherName`, `endpoint` (account URI, region-matched), `certificateProfileName`, `codeSigningAccountName`; optional `fileDigest` (default `SHA256`), `timestampRfc3161` (default `http://timestamp.acs.microsoft.com`), `timestampDigest` (default `SHA256`). Auth via `AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET`. **Mutually exclusive with `signtoolOptions`** — if both are set, Azure wins.

- **Always RFC3161-timestamp.** A timestamped signature survives cert expiry/rotation — non-negotiable with 72 h Artifact Signing certs.
- Env-var quirk: Windows env values cap at **8192 chars** — an oversized base64 cert must be re-exported without the full chain ("include all certificates in path" unchecked).
- Cross-signing Windows from macOS/Linux: use the `WIN_CSC_LINK`/`WIN_CSC_KEY_PASSWORD` pair while `CSC_LINK` holds the Apple cert.
- Custom sign hook (`win.signtoolOptions.sign`) for exotic HSM/cloud flows; `win.verifyUpdateCodeSignature` (default `true`) controls updater-side signature checks — see [auto-update](auto-update.md) §Feed security.
- **v27 drift (unreleased, verified from master source):** signing configs gain a `type` discriminator (`"signtool"`/`"azure"`), bare `publisherName` (non-DN) fails the build, HSM/PKCS11 configs appear (beta). Don't adopt until v27 ships.

## 6. Linux — signing realities

There is **no Gatekeeper/SmartScreen equivalent** for direct downloads: trust comes from your channel, not the OS.

| Channel | Integrity mechanism | What you should do |
|---|---|---|
| AppImage / deb / rpm direct download | None by default | HTTPS feed + **sha512 in `latest-linux.yml`** (updater verifies); publish checksums; optional GPG detached signatures for manual verifiers |
| Your own apt/dnf repo | Repo metadata signing (`Release.gpg` / RPM GPG) | Sign repo metadata, distribute the public key over HTTPS; this is what makes `apt install` trustworthy |
| AppImage embedded signature | `appimagetool --sign` | Optional; verification tooling is niche — don't rely on it as your primary trust story |
| Snap Store / Flathub | Store-side review + signing | The store signs; you manage uploads/keys (§7) |

`forceCodeSigning` has no Linux meaning — don't expect it to protect you. The deb target's dependency list (gtk3, nss, `libsecret-1-0`, …) is your real compatibility contract; test on a clean Ubuntu LTS and Fedora.

## 7. Store vs direct distribution — decide with the user

**This is an owner decision, not an engineering default.** Present the table, get an explicit choice, record it in the app brief ([app-brief-worksheet](../../assets/app-brief-worksheet.md)) before wiring targets. You can ship both, but each adds a build/config/test lane.

| Dimension | Direct (dmg/nsis/AppImage) | Mac App Store | Microsoft Store | Snap/Flathub |
|---|---|---|---|---|
| Updates | Your feed, electron-updater, staged rollout (§[auto-update](auto-update.md)) | Store handles; **electron-updater not used** | Store handles | Store handles |
| Signing | You (Developer ID / Authenticode) | Apple certs + sandbox | Store re-signs (MSIX) | Store infrastructure |
| Sandboxing | None imposed | **Mandatory App Sandbox** — JIT/entitlement limits, no `setLoginItemSettings`, portal-style file access | Lighter for win32/MSIX | Confinement + portals (camera/files via portal) |
| Review latency | None (notarization minutes) | Days, human review | Hours–days | Days (Flathub review) |
| Revenue cut | 0 (own payments) | 15–30% | 0–15% (terms vary) | 0 |
| API freedom | Full Electron surface | Reduced (sandbox) | Mostly full (win32) | Reduced (portals) |
| Best for | Full-featured desktop apps, fast iteration | Consumer reach, trust badge | Enterprise/consumer Windows reach | Linux discoverability |

MAS builds need `mas`/`mas-dev` targets, a separate provisioning profile + entitlements set, and lose several APIs in this skill's platform matrix — budget a real porting pass, not a flag flip.

> For MAS sandboxing/entitlements depth, see **osx-design-and-develop** (`references/lifecycle/sandboxing-entitlements.md`) and (`references/lifecycle/app-store-submission.md`).

## 8. Pre-publish verification table

| Check | macOS | Windows | Linux |
|---|---|---|---|
| Signature valid | `codesign --verify --deep --strict` | `signtool verify /pa /v <exe>` (or `Get-AuthenticodeSignature`) | Checksums match feed |
| Trust gate passes | `spctl --assess --type exec` | Clean-VM SmartScreen check (OV: expect early prompts) | n/a |
| Notarization stapled | `xcrun stapler validate` | n/a | n/a |
| Fuses flipped | `npx @electron/fuses read --app <path>` | same | same |
| Feed complete | `latest-mac.yml` + zip + blockmaps uploaded | `latest.yml` + exe + `.blockmap` | `latest-linux.yml` + artifacts |
| Installs & launches | Clean VM, first run | Clean VM, first run | Clean distro, AppImage + deb |
| Uninstall clean | App + support files | NSIS uninstaller (note `deleteAppDataOnUninstall` default `false`) | Package manager |

The feed-completeness row is the classic silent failure: a GitHub Release with installers but **no `latest*.yml`/`.blockmap`** looks fine to humans and breaks every updater. Gate it in CI ([ci-release](ci-release.md)).