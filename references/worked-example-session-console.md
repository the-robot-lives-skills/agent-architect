# Worked Example: Session Console — Tobor Work-Session Companion

A full walkthrough from app brief to signed, auto-updating release: a dense ops dashboard for tobor work sessions (the house agent-work session tracker — sessions, tickets, agent health) with a tray quick-status, completion notifications, offline-tolerant cache, and system-browser SSO. Every pattern here comes from the sibling domain docs; they remain the authority — this file shows them applied to one real app.

## App Overview

| Attribute | Value |
|-----------|-------|
| App name | Session Console (`productName`, also the `userData` directory name — renaming it moves the data dir) |
| Subject | Live tobor work sessions: active/paused/completed, ticket status, agent heartbeats |
| App type | Dense ops dashboard + tray quick-status; close-to-tray, quit from tray/menu |
| Platforms | macOS arm64 + x64, Windows x64, Linux (AppImage + deb) |
| Stack | Electron 45 · electron-vite 5 · React + TypeScript · zod 4 · better-sqlite3 · electron-store |
| Distribution | Direct — GitHub Releases (`the-robot-lives/session-console`) + electron-updater; no store builds |
| Auth | Authentik OIDC, system-browser loopback + PKCE, **public desktop client** (sign-off gate in §4) |

**Why Electron:** the UI is a substantial web-shaped dashboard, the team lives in TypeScript/React, and the product needs tray, native notifications, OS-protected token storage, and an offline cache on three OSes from one codebase. A browser tab cannot do the last four. See [foundations/electron-mental-model.md](foundations/electron-mental-model.md) for the honest trade-off table.

## 1. Architecture Decisions

**Window topology: one main window + tray.** No second renderer — preferences are an in-app panel, not a child window. Close intercepts to `hide()` (reversible setting, first hide shows a "still running here" notification); quit lives in the tray menu and the app menu. `window-all-closed` quits on Windows/Linux but not macOS; `activate` recreates the window. Bounds persist per role, restored clamped to a connected display. Full rules: [architecture/app-architecture.md](architecture/app-architecture.md).

**Process split.** Main owns everything privileged; the renderer is view state only:

| Main-process service | Owns |
|---|---|
| `ToborClient` | Authenticated HTTP to the house tobor API (base URL from `MAIN_VITE_API_BASE`); tokens attached here, never in the renderer |
| `SessionCache` | better-sqlite3 last-good snapshots + `fetchedAt`; additive schema migrations in a transaction at startup |
| `TokenVault` | safeStorage (async) refresh-token blob under `userData/secrets/` |
| `SettingsService` | electron-store (`theme`, `closeToTray`, `muteNotifications`, `updateChannel`) |
| `WindowManager` / `TrayController` / updater | OS integration |

```ts
// src/main/index.ts — composition root (services are plain TS, deps injected)
const gotLock = app.requestSingleInstanceLock()
if (!gotLock) app.quit()
else {
  app.on('second-instance', () => windows.focusMain())
  app.whenReady().then(async () => {
    const data = app.getPath('userData')
    const settings = new SettingsService(data)
    const vault = new TokenVault(join(data, 'secrets'))
    const tobor = new ToborClient(import.meta.env.MAIN_VITE_API_BASE, vault)
    const sessions = new SessionCache(join(data, 'cache.db'), tobor)
    registerIpc(sessions, settings, vault)      // thin adapters, §2
    windows.createMainWindow()
    tray.init(sessions, settings)
    initUpdater(settings)                        // §8 — delayed, after first paint
  })
}
```

**Renderer served over `app://bundle`**, not `file://` — registered privileged scheme + traversal-guarded `protocol.handle`, exactly as [architecture/app-architecture.md](architecture/app-architecture.md) and [security/hardening-and-auth.md](security/hardening-and-auth.md) §5 prescribe. This gives a real origin for CSP and sender validation.

**Offline-tolerant by construction.** Main polls every 30 s while the window is visible, backs off when offline, and refreshes on `powerMonitor` `resume`. The dashboard renders the SQLite snapshot immediately with a `stale` badge and a tray/menu sync indicator — a dropped connection degrades freshness, never blanks the app. The renderer never calls the house API directly; it asks main over IPC.

