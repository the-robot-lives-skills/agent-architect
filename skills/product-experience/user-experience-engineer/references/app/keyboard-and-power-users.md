# Keyboard & Power Users

> Shortcut models, command palettes, selection, and focus management for the daily driver who never wants to touch a mouse.

## Table of Contents

- [1. Two Audiences, One App](#1-two-audiences-one-app)
- [2. The Shortcut Model](#2-the-shortcut-model)
- [3. Canonical App Shortcut Map](#3-canonical-app-shortcut-map)
- [4. Discoverability](#4-discoverability)
- [5. Command Palette Design](#5-command-palette-design)
- [6. Selection Models](#6-selection-models)
- [7. Focus Management as a Product Feature](#7-focus-management-as-a-product-feature)
- [8. Hover-Only Actions Need an Alternative](#8-hover-only-actions-need-an-alternative)
- [9. Undo/Redo & Copy/Paste](#9-undoredo--copypaste)
- [10. WCAG Alignment](#10-wcag-alignment)
- [11. Keyboard-Only Testing Procedure](#11-keyboard-only-testing-procedure)
- [References](#references)

---

## 1. Two Audiences, One App

Every app is used by two populations that overlap in the same UI but want opposite things from it.

| Audience | Wants | Measures success by |
|---|---|---|
| **First-timer** | Discoverable affordances, obvious labels, forgiving flows | Task completed without asking for help |
| **Daily driver** | Speed, keyboard-only paths, no confirmation dialogs for routine ops | Keystrokes per task, time-to-next-action |

Neither wins by default. A UI tuned only for first-timers (giant buttons, mouse-only menus, modal confirmations on every save) punishes someone doing the same action 200 times a day. A UI tuned only for power users (dense keymaps, no visible labels, ⌘K for everything) reads as broken to someone who has never seen it.

**Do:**
- Ship the mouse-driven, labeled path as the default UI. Layer keyboard shortcuts and the palette *on top of* it — never as the only way to do something.
- Make the fast path opt-in through repetition: hovering a button shows its shortcut; using the shortcut requires no onboarding.

**Don't:**
- Hide a primary action behind a shortcut with no visible button equivalent. If it's not in a menu, tooltip, or toolbar, it doesn't exist for a first-timer.
- Force a confirmation dialog on an action a daily driver repeats dozens of times per session (archive, mark done). Make it undoable instead (§9).

---

## 2. The Shortcut Model

### 2.1 When a Single Key Is Safe

A bare, unmodified single-key shortcut (`j`, `e`, `x`, `?`) is only safe when **no text input can have focus** while it fires.

| Condition | Rule |
|---|---|
| Any `<input>`, `<textarea>`, or `contenteditable` is focused | Single-key shortcuts must be disabled; only modifier combos (`⌘Enter`, `Esc`) still fire |
| The view is a list/table/board with no inline editable cells | Single-key shortcuts are safe |
| The view has inline editing (§10 in [./data-display.md](./data-display.md)) | Treat the whole view as "may have focus in a field"; require a modifier |

Check focus with an actual DOM check (`document.activeElement` tag/role), never a heuristic based on which panel is "active." A stray focused search box silently eating every `j` keystroke is the single most common shortcut bug.

### 2.2 Modifier Conventions

| Platform | Primary modifier | Secondary | Notes |
|---|---|---|---|
| macOS | `⌘` (Cmd) | `⌥` (Option) for word/line ops, `⌃` (Control) reserved by the OS | Never remap `⌘` to `Ctrl` for Mac users — render the glyph, not the word |
| Windows/Linux | `Ctrl` | `Alt` | `Alt` triggers native menu mnemonics in some browsers — verify before binding |
| Cross-platform display | `⌘K` (Mac) / `Ctrl+K` (Win/Linux) | — | Detect via `navigator.platform`/`userAgentData`, not user agent sniffing string matches alone |

**Do:** keep the *letter* identical across platforms (`K` for the palette, `S` for save) and swap only the modifier glyph. Divergent letters per platform force users to relearn the app when they switch machines.

### 2.3 Never Clobber the Browser or OS

| Reserved — never rebind | Owner |
|---|---|
| `⌘T`/`Ctrl+T`, `⌘W`/`Ctrl+W`, `⌘N`/`Ctrl+N` | Browser tab/window management |
| `⌘L`/`Ctrl+L`, `⌘R`/`Ctrl+R`, `F5` | Address bar, reload |
| `⌘Tab`/`Alt+Tab`, `⌘Space` | OS app/window switching, Spotlight |
| `⌘,` | OS convention for app preferences — safe to *adopt* for your own settings, not to repurpose for something else |
| `Tab`, `Shift+Tab` | Focus order — never intercept globally |
| `⌘F`/`Ctrl+F` (browser find) | Only override inside a component that explicitly replaces find with its own in-content search, and say so |
| `⌘C`/`⌘V`/`⌘X` | System clipboard — augment (§9) rather than replace unless copying an app object |
| `⌘Z`/`Ctrl+Z` | Native text-field undo inside any focused input takes priority over app-level undo |

If a shortcut requires `preventDefault()` on a key the browser also binds, that is a signal you picked the wrong key — not a signal to fight harder.

### 2.4 Sequences (`g` then `i`)

Two-key chords (Gmail/Linear-style: press `g`, release, then `i`) extend the available keyspace without colliding with single-letter actions.

| Rule | Spec |
|---|---|
| Timeout | 800ms between the two keys; abort the sequence if exceeded |
| Leader key | Reserve one letter (conventionally `g`) as "go to…" and don't bind it alone to anything else |
| Feedback | Show a small indicator ("g…") near the palette trigger so users know the sequence registered |
| Scope | Sequences are for navigation ("go to inbox", "go to settings"), not for destructive or data-mutating actions — a mistimed second key must never fire an unrelated command |

### 2.5 Reserved-Key Table (Starting Point)

Publish one canonical table per app in a settings/help page; never let two features silently claim the same key.

| Key | Meaning | Scope |
|---|---|---|
| `⌘K` / `Ctrl+K` | Command palette | Global |
| `/` | Focus search | Global, only when no field is focused |
| `?` | Shortcut cheatsheet | Global |
| `Esc` | Cancel / close top-most layer | Global |
| `⌘Enter` / `Ctrl+Enter` | Submit the focused form | Within forms |
| `j` / `k` | Next / previous item | List, table, feed views |
| `x` | Toggle selection on focused row | List, table views |
| `e` | Archive focused item | Item-management views |
| `⌘S` / `Ctrl+S` | Save (only where an explicit, non-autosave save exists) | Editors |
| `g` then `i`/`h`/`s`… | Navigate to a named section | Global |
| `↑↓←→` | Move focus in a grid/toolbar | Grids, toolbars |
| `Tab` / `Shift+Tab` | Move between focus stops (never between grid cells) | Global |

---

## 3. Canonical App Shortcut Map

A default keymap most SaaS apps converge on — deviate only when the app's core object model demands it, and say why in the spec.

| Action | Shortcut | Notes |
|---|---|---|
| Open command palette | `⌘K` / `Ctrl+K` | See §5 |
| Focus search | `/` | Only fires when nothing else is focused |
| Show shortcut help | `?` | Opens the cheatsheet overlay (§4.2) |
| Cancel / close | `Esc` | Closes the top-most overlay, drawer, or palette only — never navigates away |
| Submit form | `⌘Enter` / `Ctrl+Enter` | Works from any field inside the form, including multi-line text areas where bare `Enter` inserts a newline |
| Navigate list | `j` / `k` (down/up) | Mirrors vi; also bind `↓`/`↑` for users unfamiliar with `jk` |
| Select focused row | `x` | Toggles; does not move focus |
| Archive/dismiss | `e` | Named for the common case (email-style triage); rename the *label* per domain, keep the *key* |
| Save (explicit) | `⌘S` / `Ctrl+S` | Only bind this where a distinct "unsaved changes" state exists; autosaving apps must not claim it |
| Move focus in a grid | Arrow keys | Roving `tabindex`, not real tab stops (§7.2) |
| Move between toolbar/grid regions | `Tab` / `Shift+Tab` | Exactly one stop per region |
| Delete | `Backspace`/`Delete` on a focused, non-editing row | Confirm only if irreversible and destructive; prefer undo (§9) |

**Do:** keep this map identical across every view in the app. `j`/`k` meaning "next/previous" in one list and "indent/outdent" in another is the fastest way to make power users distrust their own muscle memory.

---

## 4. Discoverability

Power-user affordances that nobody finds are wasted engineering. Discoverability has three tiers, from passive to explicit.

### 4.1 Passive: Hints in Menus and Tooltips

- Every menu item bound to a shortcut shows it right-aligned in the menu row (`Archive` … `E`).
- Every toolbar button with a shortcut shows it in its tooltip after the ~500ms hover delay: "Archive (E)".
- Never show a shortcut hint that isn't currently bound (e.g. because the field lacks focus) — a hint that lies trains users to stop trusting hints.

### 4.2 Explicit: The `?` Cheatsheet Overlay

```
┌───────────────────────────────────────────────┐
│  Keyboard shortcuts                       [×]  │
├───────────────────────────────────────────────┤
│  Navigation                                    │
│    ⌘K            Open command palette          │
│    /             Focus search                  │
│    g then i      Go to inbox                   │
│    j / k         Next / previous item           │
│                                                 │
│  Actions                                       │
│    x             Select                        │
│    e             Archive                       │
│    ⌘Enter        Submit                        │
│                                                 │
│  General                                       │
│    ?             This screen                   │
│    Esc           Close                         │
└───────────────────────────────────────────────┘
```

- Triggered by `?` from anywhere text isn't focused, and from a persistent link in the help/account menu for users who don't know to press `?`.
- Group by task, not by key order — users scan for "how do I archive," not for "what does `e` do."
- Modal, dismissible with `Esc`, and itself keyboard-navigable (a shortcut help screen that traps focus badly is an embarrassing bug).

### 4.3 Progressive: Teach After Repeated Mouse Use

Track, client-side only, when a user performs the same mouse-driven action **5 times in a session** for which a shortcut exists, and surface a single dismissible inline hint on the 5th ("Tip: press `E` to archive — ⌘/ for more"). Cap this at once per action per week per user; nagging on every repetition trains people to ignore all hints, including useful ones.

---

## 5. Command Palette Design

### 5.1 Anatomy

```
┌─────────────────────────────────────────────────────┐
│  🔍  create new│                              esc    │  input, 48px
├─────────────────────────────────────────────────────┤
│  Suggested                                            │
│    ✚  Create new run                        ⌘N       │
│    ✚  Create new project                              │
│  Runs                                                 │
│    ▶  atlas-4192                     Failed · prod    │
│    ▶  atlas-4188                     Passed · prod    │
│  Commands                                             │
│    ⚙  Go to settings                  g then s        │
│    ⚙  Toggle dark mode                                │
├─────────────────────────────────────────────────────┤
│  ↑↓ navigate   ↵ select   esc close                   │  footer, 32px
└─────────────────────────────────────────────────────┘
```

| Element | Spec |
|---|---|
| Trigger | `⌘K`/`Ctrl+K` globally; also a visible search-icon button so it's discoverable without a shortcut |
| Input | Autofocused on open; placeholder states scope ("Search or run a command…") |
| Grouping | Group results by type (Suggested, then object types, then Commands) — never one flat list mixing records and actions |
| Result cap | ≤8 visible per group before a "+N more, press ↵ to see all" |
| Empty state | Show recent commands/records, never a blank box, when the query is empty |
| Dismiss | `Esc`, click-outside, or selecting a result |

### 5.2 Fuzzy Search & Ranking

- Match algorithm: subsequence fuzzy match (characters in order, not necessarily contiguous) so `crnw` matches "Create new run".
- Rank by, in order: exact prefix match → contiguous substring match → fuzzy subsequence match, then break ties by **recency** (used in last session) then **frequency** (used ≥3 times in 30 days).
- Recency/frequency scoring is per-user and client-cached; never let a globally-popular command outrank a user's own repeated action.
- Re-rank on every keystroke, but debounce the *network* portion (record search) at 100–150ms; keep static command matching synchronous so the list never blanks between keystrokes.

### 5.3 Grouped, Scoped & Contextual Commands

| Concept | Behavior |
|---|---|
| Global commands | Always available: navigation, "create new X", settings, theme |
| Scoped commands | Available only in context — inside a run's detail view, "Re-run this" appears; outside it, it doesn't clutter the list |
| Nested modes | Typing `>` or a recognized prefix narrows to a mode (e.g. `>` for commands only, `#` for going to a specific run by ID) — show the active mode as a removable chip at the input's left edge |
| Commands with arguments | Selecting "Assign to…" transitions the palette into a second step (pick a user) rather than closing — never require re-opening the palette mid-task |

### 5.4 Keyboard-Only Round Trip

The entire palette must be completable with **zero mouse contact**: open (`⌘K`) → type → arrow to a result → `↵` to execute or `→`/`Tab` to drill into an argument step → `↵` again to confirm → palette closes and focus lands on the result of the action (the newly created record, the navigated-to page). If any step requires a click, the palette has failed its purpose.

### 5.5 Latency Target

**<50ms per keystroke** for the visible list to update, for anything sourced client-side (recent items, static commands, already-fetched records). Server-backed search (full-text across thousands of records) gets its own debounce and loading affordance per [./data-display.md §7](./data-display.md#7-search), but the *static* portion of the palette (commands, recents) must never wait on a network round trip.

### 5.6 Skeleton (tsx)

```tsx
interface PaletteItem {
  id: string;
  group: "suggested" | "commands" | string;      // string = a record type, e.g. "runs"
  label: string;
  hint?: string;             // shortcut or metadata shown right-aligned
  icon?: React.ReactNode;
  run: () => void | { arg: ArgStep };             // returns an arg step instead of closing
}

interface ArgStep {
  prompt: string;                                  // "Assign to…"
  options: (query: string) => Promise<PaletteItem[]>;
  onSelect: (option: PaletteItem) => void;
}

function useCommandPalette(sources: PaletteSource[]) {
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<"root" | "command" | ArgStep>("root");
  const [activeIndex, setActiveIndex] = useState(0);

  // Static sources resolve synchronously; async sources merge in without blocking the list.
  const results = useMemo(
    () => rankResults(query, sources, { recency: getRecency(), frequency: getFrequency() }),
    [query, sources]
  );

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "ArrowDown") setActiveIndex(i => Math.min(i + 1, results.length - 1));
    if (e.key === "ArrowUp") setActiveIndex(i => Math.max(i - 1, 0));
    if (e.key === "Enter") execute(results[activeIndex]);
    if (e.key === "Escape") close();
  }

  function execute(item: PaletteItem) {
    const outcome = item.run();
    if (outcome && "arg" in outcome) { setMode(outcome.arg); setQuery(""); return; }
    recordUsage(item.id);          // feeds recency/frequency ranking next time
    close();
  }

  return { query, setQuery, results, activeIndex, onKeyDown, mode };
}
```

---

## 6. Selection Models

| Model | Interaction | Keyboard equivalent |
|---|---|---|
| Single select | Click a row | `↑`/`↓` moves focus, `Enter`/`Space` selects, replacing prior selection |
| Ctrl/⌘-click multi-select | Each click toggles that row without clearing others | `Ctrl+Space`/`⌘+Space` on the focused row toggles it into/out of the selection |
| Shift-click range | Selects every row between the last-clicked row and this one | `Shift+↓`/`Shift+↑` extends the range from the current anchor |
| Select-all (page scope) | Header checkbox or `⌘A` **within the list's own focus context** | Must not fire when focus is in a text field, and must never silently mean "all pages" (see [./data-display.md §9](./data-display.md#9-selection--bulk-actions)) |

**Do:** keep a single "anchor" row (the last one explicitly clicked or arrowed to without a modifier) so Shift-range selection behaves predictably after mixed mouse/keyboard use.
**Don't:** let `⌘A` inside a list also trigger the browser's "select all text on page." Scope the listener to the list's container and call `preventDefault()` only when that container has focus.

---

## 7. Focus Management as a Product Feature

Focus placement after every state change is a deliberate design decision, not a browser default to leave alone.

### 7.1 Where Focus Goes

| Event | Focus destination | Reason |
|---|---|---|
| Record created | The new record's primary field (rename input) or its row in the list | User's next action is almost always to name or open it |
| Record deleted | The next row in the list, or the list container if it was the last row | Never `<body>` — that silently resets keyboard navigation to the top of the page |
| Modal/drawer closed | The element that opened it | Restores the user's place; use a ref captured at open time, not "the last focused element" heuristics that break with nested overlays |
| Panel/drawer opened | The first focusable element inside it, or its heading if read-only | Confirms to AT users that context changed |
| Bulk action completes | The bulk bar's remaining content, or the list if the bar closed | See [./data-display.md §9](./data-display.md#9-selection--bulk-actions) |
| Form validation fails | The first invalid field | See [./forms.md](./forms.md) |

### 7.2 Roving `tabindex` in Grids and Toolbars

A grid or toolbar with N interactive elements should be **one stop** in the page's Tab order, with arrow keys moving an internal "roving" focus:

```tsx
// Only the currently-active cell has tabIndex=0; every other cell has -1.
// Arrow keys move which cell holds tabIndex=0 and call .focus() on it directly.
function useRovingIndex(count: number, columns: number) {
  const [active, setActive] = useState(0);
  function onKeyDown(e: KeyboardEvent) {
    const moves: Record<string, number> = {
      ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns,
    };
    const delta = moves[e.key];
    if (delta === undefined) return;
    e.preventDefault();
    setActive(i => Math.max(0, Math.min(count - 1, i + delta)));
  }
  return { active, onKeyDown, tabIndex: (i: number) => (i === active ? 0 : -1) };
}
```

Without roving `tabindex`, Tab must be pressed once per cell to cross a row — unusable past a handful of columns.

### 7.3 Skip Links

The first focusable element on any page with global chrome (sidebar, header) is a visually-hidden "Skip to main content" link that becomes visible on focus. Required whenever the same nav/header repeats across every route.

### 7.4 Focus-Ring Tokens

| Token | Use |
|---|---|
| `--focus-ring-color` | Accent color, ≥3:1 contrast against both light and dark surfaces |
| `--focus-ring-width` | 2px minimum |
| `--focus-ring-offset` | 2px outside for buttons/links; `-2px` inset for table cells (§2, [./data-display.md](./data-display.md)) so the ring doesn't get clipped by row overflow |

**Never** ship `outline: none` without an equally visible replacement. `:focus-visible` (not bare `:focus`) is the correct selector — it shows the ring for keyboard focus while suppressing it for mouse clicks, satisfying both audiences from §1 without a JS focus-source hack.

---

## 8. Hover-Only Quick Actions Need an Alternative

A row's `⋯` menu or inline icon buttons that render **only** `on :hover` are invisible to two entire user groups: keyboard users (nothing to hover) and touch users (no hover state exists). This is not an edge case — it is every non-mouse user, every time.

| Wrong | Right |
|---|---|
| Icon buttons with `opacity: 0` until `:hover` | Also show them on `:focus-within` of the row, and always-visible (not just on hover) on touch viewports |
| A `⋯` menu triggered only by hovering | Trigger also on focusing the row's dedicated `⋯` button via Tab, and on a long-press for touch |
| A drag handle that appears on hover | Provide a keyboard-operable "Move up / Move down" pair in the same `⋯` menu as a fallback to drag-and-drop |

**Rule:** anything revealed by `:hover` must also be revealed by `:focus-within` or `:focus-visible` on the same rule, full stop. If a design can't be adapted that way, it's not a viable interaction pattern for the app's minimum keyboard-support bar.

---

## 9. Undo/Redo Stack and Copy/Paste

### 9.1 Undo/Redo Scope

| Question | Answer app-wide |
|---|---|
| What does `⌘Z` undo? | The single most recent **committed** app action (archive, delete, field edit) — not raw keystrokes, which native text-field undo already owns |
| Where does it live? | A single global stack per document/workspace, not per-component; two different panels undoing independently confuses users about "what just happened" |
| How deep? | At minimum the last 10 actions, surfaced via a "History" affordance for anything deeper |
| Native vs app `⌘Z` | While a text field has focus, `⌘Z` is native text undo; the app-level stack only receives `⌘Z` when the container, not a field, has focus |
| Redo | `⌘Shift+Z` (Mac convention) or `Ctrl+Y` (Windows convention) — offer both, keyed off platform detection from §2.2 |
| Feedback | A transient toast naming the undone action ("Archived run undone") with a `Redo` action inside it — never a silent state flip with no confirmation |

Undo is what makes bulk destructive actions safe to make one-click instead of confirm-gated (see [./data-display.md §9](./data-display.md#9-selection--bulk-actions)): a 5-second undo window is friendlier and faster than a modal on every archive.

### 9.2 Copy/Paste of App Objects

- Copying an app object (a row, a card, a block) should populate the system clipboard with a structured payload (custom MIME type or a JSON blob under `text/plain` fallback) so paste can reconstruct the object inside the app, while still degrading to a sane plain-text representation when pasted into email or a text editor.
- Never intercept bare `⌘C`/`⌘V` on a text selection inside a field — only claim the shortcut when the *row or card itself* has focus, not a text child of it.
- Cross-tab/cross-window paste (via the real OS clipboard) should work identically to in-app paste; don't build a private in-memory clipboard that silently diverges from what `⌘C` actually put on the system clipboard.

---

## 10. WCAG Alignment

Power-user affordances aren't a separate concern from accessibility — done right, they're the same work.

| Success Criterion | How this section satisfies it |
|---|---|
| **2.1.1 Keyboard** | Every action in §3's shortcut map, plus the full palette round trip (§5.4), is operable without a pointer |
| **2.1.2 No Keyboard Trap** | The `?` cheatsheet (§4.2) and palette (§5) are dismissible with `Esc`; roving tabindex (§7.2) never leaves a grid unreachable by Tab |
| **2.4.3 Focus Order** | §7.1's explicit focus-destination rules keep the order matching the visual/logical sequence after every mutation |
| **2.4.11 Focus Not Obscured (Minimum)** | Focus-ring tokens (§7.4) plus ensuring sticky headers/bulk bars ([./data-display.md §9](./data-display.md#9-selection--bulk-actions)) don't cover the focused element |

A keyboard-first power-user feature set is, by construction, a screen-reader- and switch-device-accessible feature set. Building §2–§9 well is most of a 2.1.x/2.4.x audit already passed.

> Full success-criterion text and audit procedure: [../patterns/accessibility.md](../patterns/accessibility.md) and [../eval/rubrics/accessibility-audit.md](../../eval/rubrics/accessibility-audit.md).

---

## 11. Keyboard-Only Testing Procedure

Run this on every new interactive surface before it ships, unplugging the mouse (or setting it aside — don't just "avoid" it, which self-deceives):

1. **Tab from the top of the page to the bottom.** Every interactive element must receive visible focus, in visual order, with no trap and no skip.
2. **Operate every control with the keyboard alone**: open every menu, dialog, and drawer; submit every form; complete the primary task end-to-end.
3. **Open the command palette and complete a full task inside it** (§5.4) without touching the mouse once.
4. **Trigger every destructive/bulk action** and confirm it's either undoable (§9) or requires a keyboard-operable confirmation — never a mouse-only modal.
5. **Delete/archive/close an item and check where focus lands** (§7.1) — it must never land on `<body>` or disappear.
6. **Press `?` and verify the cheatsheet is itself fully keyboard-operable**, including closing it.
7. **Focus a text input and confirm single-key shortcuts stop firing** (§2.1) while the input holds focus.
8. **Zoom to 200% and re-run step 1** — focus rings and skip links must still be visible and usable.
9. **Record every failure with the exact step and key sequence**, not "keyboard nav is broken" — file one ticket per broken control.

### Section checklist

- [ ] Single-key shortcuts disabled whenever a text field has focus
- [ ] No shortcut clobbers a reserved browser/OS binding (§2.3)
- [ ] One canonical shortcut map, identical across every view
- [ ] `?` opens a real, keyboard-operable cheatsheet
- [ ] Command palette: grouped results, recency+frequency ranking, <50ms keystroke response, full keyboard round trip including argument steps
- [ ] Selection model has a keyboard equivalent for click, ctrl-click, and shift-click
- [ ] Focus destination specified for create, delete, close, and bulk-complete events
- [ ] Grids/toolbars use roving `tabindex`, not per-cell Tab stops
- [ ] Every `:hover`-revealed action is also `:focus-within`/touch-reachable
- [ ] `outline`/focus ring never removed without an equally visible replacement
- [ ] Undo covers every one-click destructive action; redo bound on both platforms
- [ ] Keyboard-only pass completed end-to-end with the mouse physically set aside

---

## References

- [./data-display.md](./data-display.md) — grid keyboard model, sort/selection/bulk-action mechanics this section extends
- [./component-api-design.md](./component-api-design.md) — building focus-managed, keyboard-operable primitives
- [./app-shell.md](./app-shell.md) — global chrome, skip links, URL-as-state
- [./overlays.md](./overlays.md) — focus trapping and dismissal for modals/drawers/palettes
- [./forms.md](./forms.md) — `⌘Enter` submit, validation focus behavior
- [./states.md](./states.md) — feedback states for undo toasts and async command execution
- [./elegance-playbook.md](./elegance-playbook.md) — restraint heuristics for how much chrome a shortcut needs
- [../patterns/interaction.md](../patterns/interaction.md) — hover, timing, and debounce conventions
- [../patterns/accessibility.md](../patterns/accessibility.md) — ARIA, focus management, keyboard patterns in depth
- [../design-tokens.md](../design-tokens.md) — focus-ring and motion tokens
- [../eval/rubrics/accessibility-audit.md](../../eval/rubrics/accessibility-audit.md) — audit procedure referenced in §10-11

---

*Version: 0.1.0*
