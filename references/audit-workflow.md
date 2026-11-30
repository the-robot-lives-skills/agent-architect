# Audit Workflow

Step-by-step methodology for auditing a web page or component for WCAG 2.2 AA compliance. Use [assets/audit-checklist.md](../assets/audit-checklist.md) as a fillable companion.

---

## Audit Types

| Type | Scope | Duration | When to Use |
|------|-------|----------|-------------|
| **Component audit** | Single component (form, modal, nav) | 10-15 min | New component, pre-merge check, bug report |
| **Page audit** | Full page including all components | 30-60 min | New page launch, post-redesign, compliance check |
| **Flow audit** | Multi-page user flow (checkout, registration) | 45-90 min | Critical user paths, legal/financial transactions |
| **Quick check** | Known-suspect areas only | 5-10 min | After a fix, before shipping |

---

## Phase 1: Automated Scan

Run one or more automated tools. These catch ~30% of issues — primarily missing labels, contrast violations, ARIA misuse, and heading order problems.

### Tools

| Tool | How to Run | Best For |
|------|-----------|----------|
| axe-core | Browser extension (axe DevTools) or npm CLI | Comprehensive source-level scan |
| Lighthouse | Chrome DevTools → Lighthouse → Accessibility | Quick overview with scoring |
| WAVE | Browser extension | Visual overlay of issues on the page |

### What Automated Tools Catch

- Missing `alt` on images
- Missing form labels
- Contrast violations (if colors are in computed styles)
- Invalid ARIA attributes (wrong roles, missing required attributes)
- Duplicate IDs
- Missing `lang` on `<html>`
- Empty headings or buttons
- Incorrect heading hierarchy

### What Automated Tools Miss

- Keyboard navigation issues (tab order, focus traps, missing keymaps)
- Screen reader announcement quality
- Focus visibility (if removed via CSS)
- Logical heading structure (detects hierarchy, not whether it makes sense)
- Content meaning (labels present but not descriptive)
- Dynamic content announcements (live regions)
- Touch target sizes
- Reflow/responsive behavior

**Manual testing is mandatory.** Automated tools are a first filter, not a finish line.

---

## Phase 2: Keyboard Navigation

The most critical manual test. If a component fails here, everything else is secondary.

### Test Procedure

1. **Mouse away.** Put the mouse aside. Navigate using only keyboard.
2. **Tab through the entire page/component.** Record:
   - Every element that receives focus
   - Whether focus order matches visual reading order
   - Whether any element is skipped (missing from tab order)
   - Whether any non-interactive element receives focus (decorative elements with stray `tabindex`)
3. **Check each interactive element:**
   - `Enter`/`Space` activates buttons and links
   - Arrow keys work within composite widgets (tabs, menus, listboxes)
   - `Escape` closes/dismisses overlays and popups
   - `Enter` submits forms
4. **Check for focus traps:**
   - Can you Tab out of every component?
   - Does a modal trap focus correctly (within itself) but release on close?
5. **Check focus indicator visibility:**
   - Is there a visible focus ring on every interactive element?
   - Does it meet 3:1 contrast against the background?
   - Is it removed by any CSS (`outline: none` without replacement)?

### Common Keyboard Failures