## 2. IPC Contracts

One shared contract module, pure TS + zod, imported by all three targets. Pattern and rationale (envelopes, sender checks, serialization constraints): [architecture/ipc-contracts.md](architecture/ipc-contracts.md).

```ts
// src/shared/ipc.ts
import { z } from 'zod'

export const IpcChannels = {
  sessionsList: 'sessions:list',
  sessionsRefresh: 'sessions:refresh',
  ticketsList: 'tickets:list',
  agentsHealth: 'agents:health',
  authLogin: 'auth:login',
  authLogout: 'auth:logout',
  settingsGet: 'settings:get',
  settingsSet: 'settings:set',
  syncStatus: 'sync:status',          // push: main → renderer
  authChanged: 'auth:changed'         // push
} as const
export const SessionSchema = z.object({
  id: z.string().uuid(),
  slug: z.string().min(1).max(120),
  title: z.string().max(500),
  status: z.enum(['active', 'paused', 'completed']),
  project: z.string().max(120),
  lastActivityAt: z.number().int()    // epoch ms — plain JSON DTOs, no Date across the bridge
})
export const SessionListSchema = z.array(SessionSchema).max(500)  // explicit size bound
export const SyncStatusSchema = z.object({
  online: z.boolean(),
  lastSyncAt: z.number().int().nullable(),
  stale: z.boolean()
})
export const SettingsSchema = z.object({
  theme: z.enum(['system', 'light', 'dark']),
  closeToTray: z.boolean(),
  muteNotifications: z.boolean(),
  updateChannel: z.enum(['latest', 'beta'])
})
export type Session = z.infer<typeof SessionSchema>
export type SyncStatus = z.infer<typeof SyncStatusSchema>
export type Settings = z.infer<typeof SettingsSchema>
// IpcResult<T> = { ok: true; data: T } | { ok: false; error: { code, message } } — same module
export interface DesktopApi {
  listSessions(): Promise<IpcResult<Session[]>>
  refreshSessions(): Promise<IpcResult<Session[]>>
  login(): Promise<IpcResult<{ signedIn: boolean }>>
  logout(): Promise<IpcResult<{ signedIn: boolean }>>
  getSettings(): Promise<IpcResult<Settings>>
  setSettings(input: Settings): Promise<IpcResult<Settings>>
  onSyncStatus(cb: (s: SyncStatus) => void): () => void
}
```

```ts
// src/preload/index.ts — the allowlist; the ONLY place ipcRenderer exists
const api: DesktopApi = {
  listSessions: () => ipcRenderer.invoke(IpcChannels.sessionsList),
  refreshSessions: () => ipcRenderer.invoke(IpcChannels.sessionsRefresh),
  login: () => ipcRenderer.invoke(IpcChannels.authLogin),
  logout: () => ipcRenderer.invoke(IpcChannels.authLogout),
  getSettings: () => ipcRenderer.invoke(IpcChannels.settingsGet),
  setSettings: (input) => ipcRenderer.invoke(IpcChannels.settingsSet, SettingsSchema.parse(input)),
  onSyncStatus: (cb) => {
    // wrap: strip the event object, validate the push payload too
    const listener = (_e: unknown, raw: unknown) => cb(SyncStatusSchema.parse(raw))
    ipcRenderer.on(IpcChannels.syncStatus, listener)
    return () => ipcRenderer.removeListener(IpcChannels.syncStatus, listener)
  }
}
contextBridge.exposeInMainWorld('desktop', api)
```

```ts
// src/main/ipc.ts — thin adapters; guard/assertTrustedSender per ipc-contracts.md
const allowedOrigins = new Set(['app://bundle'])   // origin, not URL

ipcMain.handle(IpcChannels.settingsSet, (e, raw: unknown) =>
  guard(e, async () => {
    const parsed = SettingsSchema.safeParse(raw)   // main re-validates: renderer is untrusted
    if (!parsed.success) throw new InvalidPayload(parsed.error)
    return settings.set(parsed.data)
  }))
```

