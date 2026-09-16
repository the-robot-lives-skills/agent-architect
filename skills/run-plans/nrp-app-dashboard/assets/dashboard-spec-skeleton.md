# Dashboard Spec — <app / surface name>

> Filled from `{plan_root}/assets/dashboard-spec-skeleton.md`. All five sections are
> the m2 gate — keep the headings verbatim, no cell may read TBD.

## Purpose

<Who opens this dashboard, what decision they make with it, how often. One paragraph.
This paragraph arbitrates every metric-include/exclude argument below.>

## Metrics Inventory

| Metric | Question it answers | Visualization | Data source (confirmed in s1) | Refresh | Filters affecting it |
|---|---|---|---|---|---|
| <name> | <decision question> | <KPI tile / line series / bar / table> | <table/query/module/API> | <realtime / on-load / N-min poll> | <which, or "none"> |
|  |  |  |  |  |  |

### KPI tile definitions (3–5 headline metrics)

| Tile | Label | Value source | Baseline / comparison | Delta semantics (is up good?) |
|---|---|---|---|---|
|  |  |  |  |  |

## Layout

<Rows in order: KPI tile row → primary chart row → detail tables. Per row: metrics,
grid span, narrow-viewport collapse. Named app shell it inherits.>

| Row | Contents | Grid span | Collapse behavior |
|---|---|---|---|
| 1. KPI tiles |  |  |  |
| 2. Primary charts |  |  |  |
| 3. Detail tables |  |  |  |

## States

<State matrix — written before styling. Every region × loading / empty / error /
partial, with the named treatment.>

| Region | Loading | Empty | Error | Partial |
|---|---|---|---|---|
|  |  | <copy + action> | <inline + retry> |  |

## Interactions

<Filters (date range, segments, status): controls, defaults, URL encoding, per-row
effects. Drill-downs: what click does.>

| Filter | Default | Affects | URL param |
|---|---|---|---|
|  |  |  |  |

## Tokens

<If the app has a styleguide: existing tokens referenced by name; new chart-series
colors declared here as custom properties with light+dark contrast checked. If not:
the token seed itself.>
