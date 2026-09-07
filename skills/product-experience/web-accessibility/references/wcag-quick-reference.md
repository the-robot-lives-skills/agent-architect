# WCAG 2.2 Quick Reference

Success criteria for Level A and AA, organized by POUR principles. Each entry includes a source-checkable pass/fail test.

---

## Principle 1: Perceivable

Information must be presentable in ways users can perceive.

### 1.1 Text Alternatives

| SC | Criterion | Check |
|----|-----------|-------|
| 1.1.1 (A) | Non-text Content | Every `<img>` has `alt`. Decorative images use `alt=""`. Complex images (charts, diagrams) have long descriptions via `aria-describedby` or adjacent text. `<input type="image">` has `alt`. |

### 1.2 Time-based Media

| SC | Criterion | Check |
|----|-----------|-------|
| 1.2.1 (A) | Audio-only and Video-only (Prerecorded) | Transcript for audio; text or audio description for silent video. |
| 1.2.2 (A) | Captions (Prerecorded) | `<track kind="captions">` present and synchronized. |
| 1.2.3 (A) | Audio Description or Media Alternative | Full text alternative OR audio description track. |
| 1.2.4 (AA) | Captions (Live) | Synchronized captions for live audio. |
| 1.2.5 (AA) | Audio Description (Prerecorded) | Audio description track for visual-only information. |

### 1.3 Adaptable

| SC | Criterion | Check |
|----|-----------|-------|
| 1.3.1 (A) | Info and Relationships | DOM structure conveys relationships: `<fieldset>`/`<legend>`, `<thead>`, `<nav>`, `<main>`, `<section>` with `aria-label`, heading hierarchy (`h1`→`h2`→`h3`), list semantics (`<ul>`/`<ol>`). ARIA `role` used only when HTML can't express it. |
| 1.3.2 (A) | Meaningful Sequence | DOM order matches visual reading order. CSS that reorders content doesn't break comprehension when linearized. |
| 1.3.3 (A) | Sensory Characteristics | Instructions don't rely solely on shape/size/position/orientation/sound. ("Click the round button" → "Click the Submit button.") |
| 1.3.4 (AA) | Orientation | Content works in both portrait and landscape. No `screen.orientation.lock()`. |
| 1.3.5 (AA) | Identify Input Purpose | `autocomplete` attribute set on inputs collecting common data (name, email, tel, address, etc.). |
| 1.3.6 (AA) | Identify Purpose | Use established microdata/RDFa where appropriate (not critical for most apps). |

### 1.4 Distinguishable

| SC | Criterion | Check |
|----|-----------|-------|
| 1.4.1 (A) | Use of Color | Color isn't the sole indicator. Errors have text/icons, links are underlined or have non-color differentiation. |
| 1.4.2 (A) | Audio Control | Auto-playing audio > 3s has pause/stop/volume controls. |
| 1.4.3 (AA) | Contrast (Minimum) | Text contrast >= 4.5:1 (normal) or >= 3:1 (large text >= 18pt / 14pt bold). |
| 1.4.4 (AA) | Resize Text | Text resizable to 200% without loss of content/functionality. Use `rem`/`em`, not `px` for font-size. |
| 1.4.5 (AA) | Images of Text | No images of text (logos exempt). Use actual text with CSS styling. |
| 1.4.10 (AA) | Reflow | Content reflows at 320px width (1280px at 400% zoom) without horizontal scrolling. |
| 1.4.11 (AA) | Non-text Contrast | UI components and graphical objects >= 3:1 against adjacent colors. Focus indicators, form control borders, icons. |
| 1.4.12 (AA) | Text Spacing | No loss of content when: line-height 1.5x, paragraph spacing 2x, letter-spacing 0.12em, word-spacing 0.16em. |
| 1.4.13 (AA) | Content on Hover or Focus | Hover/focus-triggered popups are dismissable, hoverable, and persistent. |

---

## Principle 2: Operable

Interface components must be operable.

### 2.1 Keyboard Accessible

| SC | Criterion | Check |
|----|-----------|-------|
| 2.1.1 (A) | Keyboard | All functionality available via keyboard. No `onmouseover`/`onclick` on non-focusable elements without `tabindex` and `role`. |
| 2.1.2 (A) | No Keyboard Trap | Focus can leave any component via keyboard. Modals have Escape. No `e.preventDefault()` on Tab without returning focus. |
| 2.1.4 (A) | Character Key Shortcuts | Single-character shortcuts require modifier OR can be disabled/remapped. |

### 2.2 Enough Time

| SC | Criterion | Check |
|----|-----------|-------|
| 2.2.1 (A) | Timing Adjustable | Auto-redirects/session timeouts > 20s offer: extend, disable, or warn. |
| 2.2.2 (A) | Pause, Stop, Hide | Auto-moving/blinking/scrolling > 5s has pause/stop/hide controls. |

### 2.3 Seizures