No generic `invoke(channel, …)` passthrough, no raw `ipcRenderer`, no tokens in any payload — `auth:login` returns only a `{ signedIn }` flag, and main performs every authenticated call. Errors are envelope data, never thrown across the bridge.

## 3. UX Shell

> For wireframes, the screen-state matrix, and design-system depth, see **user-experience-engineer** — this section is the desktop shell only.
> For macOS HIG polish beyond this pass, see **osx-design-and-develop**.

**Chrome: native frame on all three OSes.** An ops dashboard gains nothing from custom chrome, and native frames give correct traffic lights / caption buttons, snap, and screen-reader support for free. No drag regions to make accessible.

**Menus — roles first.** Full application menu on every platform; the macOS `appMenu` + `editMenu` roles are load-bearing (without them Cmd+C/V die in text inputs). Custom commands use `CommandOrControl`, never hardcoded Ctrl/Cmd:

```ts
Menu.setApplicationMenu(Menu.buildFromTemplate([
  ...(process.platform === 'darwin' ? [{ role: 'appMenu' as const }] : []),
  { label: 'Sessions', submenu: [
    { label: 'Refresh Now', accelerator: 'CommandOrControl+Shift+R', click: () => sessions.refresh() },
    { label: 'Mute Notifications', type: 'checkbox', checked: settings.get().muteNotifications, click: (item) => settings.set({ ...settings.get(), muteNotifications: item.checked }) },
    { type: 'separator' },
    { label: 'Sign Out', click: () => auth.logout() }   // AuthService: revoke + delete blob (§4)
  ]},
  { role: 'fileMenu' }, { role: 'editMenu' }, { role: 'viewMenu' }, { role: 'windowMenu' }
]))
```

`reload` / `toggleDevTools` stay dev-only. Zoom roles (`zoomIn`/`zoomOut`/`resetZoom`) ship — never lock `zoomFactor`.

**Tray quick-status.** Template image (`*Template.png` + `@2x`) on macOS, multi-res `.ico` on Windows, PNG on Linux. Tooltip and a disabled status item carry the counts ("3 active · 1 blocked"); menu: Show Dashboard, Mute Notifications (checkbox), Sign Out, **Quit** — always a visible quit path. Tray menus are native, so screen-reader support comes free.

**Density & theme.** System font stack (`-apple-system, BlinkMacSystemFont, "Segoe UI", "Ubuntu", "Cantarell", "Noto Sans", sans-serif`), 13 px base on macOS / 14 px elsewhere, virtualized session table, hit targets ≥ 24 CSS px even in dense rows. Theme via `nativeTheme.themeSource` (default `system`, user override in settings); `nativeTheme.on('updated')` re-syncs the tray icon. No theme flash at startup.

**Completion notifications.** Created in **main** (`new Notification`) when a watched session transitions to `completed` or a blocked ticket unblocks — works regardless of window state. `app.setAppUserModelId('com.therobotlives.session-console')` at startup (matches the installer) or Windows toasts misattribute. Click focuses the dashboard and routes to the session. Suppressed when the window is focused, coalesced, and fully muted by the setting; never notify for routine success.

**Accessibility pass** ([ux/desktop-accessibility.md](ux/desktop-accessibility.md)): `document.title` stays current ("Session Console — 3 active"); sync/status changes announced via `aria-live="polite"`; keyboard-only walk of every view; 100/125/150/200% scaling check; `prefers-reduced-motion` honored; Windows forced-colors checked once per release. WCAG criterion depth lives in **web-accessibility**.

## 4. Auth — System Browser + Loopback + PKCE

> **House-policy gate — resolve before real wiring.** The house web auth standard mandates *confidential* OIDC clients. A desktop app cannot keep a secret, so RFC 8252 public client + PKCE is the standards-correct exception — but it is an exception to a house rule. **Get owner/IdP-admin sign-off for the public desktop client before wiring it**, keep it a separate Authentik provider/application scoped to Session Console only, and record the decision. Full analysis: [security/hardening-and-auth.md](security/hardening-and-auth.md) §11.

