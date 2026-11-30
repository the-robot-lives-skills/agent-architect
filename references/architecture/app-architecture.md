# App Architecture

How a principal-grade Electron app is organized: a main-process service layer, deliberate window topology, honest persistence, and startup/memory budgets you can defend.

---

## Layering

```
renderer (React)          preload            main process
┌────────────────┐   ┌──────────────┐   ┌─────────────────────────────────┐
│ UI + view state│──▶│ capability   │──▶│ IPC adapters (thin)             │
│ no Node, no fs │   │ allowlist    │   │   └─ services (plain TS)        │
└────────────────┘   └──────────────┘   │        ├─ repositories (SQLite) │
                                        │        ├─ settings (store)      │
                                        │        └─ OS integration        │
                                        │ utility processes (CPU work)    │
                                        └─────────────────────────────────┘
```

| Layer | Owns | Never owns |
|---|---|---|
| Renderer | View state, interaction, optimistic UI | Source-of-truth data, filesystem, OS APIs |
| Preload | The typed capability surface ([ipc-contracts.md](ipc-contracts.md)) | Logic, state, caching |
| IPC adapters | Sender validation, schema parsing, envelope mapping | Business rules |
| Services | Domain logic, persistence, OS integration | `BrowserWindow` references (except WindowManager), HTTP handlers |
| Utility processes | CPU-heavy / crash-risky work | UI state, privileged decisions |

**Services are plain TypeScript classes or modules with injected dependencies** (paths, clock, db handle). No framework required. This keeps them unit-testable in plain Node without booting Electron — inject `app.getPath('userData')` from the composition root, not from inside the service.

```ts
// src/main/index.ts — composition root
app.whenReady().then(async () => {
  const paths = { data: app.getPath('userData'), logs: app.getPath('logs') }
  const settings = new SettingsService(paths.data)
  const notes = new NotesRepository(join(paths.data, 'notes.db'))
  registerIpc(notes, settings)              // thin adapters
  windows.createMainWindow()
})
```

---

## Window Lifecycle & Topology

Lifecycle rules that differ from the web:

```ts
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()   // macOS: stay alive, dock remains
})
app.on('activate', () => {                        // macOS dock click
  if (BrowserWindow.getAllWindows().length === 0) windows.createMainWindow()
  else windows.focusMain()
})
```

- Create windows after `app.whenReady()`; show on `ready-to-show` (no white flash).
- Track windows in a `Map<role, BrowserWindow>` inside a `WindowManager` service; clean up on `closed` (deref to avoid leaks).
- **Close ≠ quit** for tray apps: intercept `close`, `hide()` instead, quit only from the tray/menu. Make this behavior a user setting where it's ambiguous.
- Persist bounds (position/size/maximized) per window role; restore on create, clamped to a visible display (`screen.getDisplayMatching`) so a window never restores onto a disconnected monitor.

| Topology | When | Notes |
|---|---|---|
| Single window + in-app panels | Most productivity apps | Cheapest; one renderer budget |
| Main + modal children | Preferences, compose, confirm | `parent` + `modal: true` (macOS/Windows); one renderer each |
| Independent peers (document-per-window) | Editors, viewers | Shared main services; per-window bounds; single-instance routes new docs to existing or new windows |
| Tray + popover panel | Menu-bar utilities | Hidden main window or panel; `app.dock.hide()` on macOS if menu-bar-only |
| Hidden "worker" window | **Avoid** | Use a utility process instead — a hidden renderer still costs a full Chromium process |

---

## State & Persistence

**All source-of-truth state lives in main**, under OS-correct paths:

| `app.getPath(name)` | Use for |
|---|---|
| `userData` | Settings, databases, app state (per-user, backed up on macOS) |
| `sessionData` | Session-scoped data (cookies/cache live nearby) |
| `logs` | Log files (rotate them) |
| `temp` | Scratch — never anything you need after a crash |
| `downloads` / `documents` | Only when the user explicitly saves there |

Never hardcode `~/.myapp` or `%APPDATA%` paths — `app.getPath` is the cross-platform contract.

### Settings: electron-store (or equivalent)

```ts
import Store from 'electron-store'
const store = new Store<Settings>({
  defaults: { theme: 'system', launchAtLogin: false },
  name: 'settings'                       // → userData/settings.json
})
```

Verified properties (2026-11-11, electron-store README): **Electron 35+ required, ESM-only**, writes `config.json`-style JSON into `userData` **atomically** (crash-safe), supports `defaults` and JSON Schema (ajv, draft 2020-12) validation. Caveats that shape usage:

- The **whole file is rewritten on every set** — fine for settings, wrong for data. Keep it well under ~1 MB.
- Built-in `migrations` exist but the maintainer flags known bugs and withdraws support — prefer an explicit `schemaVersion` field and your own migration function you can test.
- Renderer access would require Node integration — **never**; go through IPC.

### Relational data: SQLite

For anything queryable (notes, history, indexes): `better-sqlite3` in main (synchronous API is fine off the renderer; keep queries short or move long ones to a utility process). It's a native module — `electron-builder install-app-deps` (the scaffold's `postinstall`) rebuilds it for Electron's Node; CI must do the same per target platform. Schema migrations: versioned SQL files applied in a transaction at startup, before any window loads.

