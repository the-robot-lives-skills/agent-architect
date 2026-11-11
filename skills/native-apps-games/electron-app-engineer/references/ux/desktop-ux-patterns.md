# Desktop UX Patterns

Making an Electron app feel like it belongs on the OS: chrome, menus, tray, dialogs, drag-and-drop, windows, and the conventions users already know. Desktop users judge "native feel" in seconds — this is the checklist that earns it.

> For wireframing, design systems, personas, and general UX depth, see **user-experience-engineer** (`references/INTRODUCTION.md`). This doc covers only the desktop/Electron-specific layer.
> For macOS polish beyond this (HIG details, vibrancy taste, AppKit interop), see **osx-design-and-develop** (`references/foundations/macos-design-principles.md`).

---

## Window Chrome: Native First

**Default to the native frame.** You get correct traffic lights / caption buttons, snap, shake, double-click-to-maximize, and screen-reader support for free. Go custom only when the design genuinely needs edge-to-edge content.

| Option | macOS | Windows | Linux |
|---|---|---|---|
| Native frame (default) | Standard title bar | Standard caption | DE-dependent (GTK/Qt) — safest choice |
| `titleBarStyle: 'hidden'` | Full-size content, traffic lights remain | No controls unless `titleBarOverlay` | No controls unless overlay |
| `titleBarStyle: 'hiddenInset'` | Traffic lights slightly inset — the common "native-feeling custom" look | n/a | n/a |
| `trafficLightPosition: {x, y}` | Reposition traffic lights in frameless windows | n/a | n/a |
| `titleBarOverlay: { color, symbolColor, height }` | n/a (use hiddenInset) | Native minimize/maximize/close drawn over your content | Supported; `symbolColor` auto-contrast |
| `frame: false` + fully custom buttons | You rebuild everything | You rebuild everything | You rebuild everything — last resort |

Platform materials (use sparingly, they are OS-version-gated):

- **Windows 11 22H2+:** `backgroundMaterial: 'mica'` (long-lived windows) or `'acrylic'` (transient) via constructor / `setBackgroundMaterial`.
- **macOS:** `vibrancy: 'sidebar' | 'titlebar' | …` via constructor / `setVibrancy` — pairs with `hiddenInset` sidebars.
- **Linux:** no reliable equivalent; don't fake translucency.

> Verified: 2026-11-11 against electronjs.org/docs/latest/api/base-window and api/browser-window (Electron 45). `titleBarOverlay` color/symbolColor are Windows/Linux; `backgroundMaterial` requires Windows 11 22H2+.

### Drag regions (custom chrome)

```css
.titlebar { -webkit-app-region: drag; height: 38px; }
.titlebar button, .titlebar input, .titlebar a { -webkit-app-region: no-drag; }
```

- Every interactive element inside a drag region needs `no-drag`, or clicks are eaten.
- Drag regions disable text selection within them — keep selectable content out.
- With `titleBarOverlay`, Windows still gives you double-click-maximize and edge snap on the overlay area; fully custom chrome must re-implement them (`win.maximize()` on double-click, etc.).
- Give custom window buttons accessible names and keyboard support — see [desktop-accessibility.md](desktop-accessibility.md).

---

## Native Menus & Accelerators

