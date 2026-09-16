# s2 — Author the dashboard spec

Author `{inputs.repo_path}/project-management/dashboard-spec.md` from the skeleton at
`{plan_root}/assets/dashboard-spec-skeleton.md` — copy it, fill it, delete nothing.
The five sections (Purpose, Metrics Inventory, Layout, States, Interactions) are the
m2 gate; every inventory cell must be filled (a `TBD` anywhere fails the gate).

Load **user-experience-engineer** for layout depth (`app/dashboards.md`).
Fallback (skill missing): the rules distilled below carry the plan — note the
degradation in the run log.

## Purpose & Users

One paragraph from `{inputs.purpose}`: who opens this page, what decision they make
with it, how often. This paragraph is the arbiter for every later argument ("do we need
this metric?") — if a metric serves no decision in this paragraph, cut it or escalate.

## Metrics Inventory

One row per metric from `{runs_dir}/data-sources.md`. For each, choose the
visualization deliberately:

| Metric shape | Default visualization |
|---|---|
| Single current number + delta | KPI tile (value + trend + period label) |
| Value over time | Line/area time series |
| Parts of a whole (≤6 parts) | Bar (preferred) or donut |
| Comparison across categories | Horizontal bar, sorted |
| Per-entity status/health | Table with status dots, sortable |

Follow the dataviz skill's rules when writing chart code later; in the spec, name the
chart type, the axes/groupings, and the aggregation window. Every row must state:
visualization, data source (the confirmed one from s1, verbatim), refresh cadence
(realtime / on-load / N-minute poll / manual), and which filters affect it.

## KPI Tiles

Pick 3–5 headline metrics for the top tile row (the "how are we doing in one glance"
answer). For each tile define: label, value source, comparison baseline (vs yesterday /
last week / target), and delta direction semantics (is up good or bad?). More than five
tiles is a table pretending to be a summary — cut or demote to a section below the fold.

## Layout & Rows

Sketch the page as ordered rows: KPI tile row → primary chart row → detail tables.
For each row: which metrics, what grid span, and what collapses to on narrow viewports
(one-column stack is the default collapse). Name the app shell it lives inside — the
dashboard inherits the app's existing nav/shell, it does not build a second one.

## States (matrix — write BEFORE styling anything)

For every tile/chart/table row: loading, empty (no data yet), error (source failed),
and partial (some sources up, some down). Name the treatment per state — skeleton vs
spinner, the empty-state copy and its call to action, the inline error with retry. An
undesigned empty state is a defect, not an edge case.

## Interactions & Filters

Filters (date range, project/team/user segment, status), their effect on each inventory
row (state it explicitly per row), defaults, and URL-encoding of filter state so views
are shareable/refreshable. Any drill-down: what clicking a chart element does.

## Styleguide posture

If `{inputs.has_styleguide}` is yes: every color/space/type decision references the
app's existing tokens by name (`var(--...)`); the spec defines ONLY genuinely new
chart-series colors as new custom properties, with contrast checked against the theme
in both light and dark modes. If no: the spec defines the token seed itself (still name
tokens — implementation won't hardcode hexes).
