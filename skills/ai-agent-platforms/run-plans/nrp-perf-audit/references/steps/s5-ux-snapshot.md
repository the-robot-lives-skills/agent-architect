# s5 — Snapshot layout-shift and font-loading posture

web-perf Phase 4, narrowed to what perf cares about: **what moves the page and when**.
This is a11y-adjacent, not an a11y audit — full WCAG work belongs to the
web-accessibility skill / an a11y run plan, and contrast is explicitly out of scope here.

## 1. Layout-shift culprits — `## Layout Shift`

The m4 gate requires this exact heading.

From the s3 raw captures:

- Lighthouse: `jq '.audits["layout-shifts"].details.items' '{runs_dir}/raw/cwv-<slug>.json'`
  (or the `layout-shift-elements` audit on older versions).
- chrome-devtools MCP: `performance_analyze_insight(..., "CLSCulprits")`.

For each route with CLS above `{inputs.cls_target}`, name the elements moving:
dimensionless `<img>`/`<video>`/embeds, late-injected banners/widgets/consent dialogs,
unreserved ad or async-embed slots, infinite-scroll pushdowns. Each culprit gets a
suspected fix class (explicit dimensions, reserved space, `content-visibility`) — the
quantified recommendation lands in s7.

## 2. Font loading — `## Fonts`

The m4 gate requires this exact heading. Check per route:

- `font-display` posture on `@font-face` rules (`swap` causes FOUT shifts; `block`
  trades shift for invisible text; `optional` avoids both) — inspect the served CSS:
  `curl -sf '{inputs.target_url}<route>' | grep -oE 'font-display[^;]*'` plus the linked
  stylesheets.
- Whether fonts are preloaded (`<link rel="preload" as="font">`) or discovered late
  (CSS-initiated chain — s4's network-chain notes).
- Font subsets/formats: full Unicode ranges or oversized WOFF2s on a mobile profile are
  payload findings that cross-reference s4's offender table.

## 3. Optional a11y-adjacent glance

If the chrome-devtools MCP path is active, a `take_snapshot(verbose: true)` costs one
call: flag missing accessible names on interactive elements or duplicate IDs **only as
one-line notes** — they are not gates here. Say nothing else about a11y; stay in the
perf lane.

## Output

Write `{runs_dir}/ux-snapshot.md` with the two gate headings and per-route findings
under each. Cross-reference CLS culprits to the route's measured CLS value in
`{runs_dir}/cwv-verdicts.csv`.
