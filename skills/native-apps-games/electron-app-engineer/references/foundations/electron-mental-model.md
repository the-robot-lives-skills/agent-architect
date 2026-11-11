# Electron Mental Model

What Electron actually is, how its processes fit together, and where your web instincts transfer — and where they get you hurt.

---

## What Electron Is

Electron = **Chromium + Node.js + native OS glue**, shipped as one runtime. Your app bundles its own browser; you are not a page inside someone else's browser, you are the browser *and* the site *and* the OS integration layer. One TypeScript/React codebase produces signed installers for macOS, Windows, and Linux with identical rendering on all three.

That last point is the core trade: you pay in bundle size and memory to never debug a Safari-only or WebKitGTK-only rendering bug again.

> Verified: 2026-11-11 against endoflife.date/electron and electronjs.org/docs/latest. Current stable: **Electron 45** (released 2026-10-20, Chromium 156, Node 24). Majors ship every ~8 weeks; only the newest 3 majors are supported — budget for a rolling upgrade treadmill, not a one-time dependency choice.

---

## The Process Model

| Process | Runtime | Count | Can do | Must never do |
|---|---|---|---|---|
| **Main** | Node.js + Electron main APIs | Exactly 1 | App lifecycle, create windows, native APIs (menus, tray, dialogs, filesystem, OS integration), own all privileged state | Render UI, run untrusted code, block on heavy sync work |
| **Preload** | Sandboxed bridge context | 1 per renderer, runs before page scripts | `contextBridge.exposeInMainWorld`, `ipcRenderer`, a tiny Electron-module subset | Contain app logic, expose raw APIs, grow beyond a thin allowlist |
| **Renderer** | Chromium (sandboxed) | 1 per window / `WebContents` | Everything a web page can do: DOM, React, fetch, canvas | Touch Node, `fs`, or Electron main APIs directly |
| **Utility** | Node.js child (Chromium Services API) | As many as you fork | CPU-heavy or crash-risky work (parsing, indexing, media), talks via `MessagePort` | Hold UI state, become a second main process |

```
┌────────────────────────── Main process (Node) ──────────────────────────┐
│  app lifecycle · windows · menus/tray/dialogs · services · persistence  │
└──────┬──────────────────────────┬───────────────────────────┬───────────┘
       │ ipcMain.handle           │ utilityProcess.fork       │ webContents.send
┌──────┴───────────┐       ┌──────┴───────────┐        ┌──────┴───────────┐
│ Preload (bridge) │       │ Utility process  │        │ Preload (bridge) │
│ contextBridge    │       │ Node, no window  │        │ contextBridge    │
├──────────────────┤       └──────────────────┘        ├──────────────────┤
│ Renderer (web)   │                                   │ Renderer (web)   │
│ React, sandboxed │                                   │ React, sandboxed │
└──────────────────┘                                   └──────────────────┘
```

Rules that follow from this shape:

- **One main process is your server.** All windows share it. A crash or a blocked event loop there takes down every window.
- **Each renderer is a separate Chromium process** with its own memory budget. Ten windows ≈ ten browser tabs, cost-wise.
- **Preload is not a third place to put logic.** It runs in an isolated world before the page; its only job is to expose a minimal, typed capability surface. See [ipc-contracts.md](../architecture/ipc-contracts.md).
- **Utility processes** (`utilityProcess.fork`, callable only after `app` `ready`) are the escape hatch for work that would jank the main process. They communicate via `postMessage` / `process.parentPort` and `MessageChannelMain` ports — not shared memory.

---

## Secure Defaults (know these cold)

| `webPreferences` flag | Default | Since | Meaning |
|---|---|---|---|
| `nodeIntegration` | `false` | Electron 5 | Renderer has no Node. Enabling it also disables the sandbox. |
| `contextIsolation` | `true` | Electron 12 | Preload and page run in separate JS worlds. Disabling it disables sandboxing too. |
| `sandbox` | `true` | Electron 20 | Renderers (and their preloads) run under the Chromium OS sandbox. |
| `webSecurity` | `true` | always | Same-origin policy etc. stays on. Never disable to "fix" CORS. |