### Renderer state

`localStorage`/IndexedDB in the renderer are caches and view preferences only — partition-scoped, clearable, invisible to backup. Mirror anything durable through IPC. After an app update, renderer caches may be stale: key them by app version.

---

## Single Instance

```ts
const gotLock = app.requestSingleInstanceLock()
if (!gotLock) {
  app.quit()
} else {
  app.on('second-instance', (_event, argv) => {
    windows.focusMain()                  // restore if minimized, then focus
    const deepLink = argv.find((a) => a.startsWith('myapp://'))
    if (deepLink) router.handle(deepLink)   // Windows/Linux deliver links here
  })
}
```

Desktop users double-click icons twice. Without the lock you get two processes fighting over the same SQLite file and store. Focus-or-route, never spawn a duplicate.

---

## Protocol Handlers & Deep Links

**OS deep links (`myapp://…`):**

```ts
app.setAsDefaultProtocolClient('myapp')
// macOS: links arrive as open-url — register BEFORE ready
app.on('open-url', (event, url) => { event.preventDefault(); router.handle(url) })
// Windows/Linux: links arrive in argv of the second instance (above)
```

Dev caveats: on Windows/Linux the registration points at the Electron binary + script path in dev; on macOS reliable `open-url` testing needs a bundled `.app`. Treat every deep link as untrusted input — validate against an allowlist of routes before acting.

**Serving the renderer over a custom scheme** (recommended over `file://` for anything nontrivial — real origin, fetch/CSP behave normally):

```ts
// before app.whenReady(), called exactly once
protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }
])

app.whenReady().then(() => {
  protocol.handle('app', (request) => {
    const { pathname } = new URL(request.url)
    const rel = decodeURIComponent(pathname).replace(/^\/+/, '')
    const root = join(__dirname, '../renderer')
    const file = join(root, rel)
    // traversal guard: never serve outside the bundle
    if (!file.startsWith(root)) return new Response('Not found', { status: 404 })
    return net.fetch(pathToFileURL(file).toString())
  })
  // win.loadURL('app://bundle/index.html')
})
```

> Verified: 2026-11-11 against electronjs.org/docs/latest/api/protocol — `protocol.handle` (since Electron 25) replaces `registerFileProtocol` & co.; `registerSchemesAsPrivileged` is pre-`ready`, once-only; `standard: true` is required for relative URLs to resolve. Electron 45 stable.

---

## Startup & Memory Budgets

**Guidance targets, not guarantees** — measure on your minimum-spec hardware and adjust:

| Metric | Target | Lever |
|---|---|---|
| Cold start → window interactive | < 2 s | Lazy services; no sync `fs`/DB work before first paint |
| Window show → first contentful paint | < 1 s | `ready-to-show`; small renderer entry bundle; code-split routes |
| Main process idle RSS | < 150 MB | Don't preload libraries you might need; import lazily |
| Renderer idle RSS (typical productivity UI) | < 200–300 MB | Chromium baseline is ~100 MB+; virtualize long lists; cap caches |
| Warm relaunch (update/second instance) | < 1 s | Reuse running main via single-instance lock |

Tactics that actually move these numbers:

- Defer everything non-critical (index rebuild, sync, update check) until after the first `ready-to-show`.
- Move CPU-heavy work to a **utility process**: `utilityProcess.fork(modulePath, args, { serviceName })` (after `ready`), talk via `postMessage` / `process.parentPort`, transfer `MessageChannelMain` ports for streams. It crashes independently (`exit` event) without taking the app down.
- Watch real numbers with `app.getAppMetrics()` (per-process CPU + memory) — log a summary in dev, sample it in production telemetry if you have consent.

---

## Performance Profiling (pragmatic)

| Where | Tool | Look for |
|---|---|---|
| Renderer | Chromium DevTools → Performance / Memory | Long tasks > 50 ms, layout thrash, detached-node leaks, oversized bundles (Network panel) |
| Main | `electron-vite dev --inspect` + Chrome Node debugger; `performance.now()` / `perf_hooks` around startup phases and IPC handlers | Sync fs/DB on the hot path, handler latency > ~100 ms, JSON.parse of giant payloads |
| Whole app | `app.getAppMetrics()`; OS activity monitor | Which process actually owns the memory you're blaming on "Electron" |

Profile before optimizing; the usual culprits are startup sync work, unvirtualized lists, and chatty IPC — not the framework.

> For renderer-side React performance patterns, see **react-engineer** (`SKILL.md`).
> For test placement and automation of the service layer, see **sdet-engineer** (`references/INTRODUCTION.md`) and [testing-strategy.md](../lifecycle/testing-strategy.md).

---

## Related

- The boundary these services sit behind: [ipc-contracts.md](ipc-contracts.md)
- OS-specific lifecycle traps: [platform-quirks.md](../platform/platform-quirks.md)
- Update-time state migration: [auto-update.md](../lifecycle/auto-update.md)
- UX consequences of window topology: [desktop-ux-patterns.md](../ux/desktop-ux-patterns.md)

> Verified: 2026-11-11 against electronjs.org/docs/latest (api/utility-process, api/protocol) and the electron-store README (Electron 35+, ESM-only). Electron 45 stable. Budget numbers are this skill's guidance, not platform guarantees.