Authentik provider setup (verified capabilities, per the hardening doc):

- **Public client** + authorization-code flow with PKCE; no client secret anywhere in app, bundle, or repo.
- **Redirect URI regex** for any-port loopback: `^http://127\.0\.0\.1(:\d+)?/callback$` (escape the dots; never leave the list empty — Authentik would pin the first URI it sees).
- **Signing key**: certificate-key pair so ID tokens are RS256/JWKS-verifiable — without one, Authentik signs HS256 with the client secret, meaningless for a public client.
- **`offline_access` scope** for refresh tokens; Authentik rotates them automatically, so the vault must persist each rotated token.
- **Verification gap to close first:** the docs don't explicitly guarantee loopback `http://127.0.0.1` redirects pass validation on every Authentik version. Register a test provider with the regex and run the flow end-to-end against the house instance before committing; fall back to claimed-HTTPS or custom-scheme + PKCE if rejected, and record it.

**Sequence** (RFC 8252; full skeleton in the hardening doc §11): main generates verifier/challenge/state → binds a loopback listener on an **ephemeral port** (`listen(0, '127.0.0.1')`, open only during the flow) → `shell.openExternal(authorizeUrl)` — the **system browser**, never a `BrowserWindow` login form (embedded webviews are a MUST NOT: credential theft surface, broken SSO/passkeys/MFA) → IdP redirects to `http://127.0.0.1:<port>/callback` → main matches `state` exactly, exchanges `code + code_verifier` → tokens stored → listener closed.

```ts
// authorize URL — public client, S256, any-port loopback
const redirectUri = `http://127.0.0.1:${port}/callback`   // port from the ephemeral listener
const auth = new URL(cfg.authorizeUrl)                    // Authentik authorize endpoint, from provider config
auth.searchParams.set('response_type', 'code')
auth.searchParams.set('client_id', cfg.clientId)
auth.searchParams.set('redirect_uri', redirectUri)
auth.searchParams.set('scope', 'openid profile email offline_access')
auth.searchParams.set('state', state)                     // high-entropy, matched exactly on return
auth.searchParams.set('code_challenge', challenge)        // base64url(SHA256(verifier))
auth.searchParams.set('code_challenge_method', 'S256')
shell.openExternal(auth.toString())
```

**Token lifecycle.** Access token in memory only; refresh token in the vault below; proactive refresh before expiry and on 401, single-flight (concurrent calls queue behind one refresh); rotated refresh tokens written atomically; logout revokes at the IdP, deletes the blob, clears session cookies. Refresh failure → quiet re-auth prompt, never a crash loop. The renderer only ever sees `{ signedIn }`.

```ts
// src/main/services/token-vault.ts — async safeStorage (Electron 45), fail closed
export async function storeRefreshToken(token: string): Promise<void> {
  if (!(await safeStorage.isAsyncEncryptionAvailable())) {
    throw new Error('OS secret store unavailable — refusing to persist token')
  }
  await fs.writeFile(tokenPath, await safeStorage.encryptStringAsync(token))
}
export async function loadRefreshToken(): Promise<string | null> {
  if (!existsSync(tokenPath)) return null
  const { result, shouldReEncrypt } =
    await safeStorage.decryptStringAsync(await fs.readFile(tokenPath))
  if (shouldReEncrypt) await storeRefreshToken(result)    // key rotated → re-encrypt, rewrite
  return result
}
```

The sync trio (`isEncryptionAvailable`/`encryptString`/`decryptString`) is deprecated ≥45 (removal announced for 46) and can block main on OS prompts — don't write new code against it. Backends: Keychain (mac), DPAPI (win), portal/Secret Service (Linux async path). **Linux `basic_text` is plaintext with a hardcoded password** — if it's the only backend (headless CI, minimal WMs), keep tokens in memory and re-auth on launch; never silently persist plaintext, never call `setUsePlainTextEncryption`.

## 5. Hardening Applied

> For STRIDE/PASTA depth behind this checklist, see **threat-modeler** — this is the Electron-specific control pass, not a threat model.

- **webPreferences** on the single window: `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false`, `webSecurity: true`, `webviewTag: false` — Electron 45 defaults, written explicitly. Show on `ready-to-show`.
- **CSP** via `session.defaultSession.webRequest.onHeadersReceived`: `default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; img-src 'self' data:; font-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'`. Because authenticated HTTP lives in main, the renderer needs **no** API origin in `connect-src`. The dev-only relaxation (dev-server origin + `ws:`) applies only when `!app.isPackaged`.
- **Navigation guards**: `will-navigate` prevented outside `app://bundle`; `setWindowOpenHandler` denies all popups, vetted `https:` links go to `shell.openExternal` (origin-compared with `new URL()`, never `startsWith`).
- **Permissions deny-by-default**: `setPermissionRequestHandler` allows only `notifications` for the app origin; everything else denied. OS prompts remain a second gate.
- **Fuses** (`@electron/fuses` 2.1.3) flipped in the builder `afterPack` hook — after packaging, **before signing** — with `strictlyRequireAllFuses: true` and `resetAdHocDarwinSignature` on darwin/arm64 (hook code: hardening doc §7):