| Failure | Symptom | Fix |
|---------|---------|-----|
| `<div onclick>` | Not in tab order, can't activate | Use `<button>` or add `tabindex="0"` + `role="button"` + key handlers |
| `outline: none` | No visible focus indicator | Add `:focus-visible` styles with 3:1 contrast |
| Modal without trap | Focus escapes behind modal overlay | Add focus trap, see [aria-patterns.md](aria-patterns.md#modal--dialog) |
| Modal without restore | Focus lost after closing modal | Store `document.activeElement` on open, restore on close |
| Custom dropdown | Can't navigate with keyboard | Implement arrow-key + Enter + Escape, see [aria-patterns.md](aria-patterns.md#combobox--autocomplete) |
| `tabindex` > 0 | Messes up tab order | Remove positive tabindex values; restructure DOM instead |
| Skip link missing | Must Tab through entire nav | Add skip link, see [keyboard-navigation.md](keyboard-navigation.md#skip-links) |

---

## Phase 3: Screen Reader Spot-Check

Test critical user paths with at least one screen reader. Full coverage of every element is not required — focus on:

- Page title and landmark structure (header, nav, main, footer)
- Headings (can the user navigate by heading level?)
- Form interactions (label announcement, error announcement, required state)
- Dynamic content (are status changes announced?)
- Custom widgets (do roles/states announce correctly?)

### Which Screen Reader?

| Screen Reader | Platform | Cost | Browser |
|--------------|----------|------|---------|
| NVDA | Windows | Free | Firefox (primary), Chrome |
| VoiceOver | macOS/iOS | Built-in | Safari |
| JAWS | Windows | Paid | Chrome, Edge |
| TalkBack | Android | Built-in | Chrome |

**Minimum bar:** Test with NVDA+Firefox or VoiceOver+Safari on one critical path.

> Detailed testing methodology: [screen-reader-testing.md](screen-reader-testing.md)

---

## Phase 4: Manual Criteria Review

Go through the remaining WCAG criteria that automated tools and keyboard/screen reader tests didn't cover. Use [assets/audit-checklist.md](../assets/audit-checklist.md) as a fillable tracker.

Key criteria requiring manual review:

| Criterion | Manual Check |
|-----------|-------------|
| 1.3.2 Meaningful Sequence | Read page with CSS disabled — does it still make sense? |
| 1.4.10 Reflow | Zoom to 400% — does content reflow without horizontal scroll? |
| 1.4.1 Use of Color | Check error states, status indicators, links — any color-only cues? |
| 2.2.1 Timing Adjustable | Is there a session timeout? Can it be extended? |
| 2.3.3 Animation from Interactions | Is `prefers-reduced-motion` respected? |
| 2.4.4 Link Purpose | Read link text out of context — is the purpose clear? |
| 2.5.8 Target Size | Are touch targets >= 24x24 CSS px? |
| 3.2.1 On Focus | Does focusing any element trigger navigation or form submission? |
| 3.3.3 Error Suggestion | Do error messages tell the user how to fix the problem? |
| 3.3.7 Redundant Entry (A) | Does the same info have to be re-entered in the same process (e.g., shipping = billing with no autofill)? |
| 3.3.8 Accessible Authentication (AA) | Does login require a puzzle or memory test? |

---

## Phase 5: Prioritized Fix List

### Priority Levels

| Priority | Criteria | User Impact | Examples |
|----------|----------|-------------|----------|
| **Critical** | Blocks users entirely | Cannot complete task | Keyboard trap, no form label, focusable hidden content, submit button not keyboard-operable |
| **High** | Significant barrier | Task possible but very difficult | Missing ARIA role on custom widget, contrast < 3:1, no heading structure, no error text |
| **Medium** | Degraded experience | Task harder than necessary | Contrast 3:1-4.5:1, no skip link, placeholder as label, no `prefers-reduced-motion` |
| **Low** | Polish | Minor inconvenience | Missing `autocomplete`, suboptimal `aria-label` wording, AAA opportunities |

### Fix List Format

```markdown
## Accessibility Audit: [Component/Page Name]

**Summary:** 12 violations — 2 Critical, 5 High, 4 Medium, 1 Low

### Critical

#### 1. Submit button not keyboard-operable (WCAG 2.1.1)
- **Element:** `<div onclick="submitForm()">` (line 45)
- **Issue:** Click handler on a `<div>` — not focusable, not keyboard-operable
- **Fix:**
  ```html
  <!-- Before -->
  <div onclick="submitForm()">Submit</div>
  <!-- After -->
  <button type="submit">Submit</button>
  ```
- **Verify:** Tab to the button, press Enter to submit

### High
...
### Medium
...
### Low
...
```

### Fix Order

1. Fix all Critical issues first (these block users completely)
2. Fix High issues in the same PR (significant barriers)
3. Batch Medium issues into follow-up work
4. Low issues go on a backlog
