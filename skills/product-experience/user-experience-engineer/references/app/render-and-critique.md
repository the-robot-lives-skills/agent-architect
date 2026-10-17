# Render and Critique

> The feedback loop. Every rule in this series is a claim about what something looks like — this file is how you actually look at it, mechanically and visually, and iterate.

## Table of Contents

- [1. Why This File Exists](#1-why-this-file-exists)
- [2. The Loop](#2-the-loop)
- [3. Step 1 — Render](#3-step-1--render)
- [4. Step 2 — Lint (Mechanical)](#4-step-2--lint-mechanical)
- [5. Step 3 — Look (Visual)](#5-step-3--look-visual)
- [6. Step 4 — Stress](#6-step-4--stress)
- [7. Step 5 — Drive](#7-step-5--drive)
- [8. Reading a Screenshot Well](#8-reading-a-screenshot-well)
- [9. The Iteration Budget](#9-the-iteration-budget)
- [10. What Stays Human](#10-what-stays-human)
- [References](#references)

---

## 1. Why This File Exists

An agent generating UI evaluates its own work by re-reading its source code. That catches logic errors and catches nothing about appearance. Optical alignment, whether the eye lands in the right place, whether a focus ring is visible against both adjacent surfaces, whether density feels right at 1440px — none of it is legible in a diff.

**The rule: a design is not reviewed until it has been rendered and looked at.** Source review is a prerequisite, not a substitute.

Two instruments make this practical:

| Instrument | Catches | Blind to |
|-----------|---------|----------|
| `../../scripts/design-lint.js` | Spacing/type/radius/shadow irregularity, contrast, chrome ratio, motion durations, target sizes, missing accessible names, focus-outline removal, hover-only reveals, horizontal overflow | Hierarchy, grouping sense, empty-state quality, microcopy, whether it looks good |
| A screenshot + the visual pass | Everything above the mechanical line | Anything below the fold, anything requiring interaction |

Run both. They fail on different things.

---

## 2. The Loop

```mermaid
flowchart TD
    A[Generate or edit UI] --> B[Render: serve + screenshot]
    B --> C[Lint: design-lint.js]
    C --> D{Mechanical failures?}
    D -->|yes| E[Fix — usually spacing, contrast, or scale] --> B
    D -->|no| F[Look: visual pass on the screenshot]
    F --> G{Hierarchy / grouping / craft issues?}
    G -->|yes| E
    G -->|no| H[Stress: hostile data, zoom, themes, widths]
    H --> I{Breaks?}
    I -->|yes| E
    I -->|no| J[Drive: keyboard-only task run]
    J --> K[Score with eval/rubrics/app-ui-rubric.md]
    K -->|< 7.0| E
    K -->|>= 7.0| L[Done]
```

**Do:** run the lint before looking. It removes the noise so the visual pass can spend attention on judgment rather than on counting.
**Don't:** iterate more than three times on the same screen without changing something structural — see [§9](#9-the-iteration-budget).

---

## 3. Step 1 — Render

The design must exist as a page a browser can load. In order of preference:

| Situation | How |
|-----------|-----|
| Working in a real project | Run the dev server (`npm run dev`, `mix phx.server`, …) and use the real route |
| Design not yet wired to an app | Write a standalone HTML file importing `../../assets/app-starter/tokens.css` and open it via a local static server |
| Component in isolation | A minimal harness page rendering the component with hostile fixtures |

Serve over `http://localhost`, not `file://` — `file://` breaks stylesheet access (`document.styleSheets` throws cross-origin), which disables two of the linter's checks silently.

### 3.1 Capturing the page

Chrome MCP, when a browser session is available:

```
mcp__claude-in-chrome__tabs_create_mcp        → new tab
mcp__claude-in-chrome__navigate               → the local URL
mcp__claude-in-chrome__resize_window          → 1440×900
mcp__claude-in-chrome__computer (screenshot)  → look at it
```

Headless, when there is no browser session:

```bash
node scripts/design-lint-cli.mjs http://localhost:3000/deployments \
  --viewports 1440x900,768x1024,375x812 \
  --themes light,dark \
  --shot .design-out/
```

That produces both the lint report and the screenshots in one pass.

### 3.2 The capture matrix

Minimum for an application screen:

| Viewport | Theme | Why |
|----------|-------|-----|
| 1440×900 | light | The primary desktop case; density and chrome ratio are judged here |
| 1440×900 | dark | Dark mode is re-derived, not inverted — it fails independently |
| 768×1024 | light | The shell collapse boundary |
| 375×812 | light | Table→card fallback, touch targets |

Add 2560×1440 if the product is used on large monitors — unbounded-width layouts fail there and nowhere else.

---

## 4. Step 2 — Lint (Mechanical)

`../../scripts/design-lint.js` runs entirely in the page and returns a JSON report. Three ways to invoke it, all equivalent:

**DevTools console** — paste the file contents; the report is the returned value and is also left at `window.__designLintReport`.

**Chrome MCP** — pass the file contents to `mcp__claude-in-chrome__javascript_tool`. This is the usual path when a browser session already exists.

**CLI** — `node scripts/design-lint-cli.mjs <url>` (needs playwright; the script prints install instructions and the dependency-free alternatives if it is missing). Exit code equals the number of failing checks, so it works as a CI gate.

### 4.1 What it checks

| Rule | Threshold | Playbook |
|------|-----------|----------|
| `spacing-regularity` | ≤7 distinct spacing values | §3 |
| `type-scale` | ≤7 distinct size/weight combinations | §5 |
| `accent-restraint` | accent used ≤5× | §4.1 |
| `radius-scale` | ≤5 distinct radii | §6.4 |
| `elevation-scale` | ≤4 distinct shadows | §6.2 |
| `contrast` | 4.5:1 body, 3:1 large text, against the *composited* background | §4, WCAG 1.4.3 |
| `chrome-ratio` | chrome ≤25% of viewport | §7.3 |
| `motion-duration` | interactive elements ≤180ms | §10 |
| `min-font-size` | no text below 12px | §5.1 |
| `ios-zoom` | inputs ≥16px (only checked at ≤820px viewports) | §5.1 |
| `target-size` | interactive targets ≥24px (inline links exempt) | WCAG 2.5.8 |
| `accessible-name` | every control has one | WCAG 4.1.2 |
| `focus-visible` | no `outline: none` unless a `:focus-visible` ring exists | WCAG 2.4.7 |
| `hover-only-affordance` | no `:hover` reveal without `:focus` | §2, tell 17 |
| `horizontal-overflow` | body does not scroll sideways | §7.4 |

### 4.2 Reading the report

The report's `verdict` maps to the same bands as the diagnostic pass: 0 failures `clean`, ≤2 `ship-worthy`, ≤6 `remediate`, more `redesign the structure, not the skin`.

Fix in this order, because the fixes cascade:

1. **`spacing-regularity`** — almost always the root cause; fixing it usually fixes perceived hierarchy too
2. **`contrast`** and **`accessible-name`** — correctness, not taste
3. **`type-scale`**, **`radius-scale`**, **`elevation-scale`** — collapse to the token set
4. **`accent-restraint`** and **`chrome-ratio`** — hierarchy
5. Everything else

### 4.3 Known limits

- Cross-origin stylesheets are unreadable, so `focus-visible` and `hover-only-affordance` skip them silently. Serve your CSS same-origin during review.
- `accent-restraint` auto-detects the accent as the most-used saturated color when you don't pass one. Pass `--accent` (or `window.__designLintOptions = { accent: '#…' }`) for a real answer.
- Contrast is computed against the composited ancestor background. Text over an image or gradient will report against the underlying color, which may be optimistic — check those by eye.
- It samples the first 4,000 elements. Virtualized lists report only what is mounted, which is correct for what is on screen.
- `ios-zoom` only runs at ≤820px, because dense desktop UI legitimately uses 13-14px inputs and should raise the floor with a `max-width` media query rather than everywhere.

### 4.4 Verified behavior

The linter is checked against two fixtures: a page with twelve deliberately planted defects (all twelve reported) and `assets/app-starter/`, which passes all fifteen checks clean. If a change to the linter makes the starter kit fail, the linter is wrong until proven otherwise — the starter kit is the reference implementation of the playbook.

---

## 5. Step 3 — Look (Visual)

With the mechanical noise gone, spend the visual pass on judgment. Work through [elegance-playbook.md §13](./elegance-playbook.md#13-the-diagnostic-pass), which is written for exactly this moment, in this order:

1. **Squint** — what is loudest? It should be the content, then the primary action. If the sidebar, an illustration, or a decorative gradient wins, hierarchy is inverted.
2. **Grouping** — do related things read as grouped without borders? Does the eye know what belongs to what?
3. **Alignment** — sample five vertical edges; they should resolve to two or three x-positions.
4. **Rhythm** — does vertical spacing feel like a system or like accidents?
5. **Weight** — is anything bold that is not the most important thing on screen?
6. **Craft** — focus rings, disabled states, empty cells, truncation, avatar fallbacks, the corners where nested radii meet.

Ask three questions the linter cannot:

- **"What is this screen for?"** — if the answer is not visible in the first second, the layout is wrong regardless of its measurements.
- **"What would I delete?"** — anything you can delete without a user noticing should not have been there ([§1](./elegance-playbook.md#1-what-elegant-actually-means), Reduction).
- **"Does this look like a tool or like a landing page?"** — the failure mode this whole series exists to prevent.

---

## 6. Step 4 — Stress

Re-render with the pathological cases. Most layout failures appear here and nowhere else.

- [ ] **Hostile data** — load `../../assets/hostile-fixtures/hostile-data.json`: 200-character names, CJK, RTL, empty strings, nulls, 12-digit numbers, unbroken 40-character tokens
- [ ] **Row counts** — 0, 1, 3, 250. The 0 and 1 cases are the ones normally skipped
- [ ] **Both themes** — dark mode re-derived, not inverted; shadows are invisible on dark, so elevation must come from lightness
- [ ] **400% zoom** — WCAG 1.4.10 reflow; dense UI is exactly what breaks. See [i18n-rtl-and-reflow.md](./i18n-rtl-and-reflow.md)
- [ ] **Pseudo-localization** — +40% string length; buttons, tabs, nav labels, and table headers break first
- [ ] **RTL** — `document.documentElement.dir = 'rtl'` and re-screenshot
- [ ] **`prefers-reduced-motion: reduce`** — animations reduce to opacity, not merely shorten
- [ ] **Slow network** — throttle to Fast 3G and watch the loading sequence; this is where a spinner-on-blank-page reveals itself
- [ ] **Print** — `@media print`, if the screen has a printable artifact ([print-and-reports.md](./print-and-reports.md))

---

## 7. Step 5 — Drive

Static review cannot find interaction failures. Complete the screen's top three tasks:

- [ ] **Keyboard only.** Unplug the mouse metaphorically — `Tab`, `Enter`, `Esc`, arrows. Every step must be possible and every focused element visible
- [ ] **Focus after mutation** — create, delete, close a dialog: where did focus go? `<body>` is a failure
- [ ] **The error path** — force a failure (offline, 500, 403) and confirm the state is designed, not a stack trace
- [ ] **Refresh mid-task** — filters, sort, tab, open panel, scroll position: what survived? Everything in the URL should
- [ ] **Double-submit** — click the primary action twice quickly
- [ ] **Back button** — after filtering and opening a detail, does back do what a user expects?

> Interaction-specific rules: [keyboard-and-power-users.md](./keyboard-and-power-users.md), [states.md](./states.md).

---

## 8. Reading a Screenshot Well

Looking at a render is a skill, and the common failure is looking at the wrong thing. Practical technique:

| Technique | How | Reveals |
|-----------|-----|---------|
| **Squint / blur** | Blur the image mentally or with a filter | True hierarchy, independent of content |
| **Grayscale** | Desaturate | Whether the design works without color; if it collapses, color is doing structural work it should not |
| **Invert** | Flip the image | Unbalanced weight distribution the eye has normalized |
| **Flip horizontally** | Mirror | Alignment problems, RTL surprises |
| **Crop the chrome** | Hide nav and header | Whether the content area alone is well-composed |
| **Compare to the exemplar** | Put a reference app's equivalent screen beside it | Density, restraint, and what is missing |

**Do:** state what you see before judging it — "the sidebar is the highest-contrast region" is an observation; "the hierarchy is wrong" is the conclusion. Skipping the observation produces vague, unactionable critique.
**Don't:** critique from the source code once a render exists. The render is the truth.

---

## 9. The Iteration Budget

| Pass | Focus | If it fails again |
|------|-------|-------------------|
| 1 | Mechanical (lint) | Fix and re-run; this pass should always converge |
| 2 | Visual (hierarchy, grouping, craft) | Fix and re-render |
| 3 | Structural | **Stop tuning.** Three failed passes means the layout is wrong, not the values |

The failure mode to avoid is adjusting padding forever. If two visual passes have not produced a screen that reads correctly, the problem is the archetype, the information architecture, or the fact that the screen is doing two jobs — go back to [index.md §4](./index.md#4-screen-archetypes) and pick a different shape.

---

## 10. What Stays Human

The loop narrows the gap; it does not close it. These still require a person:

- Whether the product solves the user's actual problem
- Whether the microcopy sounds like your product's voice
- Brand fit and whether the aesthetic is right for this audience
- Whether a convention you broke was worth breaking
- Domain correctness of the data being displayed
- Whether the empty state teaches the right first action

Ship the render, the lint report, and the open questions together. A review that says "here is the screenshot, here are the 3 mechanical failures I fixed, here are the 2 judgment calls I want you to confirm" is far more useful than a claim that it looks good.

---

## References

- [./elegance-playbook.md](./elegance-playbook.md) — The rules the linter enforces, and the §13 diagnostic pass
- [./index.md](./index.md) — Screen archetypes, for when iteration says the structure is wrong
- [./i18n-rtl-and-reflow.md](./i18n-rtl-and-reflow.md) — Zoom, reflow, RTL, and string-growth stress
- [./states.md](./states.md) — The states to force during the stress pass
- [./keyboard-and-power-users.md](./keyboard-and-power-users.md) — What the drive pass is testing
- [../eval/rubrics/app-ui-rubric.md](../../eval/rubrics/app-ui-rubric.md) — Scoring after the loop converges
- [../eval/rubrics/automated-checks.md](../../eval/rubrics/automated-checks.md) — Axe and Lighthouse, which run alongside this
- [../../scripts/design-lint.js](../../scripts/design-lint.js) — The linter itself
- [../../scripts/design-lint-cli.mjs](../../scripts/design-lint-cli.mjs) — Headless runner
- [../../assets/hostile-fixtures/](../../assets/hostile-fixtures/) — Stress fixtures

---
*Version: 0.1.0*
