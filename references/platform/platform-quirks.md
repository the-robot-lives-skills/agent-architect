# Platform Quirks — macOS / Windows / Linux

One codebase, three operating-system contracts. This is the per-OS matrix of the things that actually bite: paths, prompts, GPU/Wayland, first-run trust, lifecycle, tray, keys, DPI, auto-start. Consult it before writing any OS-touching code, and test on real instances of each OS — VMs and CI catch most, but GPU, tray, and portal behavior need real desktops.

**Version baseline (verified 2026-11-11):** Electron 45 stable (45.3.0). Electron API claims verified against electronjs.org/docs/latest/api/app; Wayland claims against the official Electron blog "Tech Talk: How Electron went Wayland-native" (electronjs.org/blog/tech-talk-wayland, March 2026). OS behavior (Gatekeeper, SmartScreen, portals) drifts with OS releases — re-check on major OS updates.

> For deep macOS work (Xcode, Sparkle, App Store, entitlements), see **osx-design-and-develop** (`references/lifecycle/direct-distribution.md`). For the cross-OS test matrix, see **sdet-engineer** (`references/ui/desktop-app-ui-testing.md`).

---

## 1. Paths & data locations

Never hardcode paths. `app.getPath(name)` resolves per-OS; `userData` = `appData` + your app name (from `productName`/`name` in package.json — renaming the product **moves the data directory**, so plan migrations).

| `getPath` name | macOS | Windows | Linux |
|---|---|---|---|
| `userData` | `~/Library/Application Support/<name>` | `%APPDATA%/<name>` (Roaming) | `$XDG_CONFIG_HOME/<name>` or `~/.config/<name>` |
| `appData` | `~/Library/Application Support` | `%APPDATA%` | `~/.config` |
| `logs` | `~/Library/Logs/<name>` | `<userData>/logs` | `<userData>/logs` |
| `temp` | `$TMPDIR` (per-user, sandboxed) | `%TEMP%` | `/tmp` (or `$TMPDIR`) |
| `home` | `~` | `%USERPROFILE%` | `~` |
| `exe` | inside `.app/Contents/MacOS/` | install dir | AppImage mount / install dir |
| `desktop` / `documents` / `downloads` | localized user dirs | localized user dirs (OneDrive redirection possible) | XDG user dirs (may be localized/absent) |

- Verified: 2026-11-11 against the `app` API docs — Windows app names must avoid reserved characters `< > : " \ / | ? *` or directory creation can fail. Store your files in a **subdirectory** of `userData`, not loose in it.
- Linux: respect XDG (`$XDG_CONFIG_HOME`, `$XDG_DATA_HOME`, `$XDG_CACHE_HOME`) — don't assume `~/.config` when XDG vars are set.
- Windows: paths can exceed `MAX_PATH` (260) under deep `node_modules`/NSIS dirs — keep install paths short; long-path awareness is not universal across tools.
- macOS: a quarantined app launched from a DMG can run under **App Translocation** (randomized read-only mount path) — never resolve resources relative to `process.cwd()` or the exe path; use `app.getAppPath()` / `process.resourcesPath`.
- Case sensitivity: macOS APFS is usually case-**insensitive**, Linux ext4 case-**sensitive**, Windows NTFS case-insensitive-but-preserving. A `require('./Foo')` vs `foo.js` mismatch ships fine from mac and dies on Linux. Enforce with lint/CI on Linux.

## 2. Permissions & privacy prompts