A **sandboxed preload** gets only: a `require` that loads the `electron` module (renderer subset: `contextBridge`, `crashReporter`, `ipcRenderer`, `nativeImage`, `webFrame`, `webUtils`), a reduced `process`, and web APIs. **No Node built-ins, no `Buffer`, no `fs`** — use `Uint8Array`/`TextEncoder` or bundle a polyfill. This is why electron-vite bundles the preload: a sandboxed preload cannot `require` sibling files.

Consequence: **the renderer is just a web app.** Everything privileged crosses IPC, validated at the boundary.

> Verified: 2026-11-11 against electronjs.org/docs/latest/tutorial/sandbox and /tutorial/security (Electron 45 docs).

> For the full hardening checklist (CSP, navigation guards, fuses, threat modeling), see [hardening-and-auth.md](../security/hardening-and-auth.md).
> For threat modeling the trust boundaries below, see **threat-modeler** (`references/stride-methodology.md`).

---

## Web → Desktop Concept Map

| Web concept | Desktop reality | What changes for you |
|---|---|---|
| URL bar / address origin | None. You load `loadFile()` or a custom `app://` protocol | Users can't see or type where they are; *you* must guard navigation (`will-navigate`, `setWindowOpenHandler`) |
| Tabs | Windows (`BrowserWindow`) or in-app tabs you build | Window management, bounds persistence, and focus are your job |
| Refresh (F5) | Exists (`reload` role) but is a bug-report smell | State must survive reload; don't rely on users refreshing to fix things |
| `localStorage` | Works, but partition-scoped and clearable | Source of truth belongs in main-process storage under `app.getPath('userData')` |
| Cookies / sessions | `session.defaultSession`, `persist:` partitions | You control the session; clear it deliberately, scope it per window if needed |
| `fetch` + CORS | Same in renderer; `net` module in main is session-aware | CORS still applies in renderers — don't disable `webSecurity`, proxy via main if needed |
| Service workers | Not the desktop pattern | Background work = utility processes; offline = local-first data, not SW caching |
| File input / drag-drop | `File` objects have no usable path; use `webUtils.getPathForFile` | Real filesystem access goes through main-process dialogs + IPC |
| Downloads | `session.on('will-download')` | You choose save paths and show progress in your own UI |
| Printing | `webContents.print()` / `printToPDF()` | Native print dialogs available |
| DevTools | Same Chromium DevTools | Ship them disabled for users; enable in dev builds |
| Browser extensions | Not supported | No ad-blockers or password managers will rescue your UX |
| Deploy = push to CDN | Deploy = signed installer + auto-update | Users run old versions for weeks; see [auto-update.md](../lifecycle/auto-update.md) |
| "The browser" handles OS | You handle OS | Menus, tray, dock/taskbar, notifications, deep links, file associations, single-instance |

---

## Where the Analogy Breaks

**1. There is no URL bar — you are the trust boundary.**
On the web, the browser protects users from your page. In Electron, your page *is* the app. Any XSS in the renderer is one `contextBridge` mistake away from the filesystem. Treat every renderer as potentially hostile; validate every IPC message in main. This is the single biggest mindset shift.

**2. Process boundaries are security boundaries.**
Main/preload/renderer are not modules — they are OS processes with different privilege levels. "Just import the fs helper in the component" is not a refactor, it's a sandbox escape. Design the IPC contract first ([ipc-contracts.md](../architecture/ipc-contracts.md)).

**3. OS integration is a product surface, not a nice-to-have.**
Users expect: a real menu bar with platform-correct accelerators, tray behavior, dock/taskbar presence, native notifications, file associations, deep links (`myapp://`), and single-instance semantics. Shipping without these reads as "wrapped website". See [desktop-ux-patterns.md](../ux/desktop-ux-patterns.md) and [platform-quirks.md](../platform/platform-quirks.md).

