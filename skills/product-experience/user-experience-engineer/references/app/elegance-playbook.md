# The Elegance Playbook

> Why machine-generated application UI reads as generic, and the specific, mechanical corrections that make it read as designed. Do's, don'ts, and a diagnostic pass.

## Table of Contents

- [1. What "Elegant" Actually Means](#1-what-elegant-actually-means)
- [2. The Twenty Tells](#2-the-twenty-tells)
- [3. Spacing: The Single Highest-Leverage Fix](#3-spacing-the-single-highest-leverage-fix)
- [4. Color: Restraint With One Loud Moment](#4-color-restraint-with-one-loud-moment)
- [5. Typography in Product UI](#5-typography-in-product-ui)
- [6. Depth, Borders, and Surfaces](#6-depth-borders-and-surfaces)
- [7. Hierarchy: Making the Eye Land Correctly](#7-hierarchy-making-the-eye-land-correctly)
- [8. Density and the Content-to-Chrome Ratio](#8-density-and-the-content-to-chrome-ratio)
- [9. Microcopy Is Interface](#9-microcopy-is-interface)
- [10. Motion That Earns Its Place](#10-motion-that-earns-its-place)
- [11. Icons and Imagery](#11-icons-and-imagery)
- [12. The Details That Signal Craft](#12-the-details-that-signal-craft)
- [13. The Diagnostic Pass](#13-the-diagnostic-pass)
- [14. Do / Don't Quick Reference](#14-do--dont-quick-reference)
- [References](#references)

---

## 1. What "Elegant" Actually Means

Elegance in application UI is not decoration. It is the visible result of four measurable properties:

| Property | Definition | Observable test |
|----------|------------|-----------------|
| **Reduction** | Nothing on screen that does not serve the task | Delete any element; if no user notices, it should not have been there |
| **Regularity** | Every measurement comes from a small closed set | Sample 20 gaps in the UI; they should resolve to ≤7 distinct values |
| **Ranking** | Exactly one thing is loudest, and it is the right thing | 3-second squint test: what do you see first? |
| **Resolution** | Every state, edge, and overflow is handled deliberately | Fill every field with 200 characters; nothing breaks |

Elegant UI is *boring at the component level and confident at the composition level*. Generic UI is the inverse: fussy components arranged without conviction.

> The theory behind these properties — Gestalt grouping, attentional hierarchy, systemic coherence — lives in [../visual-design-principles.md](../visual-design-principles.md). This file is the applied, corrective version.

### 1.1 The core failure mode

An LLM generating UI defaults to the *statistical center* of its training data: Tailwind defaults, `shadow-md`, `rounded-lg`, `gap-4` everywhere, `text-gray-600`, a purple-to-blue gradient, three equal cards in a row, and a card wrapper around content that needed no wrapper. Each choice is individually defensible. Together they produce a page that looks like every bootcamp portfolio project — because it *is* the average of them.

The corrections in this document are mostly about **replacing defaults with decisions**.

---

## 2. The Twenty Tells

The fastest way to raise quality is to recognize and eliminate these. Each is a specific, checkable defect.

| # | Tell | Why it reads as cheap | Correction |
|---|------|----------------------|------------|
| 1 | Uniform `gap-4` / `p-4` everywhere | No grouping information; everything looks equally related | Use a 4-step spacing rhythm that encodes relationship (see §3) |
| 2 | Card-wrapping everything | Borders around content that has no sibling to be separated from | Cards only where there are ≥2 peers or a real surface boundary |
| 3 | `shadow-md` on static elements | Shadow implies elevation; static content is not elevated | Shadows only on things that float (menus, modals, dragged items) |
| 4 | Three equal cards in a row | The "features grid" reflex applied to a product screen | Size by importance; asymmetry is information |
| 5 | Purple→blue gradient hero | The 2021 SaaS template signature | One flat brand color; gradients only if the brand demands it |
| 6 | Every heading `font-bold` | Nothing is emphasized when everything is | One weight step per hierarchy level; use size and color too |
| 7 | Body text at `text-gray-500` on white | Fails contrast, reads washed out | Body ≥ 4.5:1; reserve muted for genuinely secondary text |
| 8 | Emoji as UI icons | Inconsistent metrics, wrong culture, no states | One icon set, consistent stroke width and size |
| 9 | `rounded-lg` on everything including the page shell | Radius without a system | Radius scale tied to element size: small controls small radius |
| 10 | Full-width text lines on wide screens | 160-character measure is unreadable | Cap prose at 60-75ch; data tables may go full width |
| 11 | Centered layouts for application content | Center-alignment is a marketing gesture | Left-align app content; center only empty states and auth |
| 12 | Buttons all the same visual weight | User cannot find the primary action | Exactly one primary per view; rest secondary/ghost |
| 13 | Placeholder text used as the label | Disappears on focus, fails a11y | Persistent label above the field, always |
| 14 | Loading spinner centered on a blank page | No sense of what is coming | Skeleton matching the final layout (see [./states.md](./states.md)) |
| 15 | `Lorem ipsum` or "John Doe" survived to review | Untested against real content shapes | Design with real, ugly, long, and empty data |
| 16 | Alert-colored badges for non-alerts | Semantic color used decoratively | Red = error, amber = warning, green = success. Nothing else |
| 17 | Hover-only affordances | Invisible to touch and keyboard | Persistent or keyboard-reachable alternative |
| 18 | Table columns that all shrink together | Data becomes unreadable at every width | Column min-widths and a priority order for hiding |
| 19 | Sub-1s animations on high-frequency actions | Slows the daily driver down | 120-180ms for anything used more than once a minute |
| 20 | Icon-only buttons with no tooltip or label | Unlearnable, inaccessible | `aria-label` + tooltip, or label the button |

**Do:** run this table as a literal checklist against any generated screen before showing it.
**Don't:** treat it as style opinion — every row is a functional defect with a user cost.

---

## 3. Spacing: The Single Highest-Leverage Fix

If you change one thing, change spacing. Amateur UI is identifiable by uniform spacing; professional UI is identifiable by *deliberately unequal* spacing.

### 3.1 The proximity law

Related things are closer than unrelated things. Space encodes structure, and it is the only structural signal that costs nothing.

```
BAD  (everything 16px — no grouping)      GOOD (space encodes hierarchy)
┌──────────────────────────┐              ┌──────────────────────────┐
│ Section title            │              │ Section title            │
│                          │ 16           │                          │ 8
│ Field label              │              │ Field label              │
│                          │ 16           │                          │ 6
│ [ input                ] │              │ [ input                ] │
│                          │ 16           │                          │ 4
│ Help text                │              │ Help text                │
│                          │ 16           │                          │
│ Field label              │              │                          │ 24
│                          │ 16           │ Field label              │
│ [ input                ] │              │ ...                      │
└──────────────────────────┘              └──────────────────────────┘
```

Left version: the help text appears to belong to the next field as much as the previous one. Right version: reading order is unambiguous without a single border.

### 3.2 The four-tier rhythm

Pick four spacing values and assign each a meaning. Do not free-style.

| Tier | Token | Typical value | Means |
|------|-------|---------------|-------|
| Intra-element | `--space-1` | 4px | Parts of one thing (icon↔label, label↔input) |
| Intra-group | `--space-2` | 8-12px | Sibling items in a group (list rows, form fields) |
| Inter-group | `--space-4` | 24px | Between groups within a section |
| Inter-section | `--space-6` | 48px | Between major sections |

```css
:root {
  --space-0: 0;
  --space-1: 0.25rem; /* 4  */
  --space-2: 0.5rem;  /* 8  */
  --space-3: 0.75rem; /* 12 */
  --space-4: 1rem;    /* 16 */
  --space-5: 1.5rem;  /* 24 */
  --space-6: 2rem;    /* 32 */
  --space-8: 3rem;    /* 48 */
  --space-10: 4rem;   /* 64 */
}
```

**Rule of thumb:** the gap between groups should be at least **2×** the gap within a group. If inner is 8px, outer is ≥16px — and 24px reads better than 16px.

### 3.3 Vertical rhythm beats horizontal symmetry

Product screens are scanned vertically. Spend your attention on the vertical stack; horizontal centering and symmetric padding are far less important than a correct vertical rhythm.

**Do:** set `padding` asymmetrically when content demands it (a card with a dense header and airy body is correct).
**Don't:** apply `p-6` to a container and call the spacing done.

### 3.4 Optical vs. mathematical alignment

Equal numbers are not equal perception. Text has internal leading; icons have internal padding; circles read smaller than squares at the same box size.

- A button with 12px top padding and 12px bottom padding usually looks bottom-heavy because the cap-height sits above the vertical center. Reduce bottom by 1-2px, or use `line-height` control.
- Right-aligned icon buttons in a header need ~2-4px less trailing space than text would, because the glyph has built-in padding.
- Trim leading with `leading-trim` / `text-box-trim` where supported, otherwise compensate manually on large display type.

---

## 4. Color: Restraint With One Loud Moment

### 4.1 The ratio

A product screen should be roughly:

| Share | Role | Typical |
|-------|------|---------|
| ~90% | Neutrals | Background, surfaces, borders, text |
| ~7% | Muted / secondary | Subdued states, informational fills |
| ~3% | Accent | The primary action, active nav item, focus ring |

If your accent color appears more than a handful of times on a screen, it has stopped meaning "act here."

### 4.2 Build the neutral ramp first

Most "generic" screens are generic because the neutrals are pure gray. Real design systems tint their neutrals toward the brand hue by 2-8% saturation, which makes the whole surface feel intentional.

```css
/* Generic: pure gray, no relationship to brand */
--gray-100: #f5f5f5;
--gray-500: #737373;

/* Designed: neutrals carry a trace of the brand hue (here, cool/blue) */
--neutral-50:  oklch(98.5% 0.003 250);
--neutral-100: oklch(96.5% 0.005 250);
--neutral-200: oklch(92.5% 0.008 250);
--neutral-300: oklch(87%   0.011 250);
--neutral-500: oklch(62%   0.016 250);
--neutral-700: oklch(43%   0.018 250);
--neutral-900: oklch(24%   0.016 250);
```

A 9-11 step ramp is enough. Fewer than 7 and you will start inventing one-off values.

### 4.3 Semantic color is not decoration

| Color | Reserved for | Never for |
|-------|--------------|-----------|
| Red | Errors, destructive actions, critical alerts | "Important" content, branding accents, a busy badge |
| Amber | Warnings, degraded states, pending review | Anything routine |
| Green | Success, healthy, completed | Primary buttons (unless green *is* the brand), "new" |
| Blue/accent | The primary action, selection, focus, links | Every heading and icon on the page |

**Do:** encode *good/bad*, not *up/down* — a rising error rate is not green.
**Don't:** use color as the only encoding of anything. Pair with icon, text, or position.

### 4.4 Dark mode is not an inversion

- Don't invert; re-derive. Dark surfaces need *elevation by lightness*, not by shadow (shadows are nearly invisible on dark).
- Pure black (`#000`) backgrounds with pure white text cause halation; use `oklch(16-20%)` surfaces and `oklch(92-95%)` text.
- Saturated brand colors vibrate on dark; desaturate accents 10-20% and lighten them for dark mode.
- Every color token needs a dark counterpart defined at the *semantic* layer, not patched per component.

> Token structure and cascade: [../design-tokens.md](../design-tokens.md).

---

## 5. Typography in Product UI

Marketing typography wants drama. Product typography wants to disappear.

### 5.1 A product type scale is short

| Role | Size | Weight | Line height | Notes |
|------|------|--------|-------------|-------|
| Page title | 20-24px | 600 | 1.25 | One per screen |
| Section title | 16px | 600 | 1.35 | |
| Body / default | 14px (13-15) | 400 | 1.5 | The workhorse |
| Secondary / meta | 12-13px | 400 | 1.45 | Muted color |
| Label / overline | 12px | 500-600 | 1.3 | Uppercase optional, +0.04em tracking if so. 12px is the floor |
| Data / numeric | 13-14px | 400-500 | 1.4 | `font-variant-numeric: tabular-nums` |

Five to seven steps total. A 48px hero heading has no place inside an app shell.

**Do:** use 14px as the app default. 16px is a marketing-site default and wastes density in product UI.
**Don't:** go below 12px for anything a user must read, and never below 16px for mobile inputs (iOS zooms).

### 5.2 Weight and color carry hierarchy, size carries structure

Three levels of emphasis without changing size:

```css
.text-primary   { color: var(--neutral-900); font-weight: 500; }
.text-secondary { color: var(--neutral-600); font-weight: 400; }
.text-tertiary  { color: var(--neutral-500); font-weight: 400; font-size: 0.8125rem; }
```

Most product hierarchy problems are solved with two colors and one weight step, not with a bigger font.

### 5.3 Numbers

```css
.tabular { font-variant-numeric: tabular-nums; }
td.numeric { text-align: right; font-variant-numeric: tabular-nums; }
```

Right-align numerics so magnitudes line up. Use tabular figures anywhere a number updates in place, or columns will jitter.

### 5.4 Measure and truncation

- Prose: 60-75 characters (`max-width: 65ch`).
- Table cells: set `max-width` + `text-overflow: ellipsis` and provide the full value on hover/focus via `title` or a tooltip.
- Never truncate a value the user must compare (IDs, amounts) — wrap or widen the column instead.

> Typographic fundamentals, pairing, and font choice: [../typography.md](../typography.md) and [../fonts/index.md](../../assets/fonts/index.md).

---

## 6. Depth, Borders, and Surfaces

### 6.1 Pick one separation strategy per surface

You have three tools to separate regions. Using all three at once is the most common cause of visual noise.

| Strategy | Mechanism | Reads as |
|----------|-----------|----------|
| **Space** | Gap only | Calm, modern, requires disciplined rhythm |
| **Line** | 1px border / divider | Precise, dense, good for data |
| **Fill** | Background tint change | Grouped, good for nested regions |

**Do:** choose one dominant strategy and use the others sparingly.
**Don't:** put a border *and* a shadow *and* a background tint on the same card.

### 6.2 Shadows describe elevation, not importance

| Elevation | Used by | Shadow |
|-----------|---------|--------|
| 0 | Page content, static cards | none (use border) |
| 1 | Sticky headers, raised rows | `0 1px 2px rgb(0 0 0 / 0.05)` |
| 2 | Dropdowns, popovers, tooltips | `0 4px 12px rgb(0 0 0 / 0.08), 0 1px 2px rgb(0 0 0 / 0.06)` |
| 3 | Modals, drawers, dragged items | `0 16px 48px rgb(0 0 0 / 0.16), 0 2px 6px rgb(0 0 0 / 0.08)` |

Real shadows are *large, soft, and low-opacity*, layered with one tight contact shadow. A single `0 4px 6px rgb(0 0 0 / 0.3)` looks like a sticker.

### 6.3 Borders

- Border color should be a low-contrast neutral: roughly `neutral-200` on light, `white / 8-10%` on dark.
- 1px at all densities. `border-2` on a card is a mistake unless it is a selection state.
- Selection/focus borders may thicken — but prefer an outline or ring so layout does not shift.

### 6.4 Radius scale

Radius should scale with the element, not be constant.

| Element | Radius |
|---------|--------|
| Badge, checkbox, tag | 4px |
| Button, input, menu item | 6px |
| Card, panel, popover | 8-10px |
| Modal, drawer | 12px |
| Avatar, pill | full |

Nested radius rule: inner radius = outer radius − padding. A 12px card with 8px padding wants ~4px on inner elements, otherwise corners look misaligned.

---

## 7. Hierarchy: Making the Eye Land Correctly

### 7.1 The squint test

Blur the screen (or squint). You should see, in order: (1) the page title or the primary data, (2) the primary action, (3) everything else as texture. If the sidebar or a decorative illustration is the loudest object, the hierarchy is inverted.

### 7.2 One primary action per view

```
┌─────────────────────────────────────────────────┐
│ Invoices                        [ ⋯ ] [+ New ]  │  ← one filled button
├─────────────────────────────────────────────────┤
│ [Search…]  [Status ▾] [Date ▾]   Export  Import │  ← ghost/secondary
└─────────────────────────────────────────────────┘
```

Secondary actions are outlined or ghost; tertiary actions are text-only or live in an overflow menu. If a view seems to need two primary buttons, one of them belongs in the overflow, or the view is doing two jobs.

### 7.3 Chrome must lose to content

Navigation, headers, and toolbars are supporting cast. Practical rules:

- App chrome should consume **< 25%** of viewport area at 1440×900.
- Nav item text: same size as body, *lower* contrast than content, with the active item as the only high-contrast one.
- No shadows, gradients, or brand color washes on the sidebar. A 1px divider is enough.
- The logo is 24-32px, once, top-left. It is not the loudest thing on the page.

### 7.4 Alignment creates order for free

Every element should align to something else. Sample five vertical edges on a screen; they should resolve to two or three x-positions. Ragged left edges are the fastest way to look unfinished.

---

## 8. Density and the Content-to-Chrome Ratio

Application UI is judged by how much *useful* content is on screen and how quickly it can be acted on. Marketing instincts (huge padding, giant type, generous whitespace) actively harm a tool people use eight hours a day.

| Context | Row height | Body size | Section padding |
|---------|-----------|-----------|-----------------|
| Consumer app, occasional use | 48-56px | 15-16px | 24-32px |
| Standard SaaS | 40-44px | 14px | 16-24px |
| Data-dense / operator console | 28-32px | 13px | 8-16px |

Offer density as a user preference driven by tokens rather than picking one and hoping:

```css
[data-density="compact"]     { --row-h: 32px; --cell-px: 8px;  --font-body: 13px; }
[data-density="comfortable"] { --row-h: 40px; --cell-px: 12px; --font-body: 14px; }
[data-density="spacious"]    { --row-h: 48px; --cell-px: 16px; --font-body: 14px; }
```

**Do:** measure "rows visible without scrolling" as a design metric for list-heavy screens.
**Don't:** confuse density with clutter. Dense-and-ordered beats sparse-and-arbitrary.

> Implementation details for dense tables: [./data-display.md](./data-display.md).

---

## 9. Microcopy Is Interface

Bad words make good layouts feel amateur, and no amount of visual polish compensates.

| Instead of | Write | Why |
|-----------|-------|-----|
| "Submit" | "Create invoice" | Buttons name their outcome |
| "Error: null value in column" | "Add a customer before saving this invoice." | Say what to do next |
| "Are you sure?" | "Delete 12 invoices? This can't be undone." | Name the object and the consequence |
| "No data" | "No invoices yet. Create your first one to get started." | Empty states teach |
| "Something went wrong" | "Couldn't load invoices. Retry — or contact support with code E-4021." | Give a path forward |
| "Loading..." | Skeleton of the actual content | Show the shape of what's coming |
| "Successfully saved!" | (silent, with a subtle "Saved" indicator) | Don't celebrate routine actions |

Rules:
- **Sentence case** for everything except proper nouns. Title Case In UI Reads As Shouting.
- **No exclamation points** in product UI. One, maybe, at true first-run activation.
- **Second person, active voice, present tense**: "You don't have access to this project," not "Access has been denied."
- **Never blame the user**: "That email is already registered" not "You entered an invalid email."
- **Numbers, not adjectives**: "Updated 3 minutes ago," not "Recently updated."
- **Consistent object names**: if the API calls it a *workspace*, the UI never calls it a *team*.

---

## 10. Motion That Earns Its Place

Motion in an app has three legitimate jobs: show causality (this came from there), maintain continuity (this is the same object), and mask latency. Everything else costs time.

| Interaction | Duration | Easing |
|-------------|----------|--------|
| Hover / color change | 80-120ms | `ease-out` |
| Dropdown, tooltip, popover | 120-160ms in, 80-100ms out | `cubic-bezier(0.16, 1, 0.3, 1)` |
| Modal, drawer | 200-260ms in, 150-180ms out | `cubic-bezier(0.32, 0.72, 0, 1)` |
| Page/view transition | 200-300ms | `ease-in-out` |
| Toast enter | 150-200ms | `ease-out` |

Rules:
- **Exit faster than enter.** Users have already decided to leave.
- **Never animate a frequently-repeated action for longer than 150ms.** A 400ms row-expand is charming once and infuriating on the hundredth use.
- **Animate transform and opacity only.** Animating `height`, `top`, or `width` causes layout thrash and jank.
- **Respect `prefers-reduced-motion`** — reduce to opacity-only, do not merely shorten.

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

> Full motion pattern catalog: [../patterns/interaction.md](../patterns/interaction.md).

---

## 11. Icons and Imagery

- **One icon family, one stroke width.** Mixing Lucide with Font Awesome with emoji is the single most obvious tell.
- **Sizes: 16px in dense UI, 20px standard, 24px for nav.** Match icon optical size to adjacent text cap-height, not to the text box.
- **Icons alone are ambiguous** except for a short universal set (search, close, settings, add, trash, chevrons). Everything else gets a label or a tooltip plus `aria-label`.
- **Don't decorate.** An icon next to every heading is noise. Icons belong on actions and on status.
- **Illustrations only in empty states and onboarding**, and only if the brand supports them. A generic undraw.co illustration is worse than clean type.
- **Avatars:** always have an initials fallback with a deterministic color derived from the id; never a broken image or a gray silhouette.

---

## 12. The Details That Signal Craft

These are cheap and disproportionately effective.

- **Focus rings that look designed**: `outline: 2px solid var(--accent); outline-offset: 2px;` — visible, consistent, never removed.
- **Selection color** set to a brand tint: `::selection { background: var(--accent-100); }`.
- **Scrollbars** styled consistently on overflow containers (`scrollbar-width: thin` / `scrollbar-color`), never hidden entirely.
- **`cursor`** correct everywhere: `pointer` on interactive, `not-allowed` on disabled, `text` on editable, `col-resize` on resizers.
- **Disabled state** = 40-50% opacity *plus* removed hover *plus* a tooltip explaining why. A dead button with no explanation is a support ticket.
- **Loading buttons** keep their width (reserve space for the spinner) so the layout does not jump.
- **Empty and one-item states** for every list, not just the populated case.
- **Long content**: test every string at 3× length; test names like `Ürünlerimiz Müdürlüğü` and `李明`.
- **Zero, one, and many**: "1 item" not "1 items"; "No items" not "0 items."
- **Relative time with absolute on hover**: "3 min ago" with `title="2026-09-05 14:32 UTC"`.
- **Copy-to-clipboard** on any ID, key, or code the user might need elsewhere, with a confirmation.
- **Preserve state on refresh**: filters, sort, tab, panel width, sidebar collapse, density. All in URL or localStorage.
- **`autofocus` the obvious field** when a dialog or form opens — but never on page load in a scrolled view.
- **Sensible `tab` order** matching visual order; nothing focusable that isn't visible.
- **Optimistic rendering with rollback** on high-frequency mutations (toggle, star, reorder).
- **Favicon, page `<title>` per route, and OG tags** — cheap, and their absence is noticed.

---

## 13. The Diagnostic Pass

Run this on any generated or existing app screen. It takes ten minutes and catches most of the gap between "works" and "looks designed."

**Pass 1 — Squint (30s)**
- [ ] The first thing seen is the content, not the chrome
- [ ] Exactly one element reads as the primary action
- [ ] The active navigation item is unmistakable

**Pass 2 — Grid (2 min)**
- [ ] Sample 20 spacing values → they resolve to ≤7 tokens
- [ ] Sample 5 vertical edges → they resolve to ≤3 x-positions
- [ ] Gaps between groups are ≥2× gaps within groups

**Pass 3 — Color (2 min)**
- [ ] Accent color appears ≤5 times on the screen
- [ ] Red/amber/green appear only with semantic meaning
- [ ] Body text passes 4.5:1; UI borders and icons pass 3:1
- [ ] Neutrals are tinted, not pure gray
- [ ] Screen still parses in grayscale

**Pass 4 — Type (1 min)**
- [ ] ≤7 distinct size/weight combinations on screen
- [ ] Prose ≤75ch; numerics right-aligned and tabular
- [ ] Nothing bold that isn't actually the most important thing

**Pass 5 — Content stress (3 min)**
- [ ] Empty state designed
- [ ] Loading state is a matching skeleton, not a spinner
- [ ] Error state names the problem and offers an action
- [ ] Longest realistic string doesn't break layout
- [ ] 1000-row and 0-row versions both work

**Pass 6 — Interaction (2 min)**
- [ ] Full task completable by keyboard only
- [ ] Every focusable element has a visible focus ring
- [ ] No hover-only affordance without an alternative
- [ ] Destructive actions are undoable or confirmed
- [ ] Refresh preserves filters, sort, and tab

Score: fewer than 3 failures = ship-worthy; 3-8 = remediate; more = redesign the structure, not the skin.

> Weighted scoring version of this pass: [../eval/rubrics/app-ui-rubric.md](../../eval/rubrics/app-ui-rubric.md).

---

## 14. Do / Don't Quick Reference

**Structure**

**Do:** left-align app content; cap prose measure; give the shell <25% of the viewport; one primary action per view; deep-link every view state into the URL.
**Don't:** center product content; wrap everything in cards; build three-equal-column feature grids inside an app; hide the primary destination behind a hamburger on desktop.

**Space**

**Do:** use a 4-tier rhythm where space encodes grouping; make inter-group gaps ≥2× intra-group; align every edge to something.
**Don't:** apply one uniform gap; pad symmetrically without looking; use borders to compensate for spacing you didn't design.

**Color**

**Do:** 90/7/3 neutral/muted/accent; tint the neutral ramp; reserve semantic colors; re-derive dark mode.
**Don't:** gradient by default; color decoratively; rely on color alone; invert for dark mode.

**Type**

**Do:** 14px default, 5-7 steps, weight+color for emphasis, tabular numerics.
**Don't:** marketing-scale headings inside the app; everything bold; gray-500 body text; sub-12px anything.

**States & content**

**Do:** design empty, loading, error, and permission states first; write microcopy that names the object and the next action; test with ugly real data.
**Don't:** ship a spinner as the loading design; say "Something went wrong"; celebrate routine saves; leave placeholder data in.

**Motion & detail**

**Do:** 120-180ms for frequent actions, transform/opacity only, exit faster than enter, honor reduced-motion; style focus rings, scrollbars, selection, cursors, and disabled states deliberately.
**Don't:** animate layout properties; animate high-frequency interactions slowly; remove outlines; ship an unexplained disabled control.

---

## References

- [./app-shell.md](./app-shell.md) — Shell archetypes, navigation IA, density modes
- [./data-display.md](./data-display.md) — Tables, filters, search, density, virtualization
- [./states.md](./states.md) — The full state matrix and skeleton/spinner decision rules
- [./forms.md](./forms.md) — Form layout, validation timing, save models
- [./overlays.md](./overlays.md) — Modal vs drawer vs popover, toasts, layering tokens
- [./exemplars.md](./exemplars.md) — Applications worth studying and what to steal from each
- [./resources.md](./resources.md) — Books, design systems, pattern libraries, tooling
- [../visual-design-principles.md](../visual-design-principles.md) — The perceptual theory underneath these rules
- [../design-tokens.md](../design-tokens.md) — Token layering and naming
- [../typography.md](../typography.md) — Type fundamentals and pairing
- [../patterns/interaction.md](../patterns/interaction.md) — Motion pattern catalog
- [../patterns/accessibility.md](../patterns/accessibility.md) — WCAG patterns
- [../eval/rubrics/app-ui-rubric.md](../../eval/rubrics/app-ui-rubric.md) — Weighted application UI scoring

---
*Version: 0.1.0*
