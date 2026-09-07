# Screen Reader Testing

Manual screen reader testing methodology. Automated tools catch ~30% of issues; keyboard testing catches navigation issues; screen reader testing is the only way to verify that content is actually announced correctly.

---

## Which Screen Reader?

| Screen Reader | Platform | Cost | Primary Browser | When to Use |
|--------------|----------|------|----------------|-------------|
| **NVDA** | Windows | Free | Firefox | Primary testing target (most widely used by a11y community) |
| **VoiceOver** | macOS | Built-in | Safari | If you're on Mac (quick checks, acceptable as minimum) |
| **JAWS** | Windows | Paid | Chrome/Edge | Enterprise compliance (dominant in corporate environments) |
| **TalkBack** | Android | Built-in | Chrome | Mobile testing |
| **VoiceOver** | iOS | Built-in | Safari | Mobile testing |

**Minimum bar:** NVDA+Firefox or VoiceOver+Safari on one critical user path.

---

## NVDA Quick Start

### Starting / Stopping

- Launch NVDA from Start Menu or desktop shortcut
- Press `Insert+Q` to quit

### Key Commands

| Command | Action |
|---------|--------|
| `Insert+Space` | Toggle focus mode / browse mode |
| `Down Arrow` | Read next line (browse mode) |
| `Up Arrow` | Read previous line (browse mode) |
| `Insert+Down Arrow` | Read all from current position ("Say All") |
| `H` | Next heading (browse mode) |
| `Shift+H` | Previous heading |
| `1`–`6` | Next heading at level N |
| `F` | Next form field |
| `Shift+F` | Previous form field |
| `B` | Next button |
| `Shift+B` | Previous button |
| `L` | Next list |
| `Shift+L` | Previous list |
| `I` | Next list item |
| `T` | Next table |
| `Ctrl+Alt+Arrow` | Navigate table cells |
| `Insert+Tab` | Announce focused element |
| `Insert+F7` | Elements list (headings, links, landmarks) |

### Focus Mode vs Browse Mode

- **Browse mode:** Read the page like a document. Arrow keys move through content. Quick-nav keys (H, F, B, etc.) jump between element types. Used when consuming content.
- **Focus mode:** Interact with the application. Arrow keys are passed through to the widget. Used when operating controls (tabs, menus, comboboxes).
- NVDA toggles automatically when focus enters/leaves a form field. Manual override: `Insert+Space`.

---

## VoiceOver (macOS) Quick Start

### Starting / Stopping

- `Cmd+F5` to toggle VoiceOver on/off

### Key Commands

| Command | Action |
|---------|--------|
| `Ctrl+Option+Right/Left Arrow` | Navigate forward/backward through elements |
| `Ctrl+Option+Shift+Down/Up Arrow` | Enter/exit a group (e.g., a table or web area) |
| `Ctrl+Option+Cmd+H` | Next heading |
| `Ctrl+Option+Cmd+Shift+H` | Previous heading |
| `Ctrl+Option+Cmd+L` | Next link |
| `Ctrl+Option+Cmd+X` | Next list |
| `Ctrl+Option+U` | Rotor (element navigator) |
| `Ctrl+Option+Space` | Activate element (click button, toggle checkbox) |
| `Ctrl+Option+A` | Read all from current position |

### VoiceOver Rotor

The Rotor (`Ctrl+Option+U`) is VoiceOver's element navigator. Use Left/Right arrows to switch between element types (headings, links, form controls, landmarks, tables). Use Up/Down to navigate within the selected type. Use it to verify:

- All headings are present and meaningful
- All form fields have labels
- Landmark roles are correct
- Tab order makes sense

---

## What to Test

### Page-Level Checks

1. **Page title** — Read on page load and route change. Is it descriptive?
2. **Landmarks** — Use landmark navigation (NVDA: `D`, VoiceOver: Rotor → Landmarks). Verify `<header>`, `<nav>`, `<main>`, `<footer>`, `<aside>` are present and correctly scoped.
3. **Headings** — Use heading navigation (NVDA: `H`, VoiceOver: `Cmd+VO+H`). Verify:
   - One `<h1>` per page (ideally)
   - No skipped levels (`h1` → `h3` without an `h2`)
   - Headings are descriptive, not generic ("Content" is bad)
4. **Lists** — Verify list semantics. Screen reader says "List, N items" before reading items.

### Component-Level Checks

