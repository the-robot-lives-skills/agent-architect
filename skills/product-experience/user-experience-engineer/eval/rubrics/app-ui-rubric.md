# Application UI Rubric

> Weighted scoring criteria for web application (product) UI — task efficiency, state coverage, data legibility, and systemization, as distinct from visual/landing/component scoring.

This rubric is **complementary** to [./rubrics.md](./rubrics.md): the Visual Design Rubric (§2 there) and Component Library Rubric (§5 there) still apply to an application's individual screens and components. This rubric adds the criteria that only make sense at the level of a *working application* — task flow, state completeness, data density, and behavior under real content — which a static visual score cannot capture. Score a product screen with **both**: visual/component quality from `rubrics.md`, application behavior from this document.

## Table of Contents

- [1. How to Use This Rubric](#1-how-to-use-this-rubric)
- [2. Weighted Criteria](#2-weighted-criteria)
- [3. Scoring Guide](#3-scoring-guide)
- [4. The 10-Minute Triage](#4-the-10-minute-triage)
- [5. Score Interpretation Bands](#5-score-interpretation-bands)
- [6. Report Template](#6-report-template)
- [7. Calibration Example](#7-calibration-example)
- [8. Calibration Notes](#8-calibration-notes)
- [References](#references)

---

## 1. How to Use This Rubric

1. Pick the top 3 tasks a user actually does in this screen/flow before scoring anything — Task Efficiency and several other criteria are scored against those, not against the screen in the abstract.
2. Score each criterion 1-10 using §3's descriptors, citing observable evidence (a click count, a missing state, a contrast ratio) — never a vibe.
3. Multiply by weight, sum for the overall score.
4. Anything below 5 on a single criterion is a named blocker regardless of the overall average — do not let a high overall score bury a critical single-criterion failure (e.g. no keyboard support).
5. Use the [10-minute triage](#4-the-10-minute-triage) for a fast gate; use the full rubric for a release or handoff review.

---

## 2. Weighted Criteria

| # | Criterion | Weight | Why this weight |
|---|-----------|--------|------------------|
| 1 | Information architecture & navigation | 12% | Wrong IA invalidates everything built on top of it — the single highest-leverage structural criterion |
| 2 | Task efficiency | 14% | The primary reason a user opens the app; directly measurable in clicks/keystrokes, so it's weighted highest |
| 3 | State completeness | 12% | Missing states are the most common cause of production incidents and support tickets, and are countable, not subjective |
| 4 | Data legibility & density | 10% | Most application screens exist to communicate data; illegible data defeats the app's purpose regardless of polish |
| 5 | Form & input quality | 8% | Forms are where most task failures and abandonment concentrate |
| 6 | Feedback & error handling | 8% | Silent or unclear failure is the fastest way to erode trust in a tool used daily |
| 7 | Visual hierarchy & restraint | 8% | Necessary but downstream of structure — an app with perfect hierarchy and wrong IA is still unusable |
| 8 | Consistency & systematization | 8% | Predicts long-term maintainability and cross-screen learnability, not just this screen's polish |
| 9 | Accessibility (WCAG 2.2 AA) | 8% | Legal and ethical floor, and a proxy for overall craft — a11y gaps correlate with other quality gaps |
| 10 | Performance & perceived speed | 6% | Real but partially infrastructure-dependent, not purely a design decision, hence a smaller share |
| 11 | Responsive/adaptive behavior | 3% | Important but usually binary (works / doesn't) rather than a rich gradient of quality for most desktop-first apps |
| 12 | Content & microcopy quality | 3% | High-leverage per word but small total surface area on most screens |
| | **Total** | **100%** | |

---

## 3. Scoring Guide

### 3.1 Information Architecture & Navigation (12%)

| Score | Evidence |
|-------|----------|
| 9-10 | Nav hierarchy matches users' mental model; current location always unambiguous; no orphaned or duplicate destinations; breadcrumbs/URL reflect state |
| 7-8 | Structure is logical; one or two items are mis-grouped or a level too deep |
| 5-6 | Findable with effort; some content lives in an unexpected section; nav depth exceeds 3 levels without a rationale |
| 3-4 | Users regularly ask "where is X"; duplicate or conflicting entry points to the same destination |
| 1-2 | No consistent structure; navigation state is not reflected anywhere (URL, breadcrumb, active state) |

**Observable checks:** count clicks from home to each major destination; check the URL updates per view; verify the active nav item is unambiguous at every level.

### 3.2 Task Efficiency (14%)

Score against the **top 3 tasks** identified in step 1 of §1.

| Score | Evidence |
|-------|----------|
| 9-10 | Each top task completable in the minimum plausible steps; full keyboard path exists and is discoverable; no redundant confirmation screens |
| 7-8 | Tasks completable efficiently; one has an avoidable extra click/step; keyboard support covers most but not all of the flow |
| 5-6 | Tasks completable but with detours (extra navigation, unnecessary modal); keyboard support is partial or undiscoverable |
| 3-4 | A top task requires an unreasonable number of steps or a workaround (e.g. leaving the flow to look up an ID) |
| 1-2 | A top task cannot be completed, or requires a non-obvious sequence with no in-context guidance |

**Observable checks:** for each of the 3 top tasks, literally count clicks/keystrokes from entry point to completion; attempt the task using only the keyboard (Tab, Enter, arrow keys, Escape) and note where it breaks.

### 3.3 State Completeness (12%)

Score by **counting missing states**, not by impression. For every list/panel/form in scope, check for: empty, loading, partial-loading, error, permission-denied, and one-item/many-item edge cases.

| Score | Evidence |
|-------|----------|
| 9-10 | 0 missing states across the screen; every state is designed (not a generic spinner or blank div) |
| 7-8 | 1-2 missing or generic (non-custom) states |
| 5-6 | 3-5 missing states, or several present but generic ("Loading…" text instead of a skeleton) |
| 3-4 | 6-9 missing states; error states present but unhelpful (no next action) |
| 1-2 | 10+ missing states, or no error/empty handling anywhere in scope |

**Observable checks:** build a state matrix (component × {empty, loading, error, permission, 1-item, many-item}) and mark each cell present/generic/missing; the missing-cell count drives the score.

> Full state matrix and skeleton rules: [../../app/states.md](../../references/app/states.md).

### 3.4 Data Legibility & Density (10%)

| Score | Evidence |
|-------|----------|
| 9-10 | Numerics tabular and right-aligned; column priority defined for narrow viewports; density matches use frequency (dense for daily-driver views); nothing truncates a value users must compare |
| 7-8 | Mostly legible; one table/list has misaligned numerics or an unmanaged truncation |
| 5-6 | Readable but inefficient — too much whitespace for a data-dense context, or columns shrink together at narrow widths |
| 3-4 | Key values are truncated with no way to see the full value; no visual distinction between data types (text vs. numeric vs. status) |
| 1-2 | Data is illegible at the shipped width, or requires horizontal scroll to read a single row |

**Observable checks:** resize the viewport to the narrowest supported width and confirm which columns survive; verify `font-variant-numeric: tabular-nums` (or equivalent) on any updating numeric column.

> Implementation patterns: [../../app/data-display.md](../../references/app/data-display.md).

### 3.5 Form & Input Quality (8%)

| Score | Evidence |
|-------|----------|
| 9-10 | Persistent labels (no placeholder-as-label); inline validation timed correctly (on blur/submit, not on keystroke for every field); autofocus on the obvious first field; error messages are field-specific and actionable |
| 7-8 | Good form design with one lapse (e.g. one field validates too aggressively) |
| 5-6 | Functional but has real friction — validation only on submit for a long form, or labels missing on 1-2 fields |
| 3-4 | Placeholder-as-label on multiple fields; generic error messages ("Invalid input"); no autofocus anywhere |
| 1-2 | Data loss risk (no draft preservation, validation wipes input); fields with no labels at all |

**Observable checks:** submit the form empty and see if errors are field-specific; type into a field and confirm validation doesn't fire before the user finishes; refresh mid-form and check for data loss.

### 3.6 Feedback & Error Handling (8%)

| Score | Evidence |
|-------|----------|
| 9-10 | Every async action has a visible pending/success/failure state; errors name the problem and the next action (see [../../app/elegance-playbook.md](../../references/app/elegance-playbook.md) §9); destructive actions are confirmed or undoable |
| 7-8 | Feedback present for most actions; one action fails silently or shows a generic error |
| 5-6 | Feedback inconsistent — some actions confirm, others don't; error copy is generic but present |
| 3-4 | Multiple silent failures; destructive actions have no confirmation or undo |
| 1-2 | No feedback mechanism; user cannot tell if an action succeeded, failed, or is pending |

### 3.7 Visual Hierarchy & Restraint (8%)

Apply the 3-second squint test: what does the eye land on first, second, third?

| Score | Evidence |
|-------|----------|
| 9-10 | Eye lands on primary content/data first, the one primary action second, chrome reads as texture; exactly one loud element per view |
| 7-8 | Hierarchy mostly correct; one competing element (e.g. two visually-equal buttons) |
| 5-6 | Hierarchy exists but several elements compete — multiple bold/colored elements at once |
| 3-4 | Chrome (nav, decorative header) is louder than the content it frames |
| 1-2 | No discernible hierarchy; everything has equal visual weight |

### 3.8 Consistency & Systematization (8%)

| Score | Evidence |
|-------|----------|
| 9-10 | Every spacing/color/type value traces to a token; components are reused, not re-implemented per screen; a style guide could be reverse-engineered from the screens alone |
| 7-8 | Mostly systematic; 1-2 one-off values or bespoke components exist where a shared one should |
| 5-6 | Noticeable drift — a handful of hard-coded colors/spacing values outside the token set |
| 3-4 | Multiple one-off components duplicating existing ones with slight variation |
| 1-2 | No evidence of a system; every screen looks independently designed |

**Observable checks:** sample 20 spacing values across the screen — they should resolve to ≤7 distinct tokens (per [../../app/elegance-playbook.md](../../references/app/elegance-playbook.md) §13); grep the codebase for hard-coded hex/px values outside the token file.

### 3.9 Accessibility — WCAG 2.2 AA (8%)

| Score | Evidence |
|-------|----------|
| 9-10 | Passes automated (axe/Lighthouse) and manual keyboard/screen-reader pass; full AA conformance; focus order matches visual order |
| 7-8 | AA conformance with 1-2 minor gaps (e.g. one icon-only button missing an `aria-label`) |
| 5-6 | Automated scan passes but manual keyboard/SR pass surfaces several issues (focus traps, unlabeled controls) |
| 3-4 | Multiple AA failures — contrast, missing labels, unreachable interactive elements |
| 1-2 | Unusable by keyboard or screen reader; critical flows are inaccessible |

**Observable checks:** run axe DevTools and Lighthouse; complete the top 3 tasks using only keyboard; check every focusable element has a visible focus ring.

> Full audit procedure: [./accessibility-audit.md](./accessibility-audit.md).

### 3.10 Performance & Perceived Speed (6%)

| Score | Evidence |
|-------|----------|
| 9-10 | Interactions feel instant (<100ms) or show immediate optimistic feedback; skeletons match final layout; no layout shift on load |
| 7-8 | Good perceived speed; one slow interaction lacks a loading indicator |
| 5-6 | Noticeable lag on common actions; loading states are generic spinners, not skeletons |
| 3-4 | Frequent multi-second waits with no feedback; visible layout shift as content loads |
| 1-2 | App feels broken/frozen during normal use |

> Budget reference: [./performance-budget.md](./performance-budget.md).

### 3.11 Responsive / Adaptive Behavior (3%)

| Score | Evidence |
|-------|----------|
| 9-10 | Fully usable from the narrowest supported width to ultrawide; layout adapts (not just reflows); touch targets meet minimum size on touch viewports |
| 7-8 | Usable across range with minor cramping at extremes |
| 5-6 | Usable at target width only; narrow/wide viewports have real friction (overlapping elements, wasted space) |
| 3-4 | Broken below or above a specific width — horizontal scroll on core content, or elements overlap |
| 1-2 | Single fixed-width design; unusable outside the exact viewport it was built for |

### 3.12 Content & Microcopy Quality (3%)

| Score | Evidence |
|-------|----------|
| 9-10 | Buttons name outcomes ("Create invoice" not "Submit"); errors are actionable; consistent object naming throughout; sentence case; no dev-speak leaking to users |
| 7-8 | Mostly good copy; one or two generic labels ("Submit", "OK") remain |
| 5-6 | Functional but generic throughout; inconsistent naming for the same object (e.g. "team" vs. "workspace") |
| 3-4 | Raw error strings/stack traces surfaced to users; blaming language ("You entered an invalid...") |
| 1-2 | Copy actively confuses or misleads; untranslated placeholder/lorem ipsum text shipped |

---

## 4. The 10-Minute Triage

A fast yes/no gate for a pre-review sanity check. Score = count of "yes" answers out of 10.

- [ ] 1. Can a new user find the single most common task within 10 seconds of landing on the screen?
- [ ] 2. Is exactly one action styled as primary (filled/high-contrast) per view?
- [ ] 3. Does every list/table/panel have a designed empty state (not a blank area)?
- [ ] 4. Does every async action show loading and error feedback (not silence)?
- [ ] 5. Can the top task be completed using only the keyboard?
- [ ] 6. Do numeric columns align right and stay stable (tabular figures) when updating?
- [ ] 7. Does body text pass 4.5:1 contrast, and do UI borders/icons pass 3:1?
- [ ] 8. Does the layout survive the longest realistic string (a long name, a long email) without breaking?
- [ ] 9. Does refreshing the page preserve filters, sort order, and active tab?
- [ ] 10. Would 20 sampled spacing values on this screen resolve to 7 or fewer distinct values?

**Interpretation:** 9-10 yes = proceed to full rubric or ship; 6-8 = fix flagged items before a full review; ≤5 = structural rework needed before a scoring pass is useful.

---

## 5. Score Interpretation Bands

| Band | Label | Action |
|------|-------|--------|
| < 5.0 | Rebuild | Structural problems (IA, task flow, missing states) outweigh surface fixes — replan before re-skinning |
| 5.0 - 6.9 | Remediate | Core structure is sound; specific, listed defects need fixing before release |
| 7.0 - 8.4 | Ship-worthy | Meets the bar for production; remaining items are refinement, not blockers |
| 8.5+ | Exemplary | Reference-quality; suitable as an internal pattern example for other teams |

A single criterion scoring ≤3 is a named blocker regardless of the overall band — do not round a critical accessibility or task-completion failure into an otherwise-good average.

---

## 6. Report Template

```markdown
## Application UI Evaluation

**Screen/Flow:** [Name]
**Evaluator:** [Name]
**Date:** [Date]
**Top 3 tasks scored against:** [Task 1] / [Task 2] / [Task 3]

### Scores

| Criterion | Weight | Score | Weighted | Evidence |
|-----------|--------|-------|----------|----------|
| Information architecture & navigation | 12% | _/10 | _ | |
| Task efficiency | 14% | _/10 | _ | |
| State completeness | 12% | _/10 | _ | [missing state count] |
| Data legibility & density | 10% | _/10 | _ | |
| Form & input quality | 8% | _/10 | _ | |
| Feedback & error handling | 8% | _/10 | _ | |
| Visual hierarchy & restraint | 8% | _/10 | _ | |
| Consistency & systematization | 8% | _/10 | _ | |
| Accessibility (WCAG 2.2 AA) | 8% | _/10 | _ | |
| Performance & perceived speed | 6% | _/10 | _ | |
| Responsive/adaptive behavior | 3% | _/10 | _ | |
| Content & microcopy quality | 3% | _/10 | _ | |
| **TOTAL** | 100% | | **_/10** | |

### Named Blockers (any criterion ≤3, regardless of overall score)
- [Criterion] — [what's missing] — [fix]

### Top 3 Fixes by Impact
1. [Fix] — Impact: High/Medium/Low
2. [Fix] — Impact: High/Medium/Low
3. [Fix] — Impact: High/Medium/Low

### Band
- [ ] < 5.0 Rebuild
- [ ] 5.0-6.9 Remediate
- [ ] 7.0-8.4 Ship-worthy
- [ ] 8.5+ Exemplary
```

---

## 7. Calibration Example

**Scenario:** a hypothetical internal admin panel for managing customer accounts — a list view, a detail/edit view, and a bulk-action toolbar. Built quickly, functional, never design-reviewed.

| Criterion | Score | Evidence |
|-----------|-------|----------|
| Information architecture & navigation | 6 | Accounts, Billing, and Settings are all top-level nav items but Billing per-account lives under Settings, not Accounts — users check both places |
| Task efficiency | 5 | Top task "update a customer's plan" takes 6 clicks (list → row → edit → dropdown → confirm modal → confirm again) where 3 would do; no keyboard path exists past the initial nav |
| State completeness | 4 | Empty state is a blank table with a header row and nothing else; loading state is a full-page spinner unrelated to final layout; no permission-denied state observed (edit button is simply invisible with no indication why) — 4 of 6 matrix cells missing/generic |
| Data legibility & density | 6 | Account IDs truncate with `...` and no way to see the full value or copy it; currency columns are left-aligned and not tabular, so amounts don't line up |
| Form & input quality | 5 | Edit form uses placeholder text as the only label on 3 of 8 fields; validation fires on every keystroke, producing a red border while the user is still typing |
| Feedback & error handling | 5 | Save shows a generic "Success" toast for routine saves (over-celebrates) but a failed save shows nothing — the button just stops spinning |
| Visual hierarchy & restraint | 6 | Squint test: eye lands on a blue sidebar first, not the account table; two buttons ("Save" and "Save & Close") are styled identically as primary |
| Consistency & systematization | 5 | Spacing sampled at 20 points resolves to 11 distinct values; the bulk-action toolbar uses a different button component than the rest of the app |
| Accessibility (WCAG 2.2 AA) | 4 | axe scan: 3 contrast failures on muted table text (`#999` on white); icon-only delete button has no `aria-label`; keyboard trap in the edit modal (Tab cycles out of the modal into the page behind it) |
| Performance & perceived speed | 6 | List loads in ~1.2s with a spinner; no skeleton; no layout shift once loaded |
| Responsive/adaptive behavior | 5 | Usable down to 1024px; below that the toolbar overlaps the table header |
| Content & microcopy quality | 5 | Buttons say "Submit" and "OK"; one error surfaces a raw string: "ERR_CONSTRAINT_VIOLATION" |

**Weighted total:** (6×.12)+(5×.14)+(4×.12)+(6×.10)+(5×.08)+(5×.08)+(6×.08)+(5×.08)+(4×.08)+(6×.06)+(5×.03)+(5×.03) = 0.72+0.70+0.48+0.60+0.40+0.40+0.48+0.40+0.32+0.36+0.15+0.15 = **5.16 → Remediate band.**

**Named blockers:** none at ≤3, but Accessibility (4) and State completeness (4) are close enough to flag as priority fixes — a keyboard trap and a raw error string are both user-facing failures independent of the average.

**Top 3 fixes by impact:** (1) fix the modal keyboard trap and add `aria-label`s — accessibility blocker; (2) collapse the 6-click plan-update flow to 3 (skip the double confirm) — task efficiency; (3) design the 4 missing states (empty, loading skeleton, permission-denied, error toast) — state completeness.

---

## 8. Calibration Notes

- **State completeness is a count, not an impression.** Always build the explicit matrix (component × state) before scoring — "it felt mostly done" and "3 of 18 cells are missing" produce very different, and very different-quality, scores.
- **Task efficiency requires naming the top 3 tasks up front**, before looking at the screen. Scoring against tasks chosen after seeing the UI biases toward whatever the UI already does well.
- **A high visual score does not offset a low task-efficiency or accessibility score.** These are different failure modes; averaging conceals a real blocker. Always report named blockers separately from the weighted total.
- **Recalibrate against the 10-minute triage periodically.** If a screen consistently scores well on the full rubric but fails several triage questions, the rubric evidence is being over-credited — tighten the evidence bar.
- **Compare with `rubrics.md`'s Visual Design and UX Design rubrics on the same screen when in doubt** — a large gap between the two (e.g. Visual Design 8, this rubric's Task Efficiency 4) is itself a useful signal that polish is outrunning function.

---

## References

- [../../app/elegance-playbook.md](../../references/app/elegance-playbook.md) — §13 Diagnostic Pass; applied corrections for generic UI
- [../../app/states.md](../../references/app/states.md) — Full state matrix and skeleton/spinner decision rules
- [../../app/data-display.md](../../references/app/data-display.md) — Table/data-density implementation patterns
- [../../app/forms.md](../../references/app/forms.md) — Form layout, validation timing, save models
- [../../app/resources.md](../../references/app/resources.md) — External pattern libraries, design systems, tooling
- [./rubrics.md](./rubrics.md) — Visual/landing/component scoring rubrics (complementary)
- [./accessibility-audit.md](./accessibility-audit.md) — Accessibility audit procedure
- [./performance-budget.md](./performance-budget.md) — Performance budget and measurement
- [./heuristics.md](./heuristics.md) — Usability heuristic evaluation

---
*Version: 0.1.0*