| Fuse | Set to |
|---|---|
| `RunAsNode` / `EnableNodeOptionsEnvironmentVariable` / `EnableNodeCliInspectArguments` | `false` |
| `EnableCookieEncryption` | `true` (one-way; needs consistent mac signing) |
| `EnableEmbeddedAsarIntegrityValidation` + `OnlyLoadAppFromAsar` | `true` (mac/win enforcement; Linux has none) |
| `GrantFileProtocolExtraPrivileges` | `false` (we serve `app://`) |
| `WasmTrapHandlers` | `true` (keep) |

Audit every release: `npx @electron/fuses read --app <packaged app>`. ASAR integrity stops casual at-rest tampering, not a local admin — it is packaging, never encryption.

- **Secrets hygiene**: nothing secret in renderer, bundle, source maps, or `.env` — `MAIN_VITE_*`/`RENDERER_VITE_*` are build-time and public. Tokens main-only; logs and crash reports redacted. House dev/CI secrets referenced by dc/Infisical key *name* only.

## 6. Test Strategy + SDET Handoff

> Automation implementation (Playwright `_electron`, fixtures, selectors) is owned by **sdet-engineer** — hand it the brief below, not Playwright code from this doc.

Placement for this app, per [lifecycle/testing-strategy.md](lifecycle/testing-strategy.md):

| Layer | Session Console targets |
|---|---|
| Main unit (Node, Electron mocked) | TokenVault fail-closed paths, refresh single-flight + rotation, cache staleness/backoff, notification suppression rules |
| Preload unit | Exposed surface matches `DesktopApi` exactly; listeners wrapped; push payloads schema-parsed |
| IPC contract (highest value) | Every channel: structured-clone round-trip, malformed/oversize rejection, spoofed-sender refusal, envelope error codes |
| Renderer component (mock `window.desktop`) | Loading/empty/error/stale/offline/signed-out states; mute toggle; a11y basics |
| E2E smoke (packaged `out/`, per OS) | The four journeys in the brief — nothing more |

Release gates: fast subset per change; at the release boundary add 3-OS e2e, update-from-previous-release, signing/notarization verification, fuse audit, and the security checklist — recorded in `assets/release-readiness-checklist.md`, never in chat. Environment quirks that shape the suite: `xvfb-run` on Linux CI; **CI has no secret service — tests must assert the fail-closed path, not "pass" via plaintext**; fresh temp `userData` + one instance per worker (single-instance lock); updater inert in dev.

