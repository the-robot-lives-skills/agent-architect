# scripts/

Executable tooling for this skill. Everything here is optional — the references stand alone — but the linter is what turns the elegance playbook from guidance into a report.

| File | What it does |
|------|--------------|
| `design-lint.js` | Browser-context linter. Checks a rendered page against the mechanical rules in `../references/app/elegance-playbook.md`. Returns a JSON report. No dependencies. |
| `design-lint-cli.mjs` | Headless runner for the above across viewports and themes; optionally saves screenshots. Needs playwright. Exit code = number of failing checks. |

## Running the linter

**DevTools console** (zero setup — the fastest path)

Open the page, paste the entire contents of `design-lint.js`, read the returned object. It is also left at `window.__designLintReport`.

**Chrome MCP** (when a browser session already exists)

```
mcp__claude-in-chrome__javascript_tool   ← contents of scripts/design-lint.js
```

**CLI** (for CI, or for sweeping viewports and themes in one pass)

```bash
npm i -D playwright && npx playwright install chromium   # once

node scripts/design-lint-cli.mjs http://localhost:3000/deployments
node scripts/design-lint-cli.mjs <url> --viewports 1440x900,375x812 --themes light,dark
node scripts/design-lint-cli.mjs <url> --accent '#3b5bdb' --json report.json --shot .design-out/
```

## Options

Set `window.__designLintOptions` before running (or pass the CLI flags):

| Option | Default | Rule it governs |
|--------|---------|-----------------|
| `accent` | auto-detected | `accent-restraint` — pass your real accent for an accurate count |
| `maxSpacingValues` | 7 | `spacing-regularity` |
| `maxTypeCombos` | 7 | `type-scale` |
| `maxAccentUses` | 5 | `accent-restraint` |
| `maxRadiusValues` | 5 | `radius-scale` |
| `maxShadowValues` | 4 | `elevation-scale` |
| `maxChromeRatio` | 0.25 | `chrome-ratio` |
| `maxFrequentMotionMs` | 180 | `motion-duration` |
| `minTargetPx` | 24 | `target-size` (WCAG 2.5.8) |
| `sampleLimit` | 4000 | how many elements are inspected |

## Interpreting the verdict

`clean` (0 failures) · `ship-worthy` (≤2) · `remediate` (≤6) · `redesign the structure, not the skin` (more).

Fix in this order — the fixes cascade: spacing → contrast and accessible names → type/radius/shadow scales → accent and chrome ratio → everything else.

## Verified behavior

Checked both directions: a fixture page with twelve planted defects reports all twelve, and `assets/app-starter/` passes all fifteen checks clean. The starter kit is the reference implementation — if a linter change makes it fail, suspect the linter first.

Three checks are deliberately narrowed to avoid false positives: `ios-zoom` only runs at ≤820px viewports, `target-size` exempts inline links per the WCAG 2.5.8 inline exception, and `focus-visible` stays quiet when the stylesheet defines a `:focus-visible` ring (the idiomatic reset pair).

## What it does not check

Hierarchy, grouping sense, empty-state quality, microcopy, brand fit, and whether the design is *good*. Those need eyes: `../references/app/render-and-critique.md` is the visual pass, and `../eval/rubrics/app-ui-rubric.md` is the score.

Serve over `http://localhost`, not `file://` — `file://` makes `document.styleSheets` throw cross-origin, which silently disables the `focus-visible` and `hover-only-affordance` checks.

## Related

- `../references/app/render-and-critique.md` — the full loop this tooling sits inside
- `../references/app/elegance-playbook.md` — the rules, with the reasoning
- `../eval/rubrics/automated-checks.md` — axe and Lighthouse, which run alongside
- `assets/hostile-fixtures/` — the data to load before the stress pass
