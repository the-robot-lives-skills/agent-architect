# Auto-Update

An Electron app that can't update is a dead app: no security patches, no fixes, a growing tail of broken installs. This doc covers electron-updater mechanics, feeds, channels, staged rollout, install UX, rollback, and feed security.

**Version baseline (verified 2026-11-11):** electron-updater **6.8.11** (npm) · electron-builder **26 stable (26.18.0)** · Electron 45 (45.3.0). Verified against electron.build/v26 auto-update + release-using-channels docs, and electron-updater source at tag v26.0.20 (`AppUpdater.ts`, updater classes). **v27 ("next", unreleased) changes are flagged, not current** — the docs site's default pages describe v27; don't copy them into a v26 app.

> For signing prerequisites (mac updates require a signed app), see [packaging-and-signing](packaging-and-signing.md). For publish wiring and feed-asset gates, see [ci-release](ci-release.md). For update-path test automation, see **sdet-engineer** (`references/ui/desktop-app-ui-testing.md`).

---

## 1. Which updater

Use **`electron-updater`** (the electron-builder project's package), not Electron's built-in `autoUpdater` (Squirrel.Mac only — no Windows/Linux, no channels/staging). Install as a runtime dependency:

```ts
import { autoUpdater } from 'electron-updater'
// TypeScript/ESM quirk (verified v26 docs): the package is CJS; if the named
// import misbehaves under your bundler, use:
//   import electronUpdater from 'electron-updater'
//   const { autoUpdater } = electronUpdater
```

- electron-builder bakes **`app-update.yml`** into `resources/` at package time from your `publish` config. **Do not call `setFeedURL`** — it overrides the baked config and drifts from what CI publishes.
- Minimal wiring is two lines (`import` + `autoUpdater.checkForUpdatesAndNotify()`); production wiring is §7.
- The updater is inert unless `app.isPackaged` (or `forceDevUpdateConfig`, §9).

## 2. Providers

| Provider | Config | Notes |
|---|---|---|
| **GitHub Releases** | `publish: { provider: github, owner, repo }` | Default choice; assets + `latest*.yml` on a release. Private repos: `GH_TOKEN` on the **user machine** + `private: true` — special cases only (API rate limit 5000 req/user/h; one check ≈ 3 requests) |
| **Generic HTTP(S)** | `publish: { provider: generic, url: 'https://dl.example.com/notesdesk' }` | Any static host/CDN; you upload artifacts + metadata yourself (CI's job) |
| **S3 / DigitalOcean Spaces** | `provider: s3` / `spaces` | Bucket hosting; builder uploads automatically |
| **Keygen** | `provider: keygen` | Licensed-distribution flows |

Whatever the provider: **HTTPS only**, and the feed files are part of the release artifact set (§4).

## 3. Per-OS support matrix (verified)

Verified: 2026-11-11 against the v26 auto-update docs ("macOS: DMG", "Linux: AppImage, DEB, Pacman and RPM") and v26 source (`MacUpdater`, `NsisUpdater`, `AppImageUpdater`, `DebUpdater`, `RpmUpdater`, `PacmanUpdater` all present).

| OS | Updatable targets | Hard requirements | Mechanics |
|---|---|---|---|
| macOS | dmg distribution **+ zip** | **App must be code signed** or updates fail; `zip` target required or `latest-mac.yml` can't be generated → `autoUpdater` error. Default `dmg+zip` covers it — don't "optimize" zip away | Squirrel.Mac stages the downloaded zip and applies it on relaunch |
| Windows | **NSIS only** (Squirrel.Windows unsupported) | Signed installer; `verifyUpdateCodeSignature` default `true` | Full or **differential** download via `.blockmap`; installer runs on quit (silent or visible, §6) |
| Linux | **AppImage, DEB, RPM, Pacman** | Feed + sha512; pacman *target* is beta | AppImage replaces the file in place; deb/rpm/pacman updaters exist in current electron-updater — **the install mechanism (package-tool invocation, elevation prompts) is not detailed in the v26 docs: verify behavior on each target distro before promising users silent updates** |

Old folklore to unlearn: "mac updates need zip, not dmg" (you need **both** — dmg for humans, zip for the feed) and "Linux updates are AppImage-only" (no longer true in electron-updater 6.x).

## 4. Feed files — the release contract

| File | Platform | Contents |
|---|---|---|
| `latest.yml` | Windows | version, files[] (url, sha512, size), releaseDate, optional stagingPercentage |
| `latest-mac.yml` | macOS | same shape; points at the **zip** |
| `latest-linux.yml` | Linux | same shape; per-target entries |
| `*.blockmap` | win (NSIS) | Content-defined chunk map enabling differential downloads |
| Channel variants (`beta.yml`, `beta-mac.yml`, …) | all | Generated when `generateUpdatesFilesForAllChannels: true` (§5) |

The updater downloads the yml, compares versions, downloads the artifact, **verifies sha512**, then installs. A release missing its yml or blockmap is broken for every existing user even though the download page looks fine — CI must gate asset completeness ([ci-release](ci-release.md)). `electronUpdaterCompatibility` defaults to `>=2.15`; new projects should set `>= 2.16` (files[] metadata era).

## 5. Channels & promotion

Verified: 2026-11-11 against the v26 release-using-channels tutorial.

- Channels by stability: `latest` (stable) → `beta` → `alpha`. A user on `beta` receives beta **and** latest; `alpha` receives all three.
- Build side: version suffix drives the channel — `1.4.0-beta.1` + `generateUpdatesFilesForAllChannels: true` emits per-channel ymls. Setting that flag also auto-sets `allowDowngrade: true`.
- Client side: `autoUpdater.channel = 'beta'` (setter also forces `allowDowngrade = true`). `allowPrerelease` is **GitHub-provider only** and auto-true when the *current* version has prerelease components.
- **GitHub gotcha (verbatim from docs):** "Github release does not respect the version in the version tag even if `detectUpdateChannel` is true" — set `channel` explicitly in the GitHub publish options.
- **Promotion = same artifacts, new metadata.** To promote `1.4.0-beta.1` to stable: release `1.4.0` pointing at the *identical binaries* (or drop the suffix and rebuild **before** anyone consumes the beta — once sha512s are in the wild, never rebuild the same version). Mark the GitHub release non-prerelease and ensure `latest*.yml` references the promoted assets. Rebuilding a consumed version changes hashes and strands users.

## 6. Staged rollout, install UX & quitAndInstall

**Staged rollout (verified):** add `stagingPercentage: 10` (0–100) to the channel yml — the updater rolls a per-install dice and only that fraction updates. Ramp 10 → 50 → 100 while watching crash/error telemetry. **To pull a bad release you must publish a version number higher than the broken one** (with the fix or the old code) — re-uploading the same version leaves already-updated users stuck (docs are explicit).

**Defaults (verified from v26 `AppUpdater.ts`):**

| Property | v26 default | Meaning |
|---|---|---|
| `autoDownload` | `true` | Download as soon as an update is found |
| `autoInstallOnAppQuit` | `true` | Install pending update when the app quits |
| `autoRunAppAfterInstall` | `true` | Relaunch after a **non-silent** install |
| `allowPrerelease` | `false` (auto-true if current version is prerelease; GitHub only) | |
| `allowDowngrade` | `false` | Only honored when channel differs |
| `channel` | `null` | Falls back to baked config |
| `disableDifferentialDownload` | `false` | **NSIS only** — force full installer download |
| `disableWebInstaller` | `false` in v26 | **v27 flips default to `true`** (web-installer packages may lack signature verification; rejected with `ERR_UPDATER_WEB_INSTALLER_DISABLED`) |

**`quitAndInstall` (v26, verified):** `quitAndInstall(isSilent?: boolean, isForceRunAfter?: boolean)` — call only after `update-downloaded`. It closes all windows **first**, then emits `before-quit` (different from a normal quit — save-work guards must run before you call it). `isSilent` is **Windows-only** (default `false`); `isForceRunAfter` only applies when `isSilent === true` and is not applicable to macOS; use `autoRunAppAfterInstall = false` to suppress relaunch otherwise.
**v27 drift (unreleased):** options-object form `quitAndInstall({ isSilent, isForceRunAfter, waitUntilNextLaunch })`, `autoInstallOnAppQuit` replaced by `autoInstallEvent` (three install timings), positional form kept as a deprecated shim (removal announced v28). Write v26 code today; migrate when v27 ships.

**UX patterns — pick deliberately:**

| Pattern | Wiring | When |
|---|---|---|
| Silent background + install on quit | defaults (`autoDownload: true`, `autoInstallOnAppQuit: true`) + `checkForUpdatesAndNotify()` | Consumer apps; least friction. Default notification: "A new update is ready to install … will be automatically installed on exit" |
| Prompt to download, prompt to restart | `autoDownload: false`; on `update-available` show dialog → `downloadUpdate()`; on `update-downloaded` → "Restart now / Later" → `quitAndInstall()` | Pro tools with long-running work; never restart under unsaved state |
| Forced (security) | Server-side minimum-version gate: app refuses to operate below min version, updates immediately | Compromise/credential fixes only; heavy-handed, rare |

Never interrupt unsaved work: run your save/dirty-state guard **before** `quitAndInstall`, offer "Later", and re-prompt on next quit. Check on startup (delayed a few seconds) and every few hours; back off on error.

## 7. Production wiring sketch

```ts
// src/main/updater.ts
import { autoUpdater } from 'electron-updater'

export function initUpdater(dialogs: UpdateDialogs): void {
  if (!app.isPackaged) return
  autoUpdater.autoDownload = false                 // prompt-first for a pro tool
  autoUpdater.autoInstallOnAppQuit = true          // pending update lands on quit

  autoUpdater.on('update-available', (info) => dialogs.offerDownload(info))
  autoUpdater.on('download-progress', (p) => dialogs.progress(p.percent))
  autoUpdater.on('update-downloaded', (info) => dialogs.offerRestart(info))
  autoUpdater.on('error', (err) => log.warn('updater', err)) // never crash the app

  dialogs.onDownloadAccepted(() => autoUpdater.downloadUpdate())
  dialogs.onRestartAccepted(async () => {
    if (await hasUnsavedWork()) { dialogs.defer(); return }
    autoUpdater.quitAndInstall(false, true)        // v26 positional form
  })

  setTimeout(() => autoUpdater.checkForUpdates().catch(log.warn), 5_000)
  setInterval(() => autoUpdater.checkForUpdates().catch(log.warn), 4 * 3600_000)
}
```

Events (verified v26): `checking-for-update`, `update-available`, `update-not-available`, `download-progress` (`{ bytesPerSecond, percent, total, transferred }`), `update-downloaded`, `update-cancelled`, `error`, `appimage-filename-updated` (Linux AppImage).

## 8. Rollback strategy

There is **no built-in downgrade button**: `allowDowngrade` only applies when the channel differs. Plan rollback before you need it:

1. **Feed rollback:** publish a *higher* version containing the previous good code (the staging-pull rule, §6). Users converge forward onto old behavior. Keep the previous release's artifacts archived so this is a republish, not a rebuild.
2. **Data compatibility is the real constraint:** a rollback is only safe if version N+1's data migrations are readable by N. Forward-only, additive migrations (new columns/files with defaults); never destructive changes without an explicit owner decision. If N+1 wrote data N can't read, your rollback is a data-loss event — gate migrations accordingly.
3. **Crash-loop safety:** persist a boot counter; after k failed launches, start in safe mode (disable plugins/GPU, skip auto-update install, offer reinstall link). An update that bricks launch must not also brick recovery.
4. **Halt conditions:** define before rollout — crash-rate delta, error-telemetry spike, support volume. Staged rollout only works if someone watches the ramp.

## 9. Feed security

- **HTTPS everywhere**; the yml is trust-bearing metadata — serve it from the same authenticated channel as the artifacts.
- **sha512** of every artifact is in the yml and verified by the updater before install.
- **macOS:** Squirrel.Mac requires a valid code signature (same Developer ID) — unsigned updates simply fail. This is why signing is an update prerequisite, not just a Gatekeeper tax.
- **Windows:** `verifyUpdateCodeSignature` (default `true`) checks the downloaded installer's Authenticode signature against the expected publisher. Custom verifier contract (verified v26): `(publisherName: string[], path: string) => Promise<string | null>` — return `null` on success, an error message on failure. **Never disable it** to "fix" a publisher mismatch; fix the cert/config.
- **Publish credentials are release-critical secrets:** `GH_TOKEN`/cloud keys live in CI (names only in docs/config — see [ci-release](ci-release.md)); a leaked publish token lets an attacker ship signed-feed malware to your entire install base. Scope tokens to the release repo, rotate on suspicion, never embed in the app.
- v27 note: web-installer (`nsis-web`) update packages are rejected by default (`disableWebInstaller: true`) because they may bypass signature verification — prefer full NSIS installers for update feeds.

## 10. Testing updates (dev ≠ proof)

- Dev wiring: `dev-app-update.yml` in the project root mirroring `publish`, plus `autoUpdater.forceDevUpdateConfig = true`. This tests **wiring only**.
- AppImage dev quirk (verified docs): "APPIMAGE env is not defined" → set `process.env.APPIMAGE` as a workaround, but prefer testing the installed AppImage.
- Real proof (release gate): install the **previous released version** on each OS, point it at a staging feed (generic provider on a local/static host works), run the update, verify version + data intact + relaunch. Repeat per channel you ship. Manual or staged-feed automation — see the gate table in [testing-strategy](testing-strategy.md).
- Test the unhappy paths: interrupted download (resume/retry), sha512 mismatch (reject), yml 404 (backoff, no crash), downgrade attempt (refused unless channel rules allow).