```markdown
## SDET handoff — Session Console v0.1.0
- Repo: the-robot-lives/session-console · develop · worktree per house convention
- Stack: Electron 45.3, electron-vite 5, React + TS (scaffolder pins), zod 4
- Build: `npm ci && npm run build` → out/ (main: out/main/index.js)
- Launch for e2e: `npx electron out/main/index.js` · packaged: release/ installers
- Critical flows (priority order):
  1. first run → system-browser login → token persisted → relaunch stays signed in
  2. offline → cached dashboard with stale badge → reconnect → sync status updates
  3. session completes (window unfocused) → notification → click focuses + routes
  4. second-instance launch → existing window restored and focused
- Selector convention: data-cy="<kebab>" (renderer team adds them)
- IPC contract source: src/shared/ipc.ts + references/architecture/ipc-contracts.md
- OS matrix: macOS arm64 (+x64 leg) / Windows x64 / Ubuntu 24.04 — X11 AND Wayland (tray)
- Test account: dc key NAMES only — auto.cypress_test_email / auto.cypress_test_password
- Known quirks: xvfb; CI has no secret service (assert fail-closed); unsigned-build Keychain prompts; unique userData per worker (single-instance lock)
- Out of scope: updater e2e (manual staged gate), store builds, perf benchmarks
```

## 7. Packaging & Signing (electron-builder 26)

Distribution decided up front: **direct**, GitHub Releases feed, no store lanes. Configuration per [lifecycle/packaging-and-signing.md](lifecycle/packaging-and-signing.md):

```yaml
# electron-builder.yml
appId: com.therobotlives.session-console
productName: Session Console
directories: { output: release, buildResources: build }
files: [out/**, package.json]
asar: true
asarUnpack: ["**/*.node"]            # better-sqlite3 must be a real file
electronUpdaterCompatibility: ">= 2.16"
mac:
  target: [dmg, zip]                 # zip REQUIRED for the update feed — never "optimize" away
  category: public.app-category.productivity
  hardenedRuntime: true
  entitlements: build/entitlements.mac.plist
  entitlementsInherit: build/entitlements.mac.inherit.plist
  notarize: true                     # v26 boolean; notarytool via @electron/notarize, auto-staples
win:
  target: [nsis]
  azureSignOptions:                  # OR signtoolOptions — never both (Azure wins if both set)
    publisherName: CN=The Robot Lives          # must match the signing cert subject
    endpoint: https://eus.codesigning.azure.net  # region-matched account URI
    codeSigningAccountName: therobotlives-signing
    certificateProfileName: therobotlives-public
linux:
  target: [AppImage, deb]
  category: Office
nsis:
  oneClick: false
  allowToChangeInstallationDirectory: true
publish:
  provider: github
  owner: the-robot-lives
  repo: session-console
```

- **macOS**: Developer ID Application cert; entitlements = `allow-jit` + `allow-unsigned-executable-memory` only (no camera/mic features → no TCC usage descriptions needed). Notarization auth via App Store Connect API key: `APPLE_API_KEY` (**base64-encoded `.p8` content**, not a path), `APPLE_API_KEY_ID`, `APPLE_API_ISSUER`, `APPLE_TEAM_ID`; signing cert via `CSC_LINK` (base64 `.p12`) + `CSC_KEY_PASSWORD`. Ship arm64 + x64 (or universal — test the merged binary).
- **Windows**: **Azure Artifact Signing** (the current name; formerly Trusted Signing) — CI-friendly service-principal auth (`AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET`), immediate SmartScreen trust. Certs live 72 h and rotate daily, so **RFC3161 timestamping is non-negotiable**; some releases re-prompt SmartScreen as certs rotate. The `.pfx` alternative is `signtoolOptions` + `WIN_CSC_LINK`/`WIN_CSC_KEY_PASSWORD` (env values cap at 8192 chars — re-export without the full chain if oversized).
- **Linux**: no OS trust gate — trust is the HTTPS feed + sha512 in `latest-linux.yml`. The deb pulls `libsecret-1-0` (Secret Service backend for safeStorage); set `StartupWMClass` correctly or the dock shows a duplicate generic icon; AppImage needs FUSE (document `--appimage-extract-and-run`).
- CI sets `forceCodeSigning: true` so an unsigned build fails loudly. Native modules rebuild via the scaffold's `postinstall` (`electron-builder install-app-deps`) on every target platform.

