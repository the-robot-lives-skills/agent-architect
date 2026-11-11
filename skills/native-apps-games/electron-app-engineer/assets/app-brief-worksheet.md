# Electron App Brief Worksheet

Fill in each section before beginning architecture or scaffold work. Leave fields blank if unknown — blanks are better than guesses. Fields marked **ASK** are owner decisions: ask explicitly, never assume (distribution channel above all).

---

## 1. App Overview

| Field | Value |
|-------|-------|
| App name (`productName` — also the `userData` dir name; renaming moves data) | |
| Tagline (one sentence) | |
| Core purpose | |
| Primary user persona | |
| Problem being solved | |
| Why Electron (vs native / Tauri / staying web)? | |
| Existing web app to desktop-ify? (repo/URL) | |

---

## 2. Target Platforms

Check all that apply; note minimum OS versions:

- [ ] macOS — arch: arm64 / x64 / universal · min version: ______
- [ ] Windows — arch: x64 / arm64 · min version: ______
- [ ] Linux — formats: AppImage / deb / rpm / pacman / snap / flatpak
  - Target distros + desktops (e.g. Ubuntu LTS GNOME, Fedora KDE): ______
  - Wayland and X11 both in scope? (yes/no): ______

| Field | Value |
|-------|-------|
| Expected hardware (laptop / desktop / kiosk / weak hardware) | |
| Multi-monitor / mixed-DPI support needed? | |
| Offline or air-gapped machines in the audience? | |

---

## 3. App Type & Window Topology

Check all that apply:

- [ ] Single-window app (in-app panels for preferences)
- [ ] Multi-window app (independent peers / document-per-window)
- [ ] Main window + modal children (preferences, compose, confirm)
- [ ] Tray / menu-bar utility (no Dock/taskbar icon)
- [ ] Tray + main window hybrid (close-to-tray)
- [ ] Kiosk / full-screen display

| Field | Value |
|-------|-------|
| Primary window layout (sidebar / tabs / single dense view) | |
| Min window size (W × H) | |
| Close behavior (quit / hide-to-tray / ask) | |
| Window bounds persistence needed? (yes/no) | |
| Chrome: native frame (default) / custom — justification if custom | |

---

## 4. Distribution Channel — **ASK, never guess**

Owner decision; it changes signing, sandboxing, updates, and sometimes architecture. Decide before writing builder config.

| Field | Value |
|-------|-------|
| Channel: direct download / Mac App Store / Microsoft Store / Snap / Flathub / internal | |
| If store: which stores, and is the sandbox/API reduction accepted? | |
| If direct: feed host (GitHub Releases / generic HTTPS / S3) | |
| Pricing model (free / paid / freemium — store cut implications) | |
| Decision owner + date recorded | |

Consequences table: `references/lifecycle/packaging-and-signing.md` §7.

---

## 5. Auth & Secrets

| Field | Value |
|-------|-------|
| Sign-in needed? (none / OIDC / other) | |
| OIDC provider + issuer URL (e.g. house Authentik) | |
| Token lifetime constraints (survive restarts? refresh rotation?) | |
| Backend API the app calls (base URL; auth attached in main only) | |

**Public-client sign-off gate (OIDC only):** desktop apps are RFC 8252 *public* clients (system browser + loopback + PKCE, no client secret). The house web auth standard mandates *confidential* clients — this is an exception that needs owner/IdP-admin sign-off **before wiring**.

- [ ] Owner/IdP-admin sign-off for the public desktop client obtained (who/date: ______)
- [ ] Separate provider/application scoped to this app only (not the web app's)
- [ ] Loopback redirect validated end-to-end against the actual IdP version (verification gap noted in `references/security/hardening-and-auth.md` §11)
- [ ] Token storage: safeStorage / OS credential store; Linux fallback policy if no secret service (memory-only + re-auth)

---

## 6. Data & Offline Tolerance

| Field | Value |
|-------|-------|
| Persistence model (SQLite / electron-store / files / remote-only) | |
| Offline-first? (core features work with no network) | |
| Sync model (poll / push / manual) + visible stale-state UX | |
| Conflict handling (last-write-wins / surface to user) | |
| Schema migration strategy (forward-only, additive; rollback-readable) | |
| Version skew tolerance (old renderer ↔ new main; N reads N+1 data?) | |

---

## 7. Update Policy

| Field | Value |
|-------|-------|
| Mechanism: electron-updater / store-managed / none (justified) | |
| Channels (latest / beta / alpha) + who opts in | |
| Install UX: silent + install-on-quit / prompt-first / forced (security only) | |
| Staged rollout plan (e.g. 10 → 50 → 100) + telemetry watched | |
| Rollback story (higher-version republish; prior artifacts archived) | |
| Halt conditions (crash-rate delta, error spike, support volume) | |

Mechanics: `references/lifecycle/auto-update.md`. Store channels skip electron-updater entirely.

---

## 8. Desktop Integrations

Check all required:

- [ ] Native application menus + accelerators (always, on every OS)
- [ ] Tray icon + menu (with a visible quit path)
- [ ] Native notifications (main-process; click routes to content)
- [ ] Single-instance lock + second-instance focus/route
- [ ] Deep links / protocol handler (`myapp://`)
- [ ] File associations / open-with
- [ ] Drag-and-drop file intake (`webUtils.getPathForFile`)
- [ ] Launch at login (opt-in; Linux is DIY XDG autostart)
- [ ] Global shortcuts (few, rebindable; Wayland-restricted)
- [ ] Camera / microphone / screen capture (OS prompts + entitlements)
- [ ] Clipboard beyond standard edit roles
- [ ] Printing / print-to-PDF
- [ ] Crash reporting (redacted; consent)

---

## 9. Performance Budgets

Guidance targets from `references/architecture/app-architecture.md` — adjust for your minimum-spec hardware, then measure:

| Metric | Target | App-specific budget |
|--------|--------|---------------------|
| Cold start → window interactive | < 2 s | |
| Window show → first contentful paint | < 1 s | |
| Main process idle RSS | < 150 MB | |
| Renderer idle RSS | < 200–300 MB | |
| Warm relaunch (update / second instance) | < 1 s | |
| Long-list strategy (virtualization threshold) | | |

---

## 10. Accessibility & UX Targets

| Field | Value |
|-------|-------|
| WCAG target level (e.g. 2.2 AA) | |
| Screen readers in the test matrix (VoiceOver / NVDA / Orca) | |
| Keyboard-only operation required? (yes for any real app) | |
| OS scaling matrix (100 / 125 / 150 / 200%) | |
| Reduced motion + forced colors honored? | |
| Dark mode: system default + user override | |
| Density / typography conventions per OS | |
| Localization needed? Languages: | |

Desktop pass: `references/ux/desktop-accessibility.md`; criterion depth: web-accessibility skill (advisory).

---

## 11. Release & CI

| Field | Value |
|-------|-------|
| Repo + default branch | |
| CI provider (GitHub Actions matrix assumed) | |
| macOS signing identity available? (Developer ID Application) | |
| Windows signing: OV / EV / Azure Artifact Signing | |
| CI secret NAMES arranged (values never in docs/chat) | |
| Release approval owner (environment reviewers) | |
| Target launch date | |

---

## 12. Open Questions

List anything unresolved that will affect architecture decisions:

1.
2.
3.
4.
5.

---

## 13. Out of Scope (v1)

List features explicitly deferred to avoid scope creep:

1.
2.
3.