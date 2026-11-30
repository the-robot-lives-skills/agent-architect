# Desktop Accessibility

Electron-specific accessibility: how screen readers reach your renderer, focus across windows, keyboard and accelerators, custom chrome, scaling, and motion. The web fundamentals still apply — this doc covers what changes when the page becomes an app.

> For WCAG 2.2 criteria, contrast math, ARIA patterns, and accessible component design, see **web-accessibility** (`references/INTRODUCTION.md`). This doc deliberately does not duplicate them.
> For test automation of the checks below, see **sdet-engineer** (`references/INTRODUCTION.md`).

---

## How Screen Readers Reach an Electron App

Your renderer is Chromium: the DOM is exposed to assistive technology (AT) through Chromium's accessibility tree, exactly as in Chrome. Electron-specific behavior:

- **Automatic enablement:** Electron enables accessibility features when it detects assistive technology (VoiceOver, JAWS, NVDA…). You do not need to "turn on a11y" for real users.
- **Manual toggle:** `app.setAccessibilitySupportEnabled(true)` (macOS/Windows) forces the tree on — useful for an in-app preference and for testing. The system's AT state overrides this setting; you cannot force it off while a screen reader is running.
- **macOS external activation:** AT can set the `AXManualAccessibility` attribute on your app to enable the tree programmatically.
- Native surfaces (application menu, tray menu, native dialogs) are rendered by the OS and are accessible by construction — one more reason to prefer native chrome and menus over custom reimplementations.

> Verified: 2026-11-11 against electronjs.org/docs/latest/tutorial/accessibility (Electron 45).

| OS | Screen readers to test with | Notes |
|---|---|---|
| macOS | VoiceOver (Cmd+F5) | Rotor navigation mirrors web semantics; test custom chrome explicitly |
| Windows | NVDA (free) + JAWS | NVDA + Chromium is the common combo; JAWS differs in browse-mode behavior |
| Linux | Orca | Coverage varies by DE; test on your target distro |

---

## Custom Chrome Needs Explicit Semantics

Native frames give you accessible minimize/maximize/close for free. The moment you go frameless, **you own those buttons**:

```tsx
<div className="titlebar" role="toolbar" aria-label="Window controls">
  <button aria-label="Minimize" onClick={minimize}>…</button>
  <button aria-label="Maximize" onClick={toggleMaximize}>…</button>
  <button aria-label="Close" onClick={close}>…</button>
</div>
```

- Real `<button>` elements (or `role="button"` + `tabindex="0"` + Enter/Space handlers) — never bare divs with click handlers.
- Drag regions (`-webkit-app-region: drag`) are invisible to AT; ensure every interactive child remains focusable and labeled.
- Reflect state: `aria-pressed`/`aria-label` updates for maximize↔restore, mute toggles, etc.
- Icon-only controls throughout the app (toolbar, sidebar) need accessible names — `aria-label` or visually-hidden text, not `title` alone.

---

## Focus Management Across Windows

Each `BrowserWindow` is a separate focus context; the OS moves focus between windows, but **DOM focus inside a window is your job**.

- **Window titles are announcements:** `document.title` becomes the OS window title — what Cmd+Tab/Alt+Tab and screen readers read. Make it meaningful and current (`"Invoice 42 — Acme Books"`, not `"Electron App"`).
- **On show/focus:** `win.show()` / `win.focus()` focus the window, not an element. Follow with `win.webContents.focus()` and a renderer-side focus target (first field, last-active element) — especially for windows opened by keyboard action.
- **Modal children:** trap focus inside the dialog, close on Escape, and return focus to the invoking element in the parent window when it closes.
- **Never steal focus** from another window mid-task (background sync completing, notification arriving). Focus changes are for user-initiated navigation only.
- Route-driven focus: when an IPC deep link or menu command changes the view, move focus to the new view's heading or first control so AT users aren't left on a stale element.

Concrete focus-on-show wiring (main asks, renderer acts):

```ts
// main — after creating a window for a keyboard-initiated action
win.once('ready-to-show', () => {
  win.show()
  win.webContents.focus()
  win.webContents.send('window:focus-request')   // typed push channel
})
```

```tsx
// renderer — focus a sensible target when the window asks
useEffect(() => window.desktop.onFocusRequest(() => {
  document.querySelector<HTMLElement>('[data-autofocus]')?.focus()
}), [])
```

---

## Keyboard Navigation & Accelerators

- **Tab order** must reach everything interactive, in visual order. Test each window keyboard-only; a drag-region titlebar must not swallow Tab.
- **Use menu roles for standard commands** (`copy`, `paste`, `undo`, `zoomIn`, `zoomOut`, `resetZoom`, `togglefullscreen`…). Roles give platform-correct accelerators and keep commands discoverable in the menu — screen-reader users browse menus to learn shortcuts.
- Write cross-platform accelerators as `CommandOrControl+…`; don't hardcode Ctrl or Cmd.
- **Don't swallow keys:** renderer `keydown` handlers must not `preventDefault()` Tab, Escape, or platform edit shortcuts unless they provide the equivalent behavior.
- **Global shortcuts** (`globalShortcut`) fire system-wide: keep them few, user-configurable, and conflict-checked; announce registration failures in settings. (Known macOS issue on non-QWERTY layouts.)
- Keep Chromium's default focus outline or replace it with an equally visible `:focus-visible` style — never `outline: none` without a replacement.
- Provide skip links / landmark regions (`main`, `nav`, `role="search"`) in complex windows; AT users navigate by landmarks, and desktop apps with sidebars need them as much as websites.