**4. Install/update is a lifecycle, not a deploy.**
Code reaches users through signed, notarized installers and an updater. You cannot hotfix by pushing; you must ship a release, and old versions keep running. Schema migrations, IPC contracts, and stored state must tolerate version skew. See [packaging-and-signing.md](../lifecycle/packaging-and-signing.md) and [auto-update.md](../lifecycle/auto-update.md).

**5. App lifecycle differs per OS.**
macOS apps stay running with zero windows (dock icon remains; `activate` recreates windows). Windows/Linux apps typically quit on last window close. `window-all-closed` and `activate` handlers must branch on `process.platform`. Tray apps invert this again (close = hide).

**6. Offline and instant are the default expectations.**
Desktop users assume local data works on a plane and clicks respond in milliseconds. Network is an enhancement, not a prerequisite: local-first persistence, visible sync status, no full-screen error states for a dropped connection.

---

## Common Misconceptions

| Claim | Reality |
|---|---|
| "Electron is just a wrapped website" | Only if you ship it that way. Menus, tray, deep links, offline data, and single-instance are the product surface — the wrapper is the easy 20% |
| "Electron apps are inherently slow" | Startup and IPC design dominate perceived speed; a well-built Electron app feels instant. Chromium rendering itself is fast |
| "It uses 1 GB of RAM, always" | Baseline is real (~100 MB+ per renderer) but bounded by your UI. Measure with `app.getAppMetrics()` before blaming the runtime |
| "Node in the renderer is fine for internal apps" | Internal apps get phished too. The sandbox defaults exist because renderer compromise is the assumed threat, not the exception |
| "Users can install an ad-blocker / extension to fix it" | No extension support. Your UX is the only UX |
| "We can hotfix like the web" | You ship installers. Plan for version skew in IPC, schema, and stored state from day one |
| "Web workers vs utility processes — same thing" | Workers live inside a renderer (web APIs only, die with the window). Utility processes are Node children of main: filesystem, native modules, independent crash domain |

---

## When Electron Is the Right Choice

Honest comparison — pick with eyes open:

| Dimension | Electron | Tauri | Native (Swift/Kotlin/C#) |
|---|---|---|---|
| UI runtime | Bundled Chromium — identical everywhere | System webview (WKWebView / WebView2 / WebKitGTK) — varies per OS | Native toolkits |
| Backend language | TypeScript/Node | Rust | Platform language |
| Installer size | ~80–120 MB+ | ~5–15 MB | Varies, usually small |
| Memory baseline | ~100–300 MB typical app | Lower (shares system webview) | Lowest |
| Team fit | Web/TS teams ship day one | Needs Rust + webview-quirk tolerance | Per-OS specialists |
| Ecosystem | Mature: native modules, updaters, tooling | Younger, improving fast | Deepest OS access |
| Update cadence burden | You ship Chromium security updates (~8-week majors) | OS updates the webview | OS updates the platform |

**Choose Electron when:** the UI is substantial and web-shaped, the team lives in TypeScript/React, cross-OS rendering consistency matters, or you need the mature desktop tooling ecosystem (this skill's default: React + TS via electron-vite).

**Choose something else when:** footprint is a headline requirement (tiny utility, kiosk on weak hardware), the team already writes Rust (Tauri), or the product is mostly deep OS integration with minimal UI (native). A menu-bar timer does not need 200 MB of Chromium — but a cross-platform editor, console, or creative tool usually earns it.

**Never choose Electron to avoid learning the platform.** The OS integration work in this skill is the job; Electron only removes the rendering and language fragmentation.

---

## Next Steps

- Scaffold: [electron-vite-project.md](electron-vite-project.md)
- Design the boundary: [ipc-contracts.md](../architecture/ipc-contracts.md)
- Structure the app: [app-architecture.md](../architecture/app-architecture.md)
- Feel native: [desktop-ux-patterns.md](../ux/desktop-ux-patterns.md)
- Skill overview: [INTRODUCTION.md](../INTRODUCTION.md)