| Capability | macOS | Windows | Linux |
|---|---|---|---|
| Camera / mic | TCC prompt; requires `NSCameraUsageDescription` / `NSMicrophoneUsageDescription` in Info.plist (`mac.extendInfo`) **and** hardened-runtime entitlements (`com.apple.security.device.camera`/`.microphone`) | Settings → Privacy & security → Camera/Microphone; per-app toggle, no in-flow prompt for desktop apps | Portal/ PipeWire-dependent; no unified prompt; camera access varies by compositor |
| Screen capture | TCC **Screen Recording** permission (System Settings → Privacy); `desktopCapturer`/`getDisplayMedia` trigger it; re-prompt after updates if unsigned | No per-app prompt for desktop capture;.Graphics.Capture APIs available | `xdg-desktop-portal` ScreenCast; on Wayland this is the **only** sanctioned path; portal version matters |
| Files & folders | TCC prompts for Desktop/Documents/Downloads/external volumes on first access | No prompt (ACLs apply); OneDrive Known Folder Move can relocate targets | No prompt; Flatpak/sandbox needs portal file dialogs |
| Notifications | User prompt on first notification; per-app in System Settings | Per-app toggle in Settings; toast XML for rich notifications | `org.freedesktop.Notifications` daemon; appearance/behavior varies per DE |
| Accessibility / input monitoring | TCC prompt (needed for some global input hooks) | n/a | n/a |
| Location | TCC + `NSLocationUsageDescription` | Settings privacy toggle | GeoClue/portal, spotty |

```yaml
# electron-builder.yml — macOS usage descriptions
mac:
  extendInfo:
    NSCameraUsageDescription: "NotesDesk uses the camera to scan documents."
    NSMicrophoneUsageDescription: "NotesDesk records voice notes."
```

Electron-level permission gating (`setPermissionRequestHandler`) is covered in [hardening-and-auth](../security/hardening-and-auth.md) §6 — OS prompts are a second, independent gate. Design for denial: every permission-dependent feature needs a graceful "not available / enable in Settings" state.

## 3. GPU, hardware acceleration & Wayland

**Wayland (verified 2026-11-11 against electronjs.org/blog/tech-talk-wayland):**