> Verified: 2026-11-11 against electronjs.org/docs/latest (api/menu-item roles, tutorial/keyboard-shortcuts). Electron 45.

---

## Announcing Async Work

Desktop apps are full of IPC-driven async results (save, sync, export). Screen-reader users get nothing from a silent state change:

- Status changes ("Saved", "Sync complete", "3 files imported") → `aria-live="polite"` region.
- Errors that block progress → `role="alert"` or focus the error summary.
- Long operations → announce start and completion; pair with a visible progress indicator.
- Toasts must not be the only carrier of important information, and must be dismissible/reachable by keyboard.

---

## High-DPI & Scaling

- Chromium handles `devicePixelRatio` and OS scaling automatically — use CSS px and relative units, not device pixels, and don't fight it.
- **Test at 125% / 150% / 200% OS scaling** (Windows display settings; macOS "Larger Text" / scaled resolutions). Layouts must not clip or overlap; this is where fixed-px custom titlebars break.
- Keep zoom enabled (`zoomIn`/`zoomOut`/`resetZoom` roles); respect user zoom across relaunches if you persist it.
- Hit targets ≥ 24×24 CSS px (WCAG 2.2 target-size depth lives in **web-accessibility**); dense desktop lists still need reachable rows.
- Icons: provide @2x assets or SVG; tray icons need platform-correct sizes (see [desktop-ux-patterns.md](desktop-ux-patterns.md)).

## Reduced Motion

- Renderer: honor `@media (prefers-reduced-motion: reduce)` — Chromium reflects the OS setting (macOS "Reduce motion", Windows "Show animations off"). Disable parallax, auto-playing transitions, and animated skeletons; keep instant state changes.
- Native side: avoid custom window show/hide animations; `setVibrancy` animation durations should be zero when reduced motion is on (query via IPC from the renderer's `matchMedia`).
- Never encode meaning in motion alone (a shaking icon must also have a label/state).

## Forced Colors / High Contrast

Windows high-contrast mode surfaces in Chromium as `forced-colors: active` (and `prefers-contrast: more`). In forced-colors mode the OS overrides your palette:

- Don't fight it with `forced-color-adjust: none` except on tiny decorative elements where the override destroys meaning (e.g., a color-coded swatch that keeps its own colors plus a text label).
- Ensure borders/outlines exist on controls — backgrounds alone disappear when the OS flattens colors.
- Test once per release with Windows high contrast on; custom titlebars and icon-only toolbars are the usual casualties.

---

## Common Electron A11y Failures

| Symptom | Usual cause | Fix |
|---|---|---|
| Screen reader silent in a window | AT not detected in dev; tree never enabled | Run real AT, or `app.setAccessibilitySupportEnabled(true)` in dev |
| Window announced as "Electron App" | `document.title` never updated | Set meaningful, current titles per view/document |
| Custom close/minimize buttons unreachable | Bare divs in a drag region | Real buttons, labels, `no-drag`, keyboard handlers |
| Cmd+C/Cmd+V dead in inputs (macOS) | No Edit menu with standard roles | Ship `editMenu` role ([desktop-ux-patterns.md](desktop-ux-patterns.md)) |
| Focus lost after closing a modal | No focus return | Restore focus to the invoking element |
| "Saved" never announced | Silent IPC state change | `aria-live` status region |
| Layout clipped at 150% scaling | Fixed-px chrome | Relative units; test the scaling matrix |

---

## Verification Checklist (per release, per OS)

| Pass | What to do |
|---|---|
| Keyboard-only | Every window: Tab/Shift+Tab reach all controls; Escape closes modals; accelerators work; focus visible |
| Screen reader | VoiceOver / NVDA / Orca: launch → main task → settings → quit; custom chrome announced; async results announced |
| Scaling | 100/125/150/200%: no clipping; zoom roles work |
| Motion | Reduced-motion OS setting honored in renderer and native chrome |
| Contrast & semantics | Automated axe scan of each renderer route + manual criteria sweep — owned by **web-accessibility** / **sdet-engineer** tooling |

Chromium DevTools' Accessibility pane (per renderer) shows the computed tree — inspect it when a screen reader announces something wrong; fix the DOM/ARIA, not the symptom. Force the tree on with `app.setAccessibilitySupportEnabled(true)` in dev if your test machine has no AT running.

---

## Related

- The chrome and controls being made accessible: [desktop-ux-patterns.md](desktop-ux-patterns.md)
- Window topology that focus management must cover: [app-architecture.md](../architecture/app-architecture.md)
- Test strategy and automation: [testing-strategy.md](../lifecycle/testing-strategy.md)

> Verified: 2026-11-11 against electronjs.org/docs/latest/tutorial/accessibility, api/menu-item, tutorial/keyboard-shortcuts (Electron 45). WCAG 2.2 criterion-level guidance is intentionally delegated to the web-accessibility skill.