Verify every release artifact (commands, not vibes):

```bash
spctl --assess --verbose --type exec release/mac-arm64/Session\ Console.app  # Notarized Developer ID
xcrun stapler validate release/mac-arm64/Session\ Console.app
signtool verify /pa /v "release/Session Console Setup 0.1.0.exe"             # Windows runner
npx @electron/fuses read --app <packaged app>                                # fuse audit, mac/win
```

## 8. Auto-Update

electron-updater 6.x against the GitHub Releases feed; builder bakes `app-update.yml` from `publish` — **never `setFeedURL`**. Mechanics and v26 defaults: [lifecycle/auto-update.md](lifecycle/auto-update.md).

```ts
// src/main/updater.ts — dashboard: no authoring work, so silent download + install on quit
export function initUpdater(settings: SettingsService): void {
  if (!app.isPackaged) return        // dev wiring only: dev-app-update.yml + forceDevUpdateConfig
  // GitHub provider: set channel explicitly — tag detection is not honored.
  // (The channel setter also forces allowDowngrade = true in v26.)
  autoUpdater.channel = settings.get().updateChannel
  autoUpdater.autoDownload = true
  autoUpdater.autoInstallOnAppQuit = true
  autoUpdater.on('error', (err) => log.warn('updater', err))   // never crash the app
  setTimeout(() => autoUpdater.checkForUpdatesAndNotify().catch(log.warn), 5_000)
  setInterval(() => autoUpdater.checkForUpdatesAndNotify().catch(log.warn), 4 * 3600_000)
}
```

- **Per-OS contract**: mac needs the signed app **and** the dmg+zip pair (Squirrel.Mac applies the zip on relaunch); Windows is NSIS-only with `.blockmap` differential downloads and `verifyUpdateCodeSignature` left at its default `true`; Linux updaters exist for **AppImage, DEB, RPM, and Pacman** — but the install/elevation mechanics aren't detailed in v26 docs, so verify behavior on each target distro before promising silent updates.
- **Channels**: beta tag `v0.2.0-beta.1` + `generateUpdatesFilesForAllChannels: true` emits `beta*.yml`; users opt in via the `updateChannel` setting. Promotion = release `v0.2.0` pointing at the **identical binaries** — once sha512s are consumed, never rebuild that version.
- **Staged rollout**: `stagingPercentage: 10` in the channel yml, ramp 10 → 50 → 100 while watching crash/error telemetry. **Pulling a bad release means publishing a higher version** (fix or prior code) — same-version re-upload strands already-updated users.
- **Rollback safety**: cache migrations are forward-only and additive, so version N can still read N+1's cache; a boot counter starts safe mode after repeated failed launches.
- **Proof is a release gate**: install the previous release on each OS, point at a staging feed, update, verify version + data + relaunch. Dev mode proves wiring only.

## 9. CI Release (GitHub Actions, 3-OS Matrix)

> For cache strategy depth and wall-clock optimization, see **devops-engineer** — this section owns release correctness.

Shape per [lifecycle/ci-release.md](lifecycle/ci-release.md): PRs run the fast subset with **no signing secrets**; tags build with `--publish never` and a **single downstream release job** drafts the release (three matrix jobs racing `--publish always` is the classic half-uploaded feed).