| Component Type | What to Verify |
|---------------|---------------|
| Navigation | Role announced as "navigation"; current page indicated |
| Links | Purpose is clear from link text alone |
| Buttons | Action is clear from label; `aria-pressed`/`aria-expanded` states announce |
| Forms | Label announced before input; required state announced; errors announced |
| Images | Decorative images silenced (`alt=""`); informative images have descriptive `alt` |
| Headings | Structure is navigable; no empty headings |
| Tables | Headers announced with cells; caption present |
| Live regions | Status updates are announced without focus change |
| Modals | Dialog role announced; background content is inert |
| Tabs | Tab role + selected state announce; panel relationship is clear |

### Form-Specific Tests

1. **Navigate to each field** using Tab or `F` key
2. **Listen for the label** — it should be announced immediately before the input type
   - "Email address, edit, required" (correct)
   - "Edit, blank" (missing label)
3. **Check required state** — should hear "required"
4. **Submit with an error** — the error should be announced (via `role="alert"` or `aria-live`)
5. **Check `aria-invalid`** — should hear "invalid entry" or similar
6. **Check autocomplete** — field should be recognized as email/name/address type

---

## Interpreting What You Hear

### Good Announcements

| Element | What AT Says |
|---------|-------------|
| `<button>Save</button>` | "Save, button" |
| `<a href="/about">About Us</a>` | "About Us, link" |
| `<label for="e">Email</label><input id="e" type="email" required>` | "Email, edit, required, auto-complete, has popup" |
| `<div role="alert">Please fix the errors below</div>` | (Immediately announces) "Please fix the errors below" |
| `<nav aria-label="Main navigation">` | "Main navigation, navigation landmark" |

### Bad Announcements (Failures)

| What You Hear | Problem | Fix |
|--------------|---------|-----|
| "Button" (no label) | Missing text/aria-label | Add text content or `aria-label` |
| "Edit, blank" (no label) | Missing label | Add `<label for>` or `aria-label` |
| "Link" (no text) | Empty link | Add text or `aria-label` |
| "Unlabeled N" (grouped elements) | Missing `aria-label` on group | Add `aria-label` or `aria-labelledby` |
| "Graphic" (image with no alt) | Missing `alt` | Add `alt` description or `alt=""` |
| Silence when status changes | Missing live region | Add `role="status"` or `aria-live` |
| "Tab" without "selected" | Missing `aria-selected` | Add `aria-selected="true"` on active tab |

---

## Testing Strategy

### Don't Test Everything

Full screen reader testing of every element is impractical. Prioritize:

1. **Critical user paths** — The 2-3 flows users must complete (checkout, registration, core feature)
2. **Custom widgets** — Anything with ARIA roles (modals, tabs, menus, comboboxes) — these don't have native screen reader support built in
3. **Dynamic content** — Live regions, AJAX-loaded content, route changes
4. **Forms** — Every form field label, every error message, every required indicator

### Quick Smoke Test (5 min)

1. Open the page with screen reader running
2. Listen to the page load announcement (title + first heading)
3. Tab through all interactive elements — listen for labels and roles
4. Navigate by headings (H key) — verify structure
5. Submit a form with errors — verify error announcement

### Full Component Test (15 min)

1. Smoke test
2. Navigate by landmarks
3. Navigate by links/buttons — verify purpose clarity
4. Interact with each custom widget — verify states (expanded, selected, pressed) announce correctly
5. Trigger dynamic content — verify live regions
6. Test modal open/close — verify focus management and background inertness

---

## Common Screen Reader Gotchas

1. **`display: none` and `visibility: hidden`** hide content from screen readers. Use the `.sr-only` class (see [aria-patterns.md](aria-patterns.md#visually-hidden-screen-reader-only)) for content that should be read but not seen.

2. **`aria-hidden="true"` on focusable elements** is a contradiction. A screen reader won't announce the element, but it's still in the tab order. Never combine `aria-hidden="true"` with `tabindex >= 0` or natively focusable elements.

3. **`alt=""` vs missing `alt`:** `alt=""` tells AT "this image is decorative, skip it." Missing `alt` attribute causes some screen readers to read the image filename. Always include the `alt` attribute, even if empty.

4. **Dynamic `aria-live` regions:** Adding a new element with `role="alert"` to the DOM may not trigger announcement in all screen readers. Pre-declare the live region in the DOM and update its text content dynamically.

5. **`tabindex` on `<body>`:** Don't. It causes unpredictable behavior. Move focus to `<main>` or an `<h1>` instead.

6. **Multiple `h1`s:** Not a WCAG failure, but a single `h1` per page keeps navigation predictable for screen reader users and avoids heading-level confusion in assistive-tech roving. When in doubt, use one.