Menus are not optional on macOS (the menu bar is the app's primary command surface) and expected on Windows/Linux for anything beyond a utility.

**Use `role` for every standard item.** Roles supply platform-correct labels and accelerators automatically; a `click` handler is ignored when `role` is set.

| Group | Roles |
|---|---|
| Edit | `undo`, `redo`, `cut`, `copy`, `paste`, `pasteAndMatchStyle`, `delete`, `selectAll` |
| View/zoom | `zoomIn`, `zoomOut`, `resetZoom`, `togglefullscreen`, `reload`, `toggleDevTools` (dev only) |
| Window | `minimize`, `zoom`, `close`, `windowMenu` |
| App (macOS) | `appMenu`, `about`, `services`, `hide`, `hideOthers`, `unhide`, `quit` |
| Submenu shorthands | `fileMenu`, `editMenu`, `viewMenu`, `windowMenu` |

```ts
const menu = Menu.buildFromTemplate([
  ...(process.platform === 'darwin' ? [{ role: 'appMenu' as const }] : []),
  { role: 'fileMenu' },
  { role: 'editMenu' },        // ship this — see note below
  { role: 'viewMenu' },
  { role: 'windowMenu' }
])
Menu.setApplicationMenu(menu)
```

- **macOS:** the first submenu always carries the app name (`appMenu` role populates it). Ship an Edit menu with the standard roles: macOS routes clipboard/edit shortcuts through the application menu, and apps without one lose Cmd+C/Cmd+V in text fields. *(Long-standing platform behavior; not re-quoted verbatim from the fetched docs — see verification note.)*
- **Accelerators:** write `CommandOrControl+S` (alias `CmdOrCtrl`) — Cmd on macOS, Ctrl elsewhere. Never hardcode `Ctrl+` for cross-platform commands.
- **Local vs global:** menu accelerators fire only when the app is focused. `globalShortcut.register` fires system-wide — use sparingly, make it user-configurable, and unregister on quit. Known macOS bug: `globalShortcut` misbehaves on non-QWERTY layouts.
- **Context menus:** build a `Menu` and `menu.popup()` from the renderer's `context-menu` event (via IPC or a preload-exposed trigger). Include the edit roles for text fields — users expect Cut/Copy/Paste on right-click.
- Windows/Linux menu labels: `&File` yields Alt+F mnemonics.

> Verified: 2026-11-11 against electronjs.org/docs/latest (api/menu-item roles, tutorial/menus, tutorial/application-menu, tutorial/keyboard-shortcuts). Electron 45.

---

## Tray / Menu-Bar Utilities

| Convention | macOS | Windows | Linux |
|---|---|---|---|
| Icon | Template image (monochrome, auto light/dark), ~16–22 pt | `.ico`, 16/32 px | PNG, DE-dependent |
| Left-click | Opens menu/popover (menu-bar apps) | Often opens app; menu on right-click | Varies — follow the DE |
| Right-click | Menu | Menu (primary expectation) | Menu |
| Quit | In the tray menu — never trap the user | In the tray menu | In the tray menu |

- `new Tray(iconPath)` + `tray.setToolTip(...)` + `tray.setContextMenu(menu)`.
- Close-to-tray must be discoverable: first minimize-to-tray shows a notification ("still running here"), and the setting is reversible.
- Menu-bar-only macOS apps: `app.dock.hide()`; keep the tray menu complete (preferences, quit) because there is no dock menu.
- Tray menus are native — they get screen-reader support for free; label items plainly.

---

## Notifications

- Create from **main** (`new Notification({ title, body })`) so they work regardless of window state; route clicks to focus the relevant window.
- **Windows:** call `app.setAppUserModelId(...)` at startup (match the installer's ID) or toasts misattribute/miss actions.
- **macOS:** notification actions and reliable delivery expect a signed, bundled app — dev runs are second-class.
- **Linux:** libnotify; behavior varies by DE — degrade gracefully.
- Suppress when the originating window is focused; batch or coalesce; never notify for routine success. Respect an in-app mute setting.

---

## Drag-and-Drop & File Access

**OS file drops:** the renderer receives standard `File` objects, but `File.path` is gone (deprecated Electron 29, removed 32). Use `webUtils.getPathForFile`, exposed through the preload:

```ts
// preload
import { webUtils } from 'electron'
contextBridge.exposeInMainWorld('desktop', {
  ...api,
  getPathForFile: (file: File) => webUtils.getPathForFile(file)
})
// renderer: on drop → const path = window.desktop.getPathForFile(file)
//           → send the PATH to main via a validated IPC capability
```

- Prefer sending paths to main and letting main do the reading; don't expose broad fs capabilities.
- Guard navigation (`will-navigate` preventDefault, `setWindowOpenHandler` deny) so a dropped file or link can't navigate your window away.
- In-app DnD (reordering, panels) is ordinary HTML5 drag-and-drop — no Electron APIs needed.

**File dialogs** belong in main, invoked over IPC:

```ts
const { canceled, filePaths } = await dialog.showOpenDialog(win, {
  properties: ['openFile', 'multiSelections'],
  filters: [{ name: 'Images', extensions: ['png', 'jpg'] }]
})
```

- Passing the `BrowserWindow` makes it a **sheet on macOS** (attached, modal) — always pass it.
- `showSaveDialog` for exports; remember the last-used directory in settings and pass it as `defaultPath`.
- Never rely on `<input type="file">` for filesystem paths — sandboxed renderers don't get them.

> Verified: 2026-11-11 against electronjs.org/docs/latest/api/web-utils and the Electron breaking-changes record (File.path removed in 32; `webUtils.getPathForFile` is the replacement). Electron 45.

---

## Multi-Window UX

- Split windows along **user tasks** (document, conversation, inspector), not along code modules.
- Modal children (`parent` + `modal: true`) for decisions that block the parent; independent windows for parallel work.
- Remember bounds **per window role**; restore clamped to a connected display.
- Focus the window you just acted on; after a deep link or second-instance launch, restore-and-focus rather than stacking duplicates ([app-architecture.md](../architecture/app-architecture.md)).
- Every window needs a meaningful title (`document.title` → OS window title) — it's what Cmd+Tab / Alt+Tab and screen readers announce.

## State Persistence UX

Users expect the app to reopen where they left it: window bounds, open documents/tabs, scroll position, sidebar width, last-used directories. Persist through main-process storage, restore on launch, and **prompt for unsaved changes** on close (`close` event → `preventDefault()` → dialog → save/discard/cancel). After an auto-update relaunch, restore the same session — an update that loses open work reads as data loss.

## Dark Mode

- Drive theme from `nativeTheme.themeSource` (`'system'` default; expose light/dark/system in settings).
- Renderer follows `prefers-color-scheme` automatically; listen to `nativeTheme.on('updated')` in main to sync native chrome (overlay colors, tray icon) and push a theme event over IPC.
- Never hardcode a theme; never flash the wrong theme at startup (persist the resolved choice and apply before first paint).

## Offline-Tolerant UX

Desktop implies local-first: core features work with no network; sync is background with visible status (tray/menu bar indicator, not a blocking banner); conflicts surface as resolvable states, not error walls. A dropped connection should degrade one feature, never blank the app.

---

## Density & Typography Conventions

| Convention | macOS | Windows | Linux |
|---|---|---|---|
| System font stack | `-apple-system, BlinkMacSystemFont, "SF Pro Text"` | `"Segoe UI Variable", "Segoe UI"` | `system-ui, "Ubuntu", "Cantarell", sans-serif` |
| Base size / density | 13 px, comfortable spacing | 14 px, denser lists/rows | 14 px, follow the DE's looseness |
| Controls | Rounded, generous hit areas | Fluent: subtle corners, compact | Mixed GTK/Qt — stay neutral |
| Scrollbars | Overlay, auto-hiding | Thin, visible on hover | DE-dependent |
| Accent | System accent where possible | System accent | Avoid assuming one |

Respect OS text scaling and zoom (`zoomIn`/`zoomOut`/`resetZoom` roles); don't lock `zoomFactor`. Hit targets stay ≥ 24 CSS px even in "dense" modes.

---

## Related

- Accessibility for all of the above: [desktop-accessibility.md](desktop-accessibility.md)
- Per-OS traps behind these conventions: [platform-quirks.md](../platform/platform-quirks.md)
- Window topology & persistence mechanics: [app-architecture.md](../architecture/app-architecture.md)

> Verified: 2026-11-11 against electronjs.org/docs/latest (base-window, browser-window, menu-item, menus, application-menu, keyboard-shortcuts, web-utils). Electron 45 stable. The macOS Edit-menu/clipboard note is long-standing behavior guidance, not a verbatim docs quote.