```yaml
name: release
on: { push: { tags: ['v*'] } }
permissions: { contents: write }
jobs:
  build:
    strategy:
      fail-fast: false
      matrix:
        include:
          - { os: macos-latest,   platform: mac }     # arm64; add macos-15-intel leg for x64
          - { os: windows-latest, platform: win }
          - { os: ubuntu-latest,  platform: linux }
    runs-on: ${{ matrix.os }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npm run typecheck && npm run test:fast
      - run: npm run build                            # electron-vite build → out/
      - name: Package (sign + notarize)
        shell: bash
        run: npx electron-builder --${{ matrix.platform }} --publish never
        env:                                          # NAMES only — values in repo/environment secrets
          CSC_LINK: ${{ secrets.MAC_CSC_LINK }}
          CSC_KEY_PASSWORD: ${{ secrets.MAC_CSC_KEY_PASSWORD }}
          APPLE_API_KEY: ${{ secrets.APPLE_API_KEY }}           # base64 .p8
          APPLE_API_KEY_ID: ${{ secrets.APPLE_API_KEY_ID }}
          APPLE_API_ISSUER: ${{ secrets.APPLE_API_ISSUER }}
          APPLE_TEAM_ID: ${{ secrets.APPLE_TEAM_ID }}
          AZURE_TENANT_ID: ${{ secrets.AZURE_TENANT_ID }}
          AZURE_CLIENT_ID: ${{ secrets.AZURE_CLIENT_ID }}
          AZURE_CLIENT_SECRET: ${{ secrets.AZURE_CLIENT_SECRET }}
      - uses: actions/upload-artifact@v4
        with:
          name: installers-${{ matrix.platform }}
          path: |
            release/*.{dmg,zip,exe,AppImage,deb}
            release/latest*.yml
            release/*.blockmap
          if-no-files-found: error
  release:
    needs: build
    runs-on: ubuntu-latest
    environment: release                # required reviewers — a tag alone cannot publish
    steps:
      - uses: actions/checkout@v4
      - uses: actions/download-artifact@v4
        with: { path: dist, merge-multiple: true }
      - name: Verify feed completeness
        run: |
          test -f dist/latest.yml && test -f dist/latest-mac.yml && test -f dist/latest-linux.yml
          ls dist/*.blockmap
      - name: Draft release
        env: { GH_TOKEN: ${{ secrets.GITHUB_TOKEN }} }
        run: gh release create "$GITHUB_REF_NAME" dist/* --draft --title "$GITHUB_REF_NAME" --generate-notes
```

Runner labels verified 2026-11-11: `macos-latest` = macos-26 arm64, `windows-latest` = windows-2025, `ubuntu-latest` = 24.04. **`macos-14` was retired 2026-11-02** — pins to it fail. Cache the Electron binary download (flakiest network step) per the CI doc. The draft goes public only after the release-readiness gates are recorded: feed completeness, signing/notarization evidence, fuse audit, 3-OS e2e, update-from-previous-release, clean-VM first run. Desktop releases are GitHub artifacts — no container image, no helm bump, no ArgoCD.

---

## Common Pitfalls

| Pitfall | Fix |
|---------|-----|
| Sync `safeStorage` trio on Electron 45 | Deprecated (removal announced 46), blocks main on OS prompts — use the async API + `shouldReEncrypt` rewrite |
| Linux CI "passes" token persistence | `basic_text` backend = plaintext; assert the fail-closed path instead |
| mac targets reduced to dmg only | `latest-mac.yml` can't be generated → every mac updater errors; keep dmg + zip |
| Matrix jobs race `--publish always` | Half-uploaded feeds; `--publish never` + one release job + feed-completeness gate |
| Workflow pins `macos-14` | Retired 2026-11-02; job never starts — use current labels |
| IdP login form in a `BrowserWindow` | RFC 8252 MUST use the system browser; webviews break SSO and can steal credentials |
| Rebuilding a consumed beta to promote it | sha512s change and strand updated users — promote identical artifacts; pull bad releases with a higher version |

---

## Key Takeaways

- The process boundary is the product's security model: typed, validated IPC and main-only tokens made every other layer routine.
- Public-client OIDC is standards-correct for desktop but an exception to house confidential-only policy — the owner/IdP-admin sign-off gate comes before wiring, not after.
- Async safeStorage with fail-closed persistence is the only honest token story across Keychain, DPAPI, and Linux secret services.
- Feed completeness (`latest*.yml` + blockmaps + mac zip) is the release contract; a release missing it looks fine to humans and breaks every existing install.
- Dev mode lies about exactly what release gates exist to prove — updater, signing, sandbox, single-instance. "Verified" means the packaged artifact was exercised.
- Native chrome, menus, tray, density, and offline tolerance are the desktop product surface; the dashboard itself was the easy part.