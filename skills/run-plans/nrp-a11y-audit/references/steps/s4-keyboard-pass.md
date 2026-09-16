# s4 — Keyboard navigation pass

The most critical manual test — if a feature is unreachable by keyboard, it is
inaccessible regardless of ARIA. Load the **web-accessibility** skill (its
`references/keyboard-navigation.md` has the failure catalog); this guide stands alone.

## Procedure (per page in the frozen scope)

Mouse away. Keyboard only.

1. **Tab through the entire page.** Record in the run log:
   - the focus sequence (what received focus, in order),
   - whether the order matches the visual reading order,
   - anything skipped (missing from tab order) or any non-interactive element that
     grabbed focus (stray `tabindex`),
   - whether a skip link exists and works.
2. **Exercise each interactive element:** `Enter`/`Space` activates buttons and links;
   arrow keys work inside composite widgets (tabs, menus, listboxes); `Escape` dismisses
   overlays; `Enter` submits forms.
3. **Check for traps:** can you Tab out of every component? Does a modal trap focus
   within itself and release it (back to the opener) on close?
4. **Check focus visibility:** a visible indicator on every interactive element, not
   removed by `outline: none` without replacement; the indicator itself meets 3:1
   non-text contrast (that ratio belongs in the s6 ledger if it is suspect).
5. **Check 2.4.11 (WCAG 2.2):** scroll through the page — does any sticky header, cookie
   banner, or floating widget completely cover the focused element?

## Evidence rules

- **Findings → `## Keyboard`** in register grammar (see `references/register-format.md`),
  or `(no findings)` if the page is clean. Common rows: `<div onclick>` not in tab order
  (2.1.1 critical), modal without trap/release (2.1.2 critical), `outline: none`
  (2.4.7 high), focus obscured by sticky header (2.4.11 high), positive `tabindex`
  scrambling order (2.4.3 medium).
- **The judge-checked gate needs quotes, not adjectives.** For **at least two pages**,
  write the actual observation into the run log, e.g.:
  > On the checkout page, Tab order runs: logo → promo-banner link → nav → form. The
  > promo link sits visually *after* the nav but receives focus *before* it — order
  > contradicts reading order. No skip link exists; 14 Tabs reach the form.

  A quote names what received focus and names the failure. "Tab order seemed fine" is
  not evidence and does not pass the m3 gate.