| SC | Criterion | Check |
|----|-----------|-------|
| 2.3.1 (A) | Three Flashes | Nothing flashes > 3 times/second. |
| 2.3.3 (AA) | Animation from Interactions | Respect `prefers-reduced-motion` for non-essential animations. |

### 2.4 Navigable

| SC | Criterion | Check |
|----|-----------|-------|
| 2.4.1 (A) | Bypass Blocks | Skip-to-content link present, OR landmark roles (`<main>`, `<nav>`) let AT skip repeated content. |
| 2.4.2 (A) | Page Titled | Every page has a descriptive `<title>`. SPA route changes update `document.title`. |
| 2.4.3 (A) | Focus Order | Tab order follows visual reading order. `tabindex` values > 0 are an anti-pattern. |
| 2.4.4 (A) | Link Purpose | Link text or context makes purpose clear. "Click here" is a failure. |
| 2.4.5 (AA) | Multiple Ways | At least 2 of: navigation, search, sitemap. |
| 2.4.6 (AA) | Headings and Labels | Headings and labels are descriptive. |
| 2.4.7 (AA) | Focus Visible | Focused element has visible focus indicator. Don't remove `:focus` outline without replacement. Use `:focus-visible` for smart indicators. |
| 2.4.11 (AA) | Focus Not Obscured (Minimum) | Focused element isn't entirely hidden by sticky headers/footers. |
| 2.4.12 (AAA) | Focus Not Obscured (Enhanced) | Focused element isn't hidden by any UI at any scroll position. |
| 2.4.13 (AAA) | Focus Appearance | Focus indicator is at least 2px thick with >= 3:1 contrast change between focused/unfocused states. |

### 2.5 Input Modalities

| SC | Criterion | Check |
|----|-----------|-------|
| 2.5.1 (A) | Pointer Gestures | Multi-point or path-based gestures have single-point alternatives. |
| 2.5.2 (A) | Pointer Cancellation | Down-event doesn't trigger action; up-event does (or down is reversible). |
| 2.5.3 (A) | Label in Name | Visible label text matches/starts the accessible name. `<button>Save</button>` not `<button aria-label="Submit form">💾</button>`. |
| 2.5.4 (A) | Motion Actuation | Functions triggered by device motion (shake) have UI alternative and can be disabled. |
| 2.5.7 (AA) | Dragging Movements | Drag-and-drop has a tap/click alternative (e.g., "Move up"/"Move down" buttons). |
| 2.5.8 (AA) | Target Size (Minimum) | Touch targets >= 24x24 CSS pixels, except when: inline link in text, essential (rendering), or user-agent default. |

---

## Principle 3: Understandable

Content and operation must be understandable.

### 3.1 Readable

| SC | Criterion | Check |
|----|-----------|-------|
| 3.1.1 (A) | Language of Page | `<html lang="en">` set. |
| 3.1.2 (AA) | Language of Parts | `lang` attribute on content in a different language: `<blockquote lang="fr">`. |

### 3.2 Predictable

| SC | Criterion | Check |
|----|-----------|-------|
| 3.2.1 (A) | On Focus | Focus on a component doesn't trigger context change (no auto-submit, no auto-navigate). |
| 3.2.2 (A) | On Input | Changing a setting doesn't auto-submit unless warned. Selecting a dropdown item doesn't auto-navigate without announcement. |
| 3.2.3 (AA) | Consistent Navigation | Repeated navigation appears in the same relative order across pages. |
| 3.2.4 (AA) | Consistent Identification | Components with the same function have consistent labels. |
| 3.2.6 (AA) | Consistent Help | Help mechanism (contact, FAQ, chat) is in the same relative order across pages. |

### 3.3 Input Assistance

| SC | Criterion | Check |
|----|-----------|-------|
| 3.3.1 (A) | Error Identification | Errors announced with text, not just color. `aria-invalid="true"` on the input. Error linked via `aria-describedby`. |
| 3.3.2 (A) | Labels or Instructions | Every input has a programmatic label. Placeholder is NOT a label. Required fields have instruction. |
| 3.3.3 (AA) | Error Suggestion | Errors include fix instructions ("Enter a valid email address" not just "Error"). |
| 3.3.4 (AA) | Error Prevention (Legal/Financial) | Submissions are reversible, checked, confirmed, or undoable. |
| 3.3.7 (A) | Redundant Entry | Previously entered info auto-populated or selectable (no re-entry of same data). |
| 3.3.8 (AA) | Accessible Authentication | Don't require cognitive function tests (memory puzzle, etc.) for auth. |

---

## Principle 4: Robust

Content must work with assistive technologies.

### 4.1 Compatible

| SC | Criterion | Check |
|----|-----------|-------|
| 4.1.2 (A) | Name, Role, Value | Every UI component has: accessible name, role (native or ARIA), and current value/state. `aria-checked`, `aria-expanded`, `aria-selected`, `aria-pressed` reflect actual state. |
| 4.1.3 (AA) | Status Messages | Status messages announced without stealing focus. Use `role="status"`, `role="alert"`, or `aria-live`. |