- **Electron ≥38.2 supports native Wayland out of the box** (Chromium's default flip); the old `--ozone-platform=wayland` / `ELECTRON_OZONE_PLATFORM_HINT` workarounds are obsolete on current majors — don't ship them.
- Electron 41 added client-side decorations in all window configurations, including frameless.
- Native Wayland fixes fractional-scaling blur (the classic XWayland 150% problem), enables HiDPI/VRR/HDR, better transparency, and `win.setOpacity()` on Linux.
- **APIs that do not work on native Wayland:** `win.setPosition(x, y)` and `screen.getCursorScreenPoint()` — global coordinates are deliberately forbidden. Code that positions windows absolutely (multi-window layouts, custom drag) must feature-detect and degrade.
- `desktopCapturer` and `globalShortcut` are **more restricted** — they depend on the desktop environment and xdg-portal versions. `win.focus()` behaves per xdg-activation: GNOME shows a notification, KDE flashes the panel icon — neither steals focus silently.
- Compositor fragmentation is real: test on **GNOME and KDE** (plus a tiling compositor like Niri if you target enthusiasts), on a current distro (blog suggests Ubuntu 25.10+/Fedora 43+ era). Electron runs a Wayland CI job upstream; you should run a Wayland session in your own e2e matrix.
- Older Electron (<38.2) or forced X11: `--ozone-platform=x11` runs under XWayland — accept blur at fractional scale, or pin integer scaling.

**GPU generally:**

| Symptom | Platform | Mitigation |
|---|---|---|
| Black/blank window, GPU process crash loops | Windows (driver blocklist), Linux (VA-API) | `app.disableHardwareAcceleration()` as a fallback toggle (user setting, not default); collect `chrome://gpu`-equivalent via `app.getGPUFeatureStatus()` |
| Tearing/flicker on hybrid graphics | Windows laptops | Prefer default ANGLE/D3D path; don't force `--use-gl` variants without evidence |
| Software rendering slow | CI/headless Linux | Expected under xvfb/llvmpipe — don't judge perf from CI |
| Video decode broken | Linux | VA-API driver-dependent; gate hardware decode behind a runtime check |

Call `app.disableHardwareAcceleration()` **before `app.whenReady()`** if you must. Keep a remote-config/CLI escape hatch (`--disable-gpu`) for support.

## 4. Installers & first-run trust

| OS | Gate | What you must do | Failure UX if you don't |
|---|---|---|---|
| macOS | Gatekeeper + notarization | Developer ID Application cert, hardened runtime, notarize + staple (see [packaging-and-signing](../lifecycle/packaging-and-signing.md)) | "App can't be opened — Apple cannot check it for malicious software"; unsigned ad-hoc builds show "damaged" after quarantine |
| Windows | SmartScreen + Mark-of-the-Web | Authenticode sign; OV builds reputation over downloads, EV/Artifact Signing trust is immediate | "Windows protected your PC" blue dialog; users must click "More info → Run anyway" |
| Linux | No OS gate | `.desktop` integration, icons, correct `StartupWMClass`; package via AppImage/deb/rpm | App runs but has no menu entry, wrong taskbar icon, or no MIME association |

- macOS quarantine (`com.apple.quarantine` xattr) applies to anything downloaded; first launch triggers the Gatekeeper assessment. Stapled notarization makes this work offline.
- Windows: downloaded files carry MotW; unsigned or low-reputation binaries get the SmartScreen wall. Azure **Artifact Signing** (formerly Trusted Signing) gives immediate trust but short-lived certs — see the reputation caveat in [packaging-and-signing](../lifecycle/packaging-and-signing.md) §Windows.
- Linux desktop integration: electron-builder generates the `.desktop` file; set `linux.desktop.entry` (`Name`, `Comment`, `Categories`, `Keywords`, `StartupWMClass`) and `desktopName` in package.json. `StartupWMClass` must match the window's WM_CLASS or the dock shows a duplicate generic icon. AppImage needs FUSE at runtime (Ubuntu 22.04+ ships libfuse2 only optionally — document `--appimage-extract-and-run` as the fallback).
- First-run experience: never block the main window on a network call; show the UI, sync after. macOS users expect the window immediately; Windows users expect a splash only if it's fast.

## 5. Single instance & app lifecycle

Verified: 2026-11-11 against the `app` API docs.

```ts
const gotLock = app.requestSingleInstanceLock()
if (!gotLock) {
  app.quit() // second instance: params already forwarded to the primary
} else {
  app.on('second-instance', (_e, argv, workingDirectory) => {
    const win = getMainWindow()
    if (win) {
      if (win.isMinimized()) win.restore()
      win.focus()
      handleArgv(argv, workingDirectory) // deep links / file opens
    }
  })
}
```

| Behavior | macOS | Windows | Linux |
|---|---|---|---|
| Finder/Explorer double-launch | OS enforces one instance; emits `open-file`/`open-url` | New process every time — your lock handles it | New process every time — your lock handles it |
| CLI launch | **Bypasses** the OS single-instance mechanism — the lock is still required | n/a | n/a |
| `second-instance` payload | argv + workingDirectory + additionalData; **32 MB message cap** (mac/Linux) — larger payloads are dropped silently | same shape, no documented cap | same 32 MB cap |
| argv fidelity | Order may change, args may be appended; args omitted if launched by a different user | same | same |
| Dock/taskbar click with no windows | `activate` event (`hasVisibleWindows`) — recreate the window | Taskbar pin launches a new process → lock → focus | Launcher re-exec → lock → focus |
| All windows closed | Convention: **stay running** (dock icon persists); quit on Cmd+Q | Convention: quit | Convention: quit (tray apps excepted) |

```ts
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createMainWindow()
})
```

Note: `window-all-closed` is **not** emitted on Cmd+Q / `app.quit()` (that path goes `before-quit` → `will-quit`). The default without a listener is to quit on all platforms.

## 6. Tray & menus

| Aspect | macOS | Windows | Linux |
|---|---|---|---|
| Icon format | PNG **template image** (black + alpha, named `*Template.png`, `@2x` variant) — auto-inverts for dark menu bar | `.ico` (multi-resolution: 16/24/32/48/256) | PNG (22/24px typical); color icon |
| Click semantics | Left-click opens the tray menu (set via `tray.setContextMenu`); `click` event rarely fires as expected | `click`/`double-click` events fire; menu on right-click by convention | Varies: StatusNotifier hosts may only support context menu |
| Backend | Native menu bar extra | Shell_NotifyIcon | StatusNotifierItem (KDE/modern GNOME) vs legacy XEmbed — GNOME needs the AppIndicator extension; some DEs show nothing |
| Tooltip / title | `tray.setTitle()` (menu bar text, mac-only) | tooltip | tooltip support inconsistent |

- Build the tray menu with `Menu.buildFromTemplate`; keep it short — tray menus are not navigation.
- **macOS app menu is load-bearing:** without a proper application menu containing the standard **edit roles** (`undo`, `redo`, `cut`, `copy`, `paste`, `selectAll`), Cmd+C/V/X **do not work in text inputs** — Chromium routes them through the menu. Always build the full default menu (with `role: 'editMenu'`, `windowMenu`, etc.) and customize from there, on every platform (it also gives Windows/Linux proper accelerators).
- Tray-only apps: set `app.dock.hide()` (mac) / skip taskbar (`skipTaskbar: true`) deliberately, and provide a visible quit path — a hidden app with no tray icon on a DE that lacks StatusNotifier is a support ticket.

## 7. Keyboard accelerators

| Concern | Rule |
|---|---|
| Modifier alias | Use `CommandOrControl` (`CmdOrCtrl`) in accelerators — resolves to Cmd on macOS, Ctrl elsewhere. Never hardcode `Ctrl` for user-facing shortcuts |
| macOS conventions | Cmd+Q quit, Cmd+W close window, Cmd+, preferences, Cmd+H hide — wire via menu roles, not custom handlers |
| Text editing | mac relies on menu roles (§6); also `Option+Arrow` word-jump, `Cmd+Arrow` line-jump come free with native edit roles |
| Alt vs Option | `Alt` maps to Option on mac — Option+letter produces special characters in text fields; avoid Alt+letter shortcuts that conflict with typing |
| F-keys / media keys | OS-reserved on some platforms (mac F11/F12, mission control); don't claim them by default |
| `globalShortcut` | System-wide hotkeys: mac may require Accessibility permission; **Wayland restricts global shortcuts** (portal-dependent, §3); always register with failure handling and let users rebind |
| Conflict policy | Register accelerators in one place (menu + a shortcut map); detect and surface conflicts instead of silently double-binding |

> For keyboard-first UX and focus management in the renderer, see **web-accessibility** (`references/keyboard-navigation.md`) and **user-experience-engineer** (`references/app/keyboard-and-power-users.md`).

## 8. Fonts, DPI & rendering

| Aspect | macOS | Windows | Linux |
|---|---|---|---|
| System font stack | `-apple-system, BlinkMacSystemFont` (San Francisco) | `"Segoe UI Variable", "Segoe UI"` | `"Ubuntu", "Cantarell", "Noto Sans", sans-serif` (DE-dependent) |
| Rendering | Subpixel AA off since Mojave; consistent | ClearType; varies with user settings | FreeType/fontconfig; hinting varies wildly by distro |
| Scaling | Retina 2x; `screen.getPrimaryDisplay().scaleFactor` | Per-monitor DPI (100–250%+); Electron handles WM_DPICHANGED; test mixed-DPI multi-monitor | Integer + fractional (Wayland fractional now native, §3); X11 scaling is global |
| Assets | Provide `@2x`/`@3x` images or SVG | SVG or multi-res ICO/PNG | SVG preferred |

- Use one CSS stack: `-apple-system, BlinkMacSystemFont, "Segoe UI", "Ubuntu", "Cantarell", "Noto Sans", sans-serif` — never ship a webfont for body text just to force consistency; desktop users expect their OS font.
- Don't set `webPreferences.zoomFactor` to fix layout — it fights OS scaling and accessibility zoom. Handle `Ctrl/Cmd +/-` zoom deliberately (roles `resetZoom`/`zoomIn`/`zoomOut`) and persist per-window.
- `screen` module: display metrics can change at runtime (dock, hotplug, DPI change) — listen to `display-metrics-changed`; never cache `workArea` at startup only. On Wayland, global-coordinate APIs are unavailable (§3).
- Linux font fallback: emoji and CJK coverage depends on installed fonts (Noto Color Emoji); test your actual strings, not lorem ipsum.

## 9. Auto-start (login items)

Verified: 2026-11-11 against the `app` API docs: `app.setLoginItemSettings` is **macOS/Windows only — Linux is not supported**.

| OS | Mechanism | Gotchas |
|---|---|---|
| macOS | `app.setLoginItemSettings({ openAtLogin: true })` — modern `type: 'mainAppService'` (SMAppService) | **`openAsHidden` was removed in Electron ≥45.** If the app isn't packaged, code signed, and notarized, `openAtLogin` can **silently fail**. Shows in System Settings → Login Items; users can disable it there — reflect real state via `getLoginItemSettings()` |
| Windows | `setLoginItemSettings({ openAtLogin, args })` → Run key / startup folder | Startup apps can be disabled in Task Manager; pass `args: ['--hidden']` and honor it (start to tray, no window) |
| Linux | **DIY:** write `~/.config/autostart/<app>.desktop` (XDG autostart) or a systemd user unit | Must point at the real executable path — AppImage paths move on update; rewrite the entry on each launch/update. Respect `XDG_CONFIG_HOME` |

Always make auto-start opt-in, show its real state, and handle the "user disabled it in OS settings" case without re-enabling behind their back.

## 10. Protocol handlers & file associations

| OS | Registration | Notes |
|---|---|---|
| macOS | `app.setAsDefaultProtocolClient('myapp')` + `CFBundleURLTypes` in Info.plist (`mac.extendInfo`) | Delivered via `open-url` event (may fire **before** `ready` — queue it); single-instance lock forwards to primary |
| Windows | `setAsDefaultProtocolClient` writes registry keys | Installer (NSIS) should register; portable builds register per-user; args arrive via `second-instance` argv |
| Linux | `.desktop` `MimeType=x-scheme-handler/myapp;` + `update-desktop-database` | electron-builder can emit this; AppImage desktop-integration prompts handle it; verify on KDE and GNOME |

Validate everything that arrives through a deep link — it is untrusted input (see [hardening-and-auth](../security/hardening-and-auth.md) §3–4). Never `shell.openExternal` a raw deep-link payload.

## 11. Grab-bag gotchas

| Gotcha | Platform | Handling |
|---|---|---|
| Chrome-sandbox needs SUID helper or unprivileged user namespaces | Linux | Some distros/kernel configs disable userns (`kernel.unprivileged_userns_clone`); Electron falls back or fails — document the sysctl, never ship `--no-sandbox` as the fix |
| AppImage requires FUSE | Linux | `libfuse2` missing on fresh Ubuntu → extract-and-run fallback or ship deb |
| Defender/AV false positives on fresh binaries | Windows | Sign everything (including uninstaller); reputation builds with volume; Artifact Signing helps (§4) |
| `process.platform` vs `os.platform()` | all | Use `process.platform` (`darwin`/`win32`/`linux`) — `os.platform()` can differ under compat layers |
| Line endings & shell scripts | Windows | `.sh` hooks won't run; electron-builder hooks must be cross-platform JS |
| Long paths in NSIS + node_modules | Windows | Keep `appId`/productName short; flatten where possible |
| Mac App Store sandbox | macOS | MAS builds forbid much of the above (no JIT entitlement freedom, no login items API) — separate build config, see [packaging-and-signing](../lifecycle/packaging-and-signing.md) |
| Sleep/resume & network flaps | all | Reconnect sockets, re-check updates, refresh tokens on `powerMonitor` `resume` and `online` events |

## 12. Per-OS verification checklist (before any release)

- [ ] macOS arm64 **and** x64 (or universal): launch, Gatekeeper clean, tray template icon, edit-role shortcuts, login item, deep link
- [ ] Windows x64 (and arm64 if you ship it): SmartScreen clean, NSIS install/update/uninstall, per-monitor DPI, tray, auto-start
- [ ] Linux: AppImage + deb on Ubuntu LTS and Fedora; **GNOME and KDE, Wayland and X11**; tray, `.desktop` integration, secret-service storage, no absolute window positioning
- [ ] Paths: fresh install, rename-product migration, non-ASCII username, OneDrive-redirected Documents (win)
- [ ] Denial paths: camera/mic/screen/notification denied on each OS

> For platform-convention UX decisions (what users expect per OS), see **user-experience-engineer** (`references/app/app-shell.md`).