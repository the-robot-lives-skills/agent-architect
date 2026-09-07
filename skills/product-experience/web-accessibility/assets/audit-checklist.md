# WCAG 2.2 AA Audit Checklist

Fillable checklist for auditing a page or component. Use alongside [audit-workflow.md](../references/audit-workflow.md).

**Target:** _______________________________
**Auditor:** _______________________________
**Date:** _______________________________

---

## Principle 1: Perceivable

### 1.1 Text Alternatives
- [ ] Every `<img>` has an `alt` attribute (descriptive for content, `""` for decorative)
- [ ] Complex images (charts, diagrams) have extended descriptions
- [ ] `<input type="image">` has `alt`

### 1.2 Time-based Media
- [ ] Prerecorded video has captions (`<track kind="captions">`)
- [ ] Prerecorded video has audio description or full text alternative
- [ ] Audio-only content has transcript
- [ ] Live audio has synchronized captions

### 1.3 Adaptable
- [ ] DOM structure conveys relationships (headings, lists, tables, fieldsets)
- [ ] ARIA `role` used only when HTML can't express semantics
- [ ] DOM order matches visual reading order
- [ ] No CSS-only reordering that breaks linearized comprehension
- [ ] Instructions don't rely solely on shape/size/position/orientation/sound
- [ ] Content works in both portrait and landscape
- [ ] `autocomplete` attribute on inputs collecting common data

### 1.4 Distinguishable
- [ ] Color is not the sole indicator (errors, status, links, required fields)
- [ ] Auto-playing audio has pause/stop/volume controls
- [ ] Text contrast >= 4.5:1 (normal) or >= 3:1 (large text)
- [ ] Text resizable to 200% without loss of content
- [ ] No images of text (except logos)
- [ ] Content reflows at 320px width without horizontal scroll
- [ ] UI components and graphical objects >= 3:1 contrast
- [ ] Content survives text spacing overrides (line-height, letter-spacing, word-spacing)
- [ ] Hover/focus popups are dismissable, hoverable, and persistent

---

## Principle 2: Operable

### 2.1 Keyboard Accessible
- [ ] All functionality is keyboard-operable
- [ ] No keyboard traps (can Tab out of every component)
- [ ] Modals/dialogs have Escape handler
- [ ] Single-character shortcuts require modifier OR can be disabled

### 2.2 Enough Time
- [ ] Session timeouts/redirects offer extend/disable/warn
- [ ] Moving/blinking/scrolling content has pause/stop/hide

### 2.3 Seizures
- [ ] Nothing flashes more than 3 times per second
- [ ] `prefers-reduced-motion` respected for non-essential animations

### 2.4 Navigable
- [ ] Skip-to-content link present OR landmark-only navigation works
- [ ] Every page/route has a descriptive `<title>`
- [ ] Tab order matches visual reading order (no positive `tabindex`)
- [ ] Link text or context makes purpose clear (no "click here")
- [ ] At least 2 navigation methods (nav, search, or sitemap)
- [ ] Headings and labels are descriptive
- [ ] `:focus-visible` styles present with >= 3:1 contrast
- [ ] Focused element not entirely obscured by sticky headers/overlays

### 2.5 Input Modalities
- [ ] Multi-point/path gestures have single-point alternative
- [ ] Down-event doesn't trigger; up-event does (or is reversible)
- [ ] Visible label matches/starts accessible name
- [ ] Motion-activated functions have UI alternative and can be disabled
- [ ] Drag-and-drop has tap/click alternative
- [ ] Touch targets >= 24x24 CSS pixels

---

## Principle 3: Understandable

### 3.1 Readable
- [ ] `<html lang>` set
- [ ] `lang` attribute on content in a different language

### 3.2 Predictable
- [ ] Focus doesn't trigger context change (auto-submit, auto-navigate)
- [ ] Input change doesn't auto-submit without warning
- [ ] Navigation appears in same relative order across pages
- [ ] Components with same function have consistent labels
- [ ] Help mechanism (contact, FAQ, chat) in same relative order across pages

### 3.3 Input Assistance
- [ ] Errors identified with text (not just color)
- [ ] `aria-invalid="true"` on erroring inputs
- [ ] Errors linked via `aria-describedby`
- [ ] Every input has a programmatic label (placeholder is NOT a label)
- [ ] Required fields indicated semantically (`required` or `aria-required`)
- [ ] Error messages include fix instructions
- [ ] Legal/financial submissions are reversible, checked, confirmed, or undoable
- [ ] Previously entered info is auto-filled or selectable (no redundant entry)
- [ ] Authentication doesn't require cognitive function test (puzzle, memory)

---

## Principle 4: Robust

### 4.1 Compatible
- [ ] Every UI component has accessible name, role, and value/state
- [ ] `aria-checked`/`aria-expanded`/`aria-selected`/`aria-pressed` reflect actual state
- [ ] Status messages announced via `role="status"`, `role="alert"`, or `aria-live`
- [ ] No `aria-hidden="true"` on focusable elements
- [ ] Live regions pre-declared in DOM (not dynamically added)
- [ ] No duplicate IDs within the same view

---

## Summary

| Principle | Pass | Fail | N/A |
|-----------|------|------|-----|
| 1. Perceivable | | | |
| 2. Operable | | | |
| 3. Understandable | | | |
| 4. Robust | | | |

**Overall:** [ ] Pass [ ] Fail

### Notes

_______________________________________________________________
_______________________________________________________________
_______________________________________________________________
