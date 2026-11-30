# Release Readiness Checklist — Electron App

Go/no-go gate before any release. Copy per release, check every box with **evidence** (command output, CI run link, screenshot, ticket id) — an unchecked or unverified item blocks the gate. "Verified" means the packaged artifact was exercised, never that the dev server worked. House posture: velocity-first on speed, never on integrity — signing, data compatibility, and secret-hygiene gates do not bend.

**Release:** ______ · **Tag:** ______ · **Channel:** latest / beta / alpha · **Date:** ______ · **Owner:** ______

---

## 0. Prerequisites

- [ ] Distribution channel decision on record (direct / store / internal) — matches the build targets below
- [ ] Version bumped; semver matches the tag; CHANGELOG dated entry written
- [ ] No in-flight work bundled into this release (ship as gates pass)
- [ ] Schema/data migrations forward-only and additive; version N can read N+1's data (rollback-readable) — or explicit owner approval for anything destructive

## 1. CI matrix green

- [ ] Fast subset green on all target OSes: typecheck + lint + main/preload/renderer unit + IPC contract tests
- [ ] `electron-vite build` clean on each OS; native modules rebuilt per target (`install-app-deps`)
- [ ] Runner labels current (no retired images, e.g. `macos-14` retired 2026-11-02)
- [ ] Matrix packaged with `--publish never`; a single downstream release job owns publishing (no racing `--publish always`)
- [ ] `forceCodeSigning: true` set — an unsigned build fails loudly

## 2. macOS — signing & notarization (skip only if mac not shipped)

- [ ] Signed with **Developer ID Application** cert (not a Mac App Store cert); hardened runtime on
- [ ] Entitlements minimal (JIT + unsigned-executable-memory; capture entitlements only if used, with `NS*UsageDescription` strings)
- [ ] Notarization submitted via notarytool (`mac.notarize: true`, App Store Connect API key or Apple ID) and **accepted**
- [ ] Staple verified: `xcrun stapler validate <App>.app` → "The validate action worked!"
- [ ] Gatekeeper assessment: `spctl --assess --verbose --type exec <App>.app` → accepted, source=Notarized Developer ID
- [ ] Signature integrity: `codesign --verify --deep --strict --verbose=2 <App>.app`
- [ ] Targets include **dmg + zip** (zip is the update feed — never "optimized" away); arch coverage as briefed (arm64 + x64 or tested universal)
- [ ] Fuses flipped after pack / before sign; `resetAdHocDarwinSignature` handled on arm64

## 3. Windows — signing (skip only if win not shipped)

- [ ] Authenticode signature present: `signtoolOptions` (.pfx/EV) **or** `azureSignOptions` (Azure Artifact Signing) — never both configured
- [ ] `signtool verify /pa /v <installer>.exe` passes (or `Get-AuthenticodeSignature` = Valid)
- [ ] RFC3161 timestamp applied (non-negotiable with 72 h Artifact Signing certs)
- [ ] `publisherName` matches the signing cert subject; updater `verifyUpdateCodeSignature` left `true`
- [ ] Clean-VM first run: SmartScreen behavior as expected for the cert class (OV reputation vs immediate Artifact Signing trust)
- [ ] `app.setAppUserModelId` matches the installer; NSIS install / update / uninstall exercised

## 4. Linux — packaging & trust (skip only if linux not shipped)

- [ ] Artifacts per brief (AppImage / deb / rpm); sha512 checksums present in `latest-linux.yml` and match uploads
- [ ] HTTPS feed; optional GPG/repo signing if shipping an apt/dnf repo
- [ ] `.desktop` integration: menu entry, icon, `StartupWMClass` matches WM_CLASS (no duplicate dock icon)
- [ ] AppImage FUSE fallback documented (`--appimage-extract-and-run`); deb dependency list tested on clean Ubuntu LTS + Fedora
- [ ] Tray + secret-service behavior checked on GNOME **and** KDE, Wayland **and** X11 (no absolute window positioning on Wayland)

## 5. Updater feed & channel test

- [ ] Feed complete: `latest.yml` + `latest-mac.yml` + `latest-linux.yml` (per shipped OS) + `.blockmap` files + installers, all uploaded
- [ ] Asset names in the ymls exactly match the uploaded artifacts; `electronUpdaterCompatibility >= 2.16`
- [ ] **Update from the previous released version proven per OS**: old install → staging feed → update → version + data intact → relaunch (dev mode is wiring proof only)
- [ ] Channel wiring: GitHub provider sets `channel` explicitly; beta tags emit `beta*.yml` (`generateUpdatesFilesForAllChannels: true`)
- [ ] Staged rollout set (`stagingPercentage`) with a named watcher and halt conditions
- [ ] Promotion rule respected: a consumed beta promotes the **identical binaries** under the stable version — never rebuilt
- [ ] Unhappy paths checked: interrupted download, sha512 mismatch rejected, yml 404 backs off without crashing

## 6. Security gate

- [ ] `references/security/hardening-and-auth.md` §12 ship checklist walked item-by-item with pass/fail/NA + evidence
- [ ] Fuse audit on packaged mac/win artifacts: `npx @electron/fuses read --app <artifact>` — RunAsNode off, cookie encryption on, ASAR integrity on, file-protocol privileges off
- [ ] No secrets in bundle: strings/asar-extract scan of the release artifact; source maps disabled in production renderer
- [ ] safeStorage fail-closed proven (Linux without a secret service → no plaintext persistence)
- [ ] OIDC (if shipped): system-browser flow e2e; state-mismatch and timeout paths tested; public-client sign-off on record

## 7. Smoke & accessibility pass (packaged builds, per OS)

- [ ] 3–5 critical journeys from the test strategy pass on each shipped OS (launch → sign-in → core action → persist → relaunch)
- [ ] Clean-VM / clean-distro first run: no Gatekeeper/SmartScreen wall, no missing-dependency crash
- [ ] Keyboard-only pass; screen-reader spot check (VoiceOver / NVDA / Orca per OS); async results announced
- [ ] Scaling 100/125/150/200% no clipping; dark mode + reduced motion correct
- [ ] Denial paths graceful (camera/mic/screen/notification denied)

## 8. Secrets hygiene

- [ ] CI secrets referenced by **NAME** only in workflows, docs, and logs — no values anywhere in the repo or chat
- [ ] No signing secrets on PR workflows (fork PRs never see them); `release` environment scoped with required reviewers
- [ ] Publish tokens scoped to the release repo; rotation path known (a leaked publish token is a supply-chain incident)
- [ ] House dev/CI secrets referenced by dc/Infisical key name only

## 9. Rollback path

- [ ] Previous release artifacts archived — pulling a bad release is a **higher-version republish** of prior code, not a same-version re-upload
- [ ] Data compatibility confirmed (gate 0): rollback cannot strand N+1-written data
- [ ] Crash-loop safety: boot counter / safe mode verified (an update that bricks launch must not brick recovery)
- [ ] Rollback runbook written: feed revert steps, channel pin, user messaging, owner on call

---

## Verdict

| Gate | Result (go / no-go / NA) | Evidence |
|------|--------------------------|----------|
| 0 Prerequisites | | |
| 1 CI matrix | | |
| 2 macOS signing | | |
| 3 Windows signing | | |
| 4 Linux packaging | | |
| 5 Updater feed | | |
| 6 Security | | |
| 7 Smoke & a11y | | |
| 8 Secrets hygiene | | |
| 9 Rollback | | |

**Decision:** GO / NO-GO · **Approver:** ______ · **Date:** ______

Any no-go blocks publication of the draft release. A green pipeline is not a released app — the draft goes public only after this record is complete.