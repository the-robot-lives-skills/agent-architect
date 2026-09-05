# Dashboards & Analytics UI

> Designing dashboards as a product surface: purpose-driven layout, KPI tiles, chart selection, time controls, drill-down, per-widget states, and chart accessibility.

## Table of Contents

- [1. What a Dashboard Is For](#1-what-a-dashboard-is-for)
- [2. Information Architecture](#2-information-architecture)
- [3. KPI & Stat Tiles](#3-kpi--stat-tiles)
- [4. Chart Selection](#4-chart-selection)
- [5. Chart Color](#5-chart-color)
- [6. Axes, Gridlines, Tooltips, Annotations](#6-axes-gridlines-tooltips-annotations)
- [7. Time Range & Freshness](#7-time-range--freshness)
- [8. Filters, Cross-Filtering, Drill-Down](#8-filters-cross-filtering-drill-down)
- [9. Layout & Grid](#9-layout--grid)
- [10. Per-Widget States](#10-per-widget-states)
- [11. Performance](#11-performance)
- [12. Accessibility for Charts](#12-accessibility-for-charts)
- [13. Anti-Patterns](#13-anti-patterns)
- [14. Dashboard Checklist](#14-dashboard-checklist)
- [References](#references)

> For deep chart craft — mark specs, palette validation, legend/tooltip micro-rules —
> load the **`dataviz`** skill before writing chart code. This file is self-contained
> for product decisions; `dataviz` is the authority on the visual encoding itself.

> Related: [../patterns/layout.md](../patterns/layout.md) ·
> [./data-display.md](./data-display.md) · [./states.md](./states.md) ·
> [./app-shell.md](./app-shell.md) · [../design-tokens.md](../design-tokens.md)

---

## 1. What a Dashboard Is For

A dashboard with no verb is decoration. Before laying out a single widget, name the
job. The four jobs below want genuinely different layouts, refresh rates, and
interaction budgets.

### 1.1 The Four Jobs

| Job | User question | Time on screen | Layout consequence | Refresh |
|-----|---------------|----------------|--------------------|---------|
| **Monitor** | "Is anything wrong right now?" | 5–20 s, many times/day | Status-first. 3–6 tiles above the fold, thresholds colored, no scrolling required. Everything else is noise. | 15 s – 5 min, live |
| **Explore** | "Why did that number move?" | 5–30 min, occasional | Filter rail + cross-filtering + drill-down to rows. Density is fine; the user is committed. | On query, manual |
| **Report** | "What happened last month?" | 2–10 min, weekly/monthly | Narrative order, fixed period, print/export friendly, annotations explaining anomalies. | Daily or on close |
| **Act** | "What do I do next?" | 30 s – 5 min, per shift | Work-queue shaped: rows with actions, not charts. Metrics justify the queue, they aren't the point. | Per action, optimistic |

**Do:**
- Pick **one** primary job per dashboard and state it in the page subtitle ("Live service health", "Q3 revenue review").
- Split a dashboard when two jobs collide — a monitor screen with 40 explore widgets serves neither.
- Give "Act" dashboards a row-level action column; a metric nobody can act on belongs in a report.

**Don't:**
- Don't build one "everything" dashboard because three teams asked for widgets. That is a bookmark graveyard.
- Don't put real-time refresh on a Report surface — it makes numbers change mid-read and destroys trust.
- Don't ship a Monitor dashboard that requires scrolling to see whether anything is broken.

### 1.2 Purpose → Defaults

| Decision | Monitor | Explore | Report | Act |
|----------|---------|---------|--------|-----|
| Default time range | Last 1 h | Last 30 d | Previous complete month | Open items (no range) |
| Widget count above fold | 3–6 | 4–8 | 3–5 | 1 queue + 3 tiles |
| Comparison shown | vs. threshold | vs. previous period | vs. previous period **and** vs. plan | none |
| Density | Comfortable | Compact | Comfortable | Compact rows |
| Drill-down required | To alert/log | To raw rows | To supporting table | To the record |
| Empty state | "All clear" (a win) | "Adjust filters" | "No data for period" | "Queue empty" (a win) |

---

## 2. Information Architecture

### 2.1 One Question Per Widget

Every widget answers exactly one question, and the widget's title **is** that question's
answer form. If you cannot write the title as a short noun phrase that maps to a single
question, the widget is doing two jobs — split it.

| Bad title | Question it implies | Fix |
|-----------|--------------------|-----|
| "Metrics" | none | "Checkout conversion rate" |
| "Users & Sessions" | two | Two widgets, or one chart with a stated primary series |
| "Performance" | ambiguous | "p95 API latency" |
| "Overview" | none | Delete the widget; it's a section header |

**Do:**
- Title with the metric name and, when non-obvious, the unit: "Revenue (USD, net of refunds)".
- Put the definition behind an `ⓘ` tooltip: source table, filter, and refresh cadence. Metric disputes are the #1 reason dashboards get abandoned.
- Keep the visible title ≤ 40 characters; overflow with `title` attribute, never truncate the metric name itself.

**Don't:**
- Don't dual-purpose a chart ("revenue and margin on two axes") — see §4.3.
- Don't name widgets after the query or table (`fct_orders_daily`).

### 2.2 Inverted Pyramid

Read order top → bottom must go from *conclusion* to *evidence*. A user who stops after
the first band should still have learned the headline.

```
┌──────────────────────────────────────────────────────────────────┐
│ BAND 1 — TOP-LINE KPIs           (answer: what is the number?)   │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐                     │
│  │ $482K  │ │ 12.4%  │ │ 1,203  │ │  312ms │   4 tiles max       │
│  │ ▲ 8.2% │ │ ▼ 0.6pp│ │ ▲ 41   │ │ ▲ 22ms │   delta + period    │
│  └────────┘ └────────┘ └────────┘ └────────┘                     │
├──────────────────────────────────────────────────────────────────┤
│ BAND 2 — TREND                   (answer: which way is it going?)│
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  line / area over the selected range, previous period ghost│  │
│  └────────────────────────────────────────────────────────────┘  │
├──────────────────────────────────────────────────────────────────┤
│ BAND 3 — BREAKDOWN               (answer: who/what is driving it?)│
│  ┌──────────────────────┐ ┌──────────────────────┐               │
│  │ bar: by channel      │ │ bar: by plan tier    │               │
│  └──────────────────────┘ └──────────────────────┘               │
├──────────────────────────────────────────────────────────────────┤
│ BAND 4 — RAW ROWS                (answer: show me the records)    │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ table, sortable, exportable, links to each record          │  │
│  └────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────┘
```

```mermaid
flowchart TD
    A["Band 1: KPI tiles<br/>what is the number"] --> B["Band 2: trend<br/>which direction"]
    B --> C["Band 3: breakdown<br/>which segment"]
    C --> D["Band 4: rows<br/>which records"]
    D --> E["Record detail page<br/>outside the dashboard"]
    A -.click tile.-> C
    C -.click bar.-> D
```

**Rules:**
- **≤ 4 KPI tiles** in band 1. A fifth tile means nothing is top-line. If stakeholders insist on 7, rank them and demote 3 to band 3.
- Band 2 shares the band-1 time range — never a different window, or the delta and the curve disagree.
- Band 4 must exist on any Explore dashboard. **A dashboard you cannot escape into the data is a rumor.**

---

## 3. KPI & Stat Tiles

### 3.1 Anatomy

```
┌───────────────────────────────────────────┐
│ Net revenue                        ⓘ      │  ← label (metric name + info)
│                                           │
│ $482,309                                  │  ← value (precision + unit)
│                                           │
│ ▲ 8.2%  vs. prev. 30 days       ╱╲__╱     │  ← delta (dir + magnitude +
│  └ tone: good/bad, NOT up/down    sparkline    comparison basis) + sparkline
└───────────────────────────────────────────┘
```

| Element | Required | Rules |
|---------|----------|-------|
| Label | ✓ | Metric name, sentence case, ≤ 40 chars. `ⓘ` tooltip carries the definition. |
| Value | ✓ | Largest type in the tile (28–40 px). Correct precision (§3.2) and unit. |
| Delta | Recommended | Arrow + magnitude + **comparison basis in words**. A bare "▲ 8.2%" is unfalsifiable. |
| Sparkline | Optional | Only if it spans the same period as the delta. No axes, no gridlines, 24–40 px tall. |
| Threshold tone | When a target exists | Color + a non-color cue (icon or "Below target" text). |
| Drill link | Recommended | Whole tile clickable → the band-3/4 view filtered to that metric. |

### 3.2 Precision & Units

Precision is a correctness question, not a style question. Displaying `$482,309.4471`
signals the number is exact when it isn't; displaying `$482K` when the user is
reconciling to the cent destroys the workflow.

| Value kind | Format | Example | Reason |
|------------|--------|---------|--------|
| Currency, financial reconciliation | Full, 2 dp, grouped | `$482,309.44` | Must tie to the ledger |
| Currency, executive summary | Abbrev., 3 sig figs | `$482K` | Scan speed; exactness is noise |
| Percentage rate | 1 dp | `12.4%` | 2 dp implies sample precision you rarely have |
| Percentage-point change | 1 dp + `pp` | `▼ 0.6pp` | "0.6%" of a percentage is ambiguous |
| Counts < 10,000 | Exact, grouped | `1,203` | Cheap and exact |
| Counts ≥ 10,000 | Abbrev., 3 sig figs | `41.2K`, `1.83M` | Width stability |
| Duration | Adaptive unit | `312ms`, `4.2s`, `1h 12m` | Never `0.0000586 h` |
| Ratios | `x` suffix, 2 sig figs | `3.4x` | |
| Bytes | Binary or decimal — **state which** | `1.4 GiB` | Silent 1000/1024 mixing is a bug |

**Do:**
- Use tabular/lining figures (`font-variant-numeric: tabular-nums`) on every value and delta so digits do not jitter on refresh.
- Show the unit adjacent to the value, not only in the label.
- Round half-up consistently, and make sure a breakdown's rounded parts are reconciled to the rounded total or footnote the discrepancy.

**Don't:**
- Don't show more significant figures than the pipeline guarantees.
- Don't abbreviate on a tile whose whole purpose is exact reconciliation.

### 3.3 Delta Semantics — Encode Good/Bad, Not Up/Down

Green-for-up is wrong roughly half the time. Churn up is bad. Latency up is bad. Cost
up is bad. Error rate up is catastrophic. The metric must declare its **direction
preference**, and the tile colors on *goodness*.

| Metric | Change | Direction preference | Arrow | Tone |
|--------|--------|---------------------|-------|------|
| Revenue | +8.2% | higher-is-better | ▲ | positive |
| Churn rate | +1.4pp | lower-is-better | ▲ | **negative** |
| p95 latency | −22 ms | lower-is-better | ▼ | **positive** |
| Headcount | +3 | neutral | ▲ | neutral (no color) |
| Inventory on hand | +400 | target-band | ▲ | negative if above band |

**Do:**
- Make `direction: 'higher-is-better' | 'lower-is-better' | 'neutral' | 'target-band'` a **required** prop. No default — a default is how you ship a green churn spike.
- Pair color with the arrow glyph and, for screen readers, a word: "up 8.2 percent, better".
- Suppress the delta when the baseline is < 30 samples or the previous period is partial; show "—" plus a tooltip explaining why. A delta computed off 4 events is a lie with a color.

**Don't:**
- Don't color neutral metrics. Headcount changing is not good news or bad news.
- Don't compare to a partial current period without saying so ("month-to-date vs. same 12 days last month").

### 3.4 Component

```tsx
type Direction = 'higher-is-better' | 'lower-is-better' | 'neutral';

interface StatTileProps {
  label: string;
  value: string;              // pre-formatted; formatting is a domain decision
  unitSuffix?: string;
  definition?: string;        // ⓘ tooltip: source, filter, cadence
  delta?: {
    magnitude: number;        // signed, in the delta's own unit
    display: string;          // "8.2%" | "0.6pp" | "22ms"
    comparisonLabel: string;  // "vs. previous 30 days"
    direction: Direction;     // REQUIRED — no default
    suppressedReason?: string;// when set, render "—" + tooltip
  };
  sparkline?: number[];       // same period as delta
  href?: string;              // drill-down target
}

function toneFor(magnitude: number, direction: Direction) {
  if (direction === 'neutral' || magnitude === 0) return 'neutral';
  const good = direction === 'higher-is-better' ? magnitude > 0 : magnitude < 0;
  return good ? 'positive' : 'negative';
}

export function StatTile({ label, value, unitSuffix, definition, delta, sparkline, href }: StatTileProps) {
  const tone = delta ? toneFor(delta.magnitude, delta.direction) : 'neutral';
  const Arrow = delta && delta.magnitude !== 0 ? (delta.magnitude > 0 ? '▲' : '▼') : null;
  const Root = href ? 'a' : 'div';

  return (
    <Root
      {...(href ? { href } : {})}
      className="stat-tile"
      data-tone={tone}
    >
      <div className="stat-tile__label">
        {label}
        {definition && <button type="button" aria-label={`About ${label}`} title={definition}>ⓘ</button>}
      </div>

      <div className="stat-tile__value">
        {value}
        {unitSuffix && <span className="stat-tile__unit">{unitSuffix}</span>}
      </div>

      {delta && (
        <div className="stat-tile__delta">
          {delta.suppressedReason ? (
            <span title={delta.suppressedReason}>— {delta.comparisonLabel}</span>
          ) : (
            <>
              <span aria-hidden="true">{Arrow}</span>
              <span className="sr-only">
                {delta.magnitude > 0 ? 'up' : 'down'} {delta.display},{' '}
                {tone === 'positive' ? 'better' : tone === 'negative' ? 'worse' : 'unchanged in impact'},{' '}
              </span>
              <span>{delta.display}</span>
              <span className="stat-tile__basis">{delta.comparisonLabel}</span>
            </>
          )}
          {sparkline && <Sparkline values={sparkline} aria-hidden="true" />}
        </div>
      )}
    </Root>
  );
}
```

```css
.stat-tile {
  display: grid;
  gap: var(--space-2);
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  text-decoration: none;
  color: inherit;
}
.stat-tile__label  { font-size: var(--text-sm); color: var(--color-text-muted); }
.stat-tile__value  { font-size: var(--text-3xl); font-weight: 600; line-height: 1.1;
                     font-variant-numeric: tabular-nums lining-nums; }
.stat-tile__unit   { font-size: var(--text-lg); color: var(--color-text-muted); margin-left: 2px; }
.stat-tile__delta  { display: flex; align-items: center; gap: var(--space-2);
                     font-size: var(--text-sm); font-variant-numeric: tabular-nums; }
.stat-tile__basis  { color: var(--color-text-muted); }

.stat-tile[data-tone="positive"] .stat-tile__delta { color: var(--color-success-fg); }
.stat-tile[data-tone="negative"] .stat-tile__delta { color: var(--color-danger-fg);  }
.stat-tile[data-tone="neutral"]  .stat-tile__delta { color: var(--color-text-muted); }

a.stat-tile:hover      { border-color: var(--color-border-strong); }
a.stat-tile:focus-visible { outline: 2px solid var(--color-focus); outline-offset: 2px; }
```

---

## 4. Chart Selection

### 4.1 Matrix

Choose by the **relationship you are asserting**, not by what looks nice.

| Intent | Sub-case | Chart | Notes |
|--------|----------|-------|-------|
| **Comparison** | Across categories | Horizontal bar | Horizontal when labels > 12 chars; no rotated text |
| | Across categories, few (≤ 6) | Vertical bar | |
| | Two periods per category | Grouped bar | ≤ 3 groups; beyond that use small multiples |
| | Against a target | Bullet chart | Bar + target tick + qualitative bands |
| **Composition** | Parts of a whole, static | Stacked bar (single) or 100% bar | Beats pie for reading values |
| | Parts of a whole over time | Stacked area (≤ 5 series) | Only if the total is meaningful |
| | Parts of a whole, ≤ 4 slices, "roughly" reading | Donut | Center holds the total; label every slice |
| | Hierarchical composition | Treemap | Only when leaf count > 20 and exactness doesn't matter |
| **Distribution** | One variable | Histogram | State the bin width |
| | Compare distributions | Box plot or violin | Box for analysts; strip/beeswarm for lay users |
| | Latency/SLO | Percentile lines (p50/p95/p99) | Never plot the mean alone for latency |
| **Relationship** | Two numeric variables | Scatter | Add a trend line only if you can defend the model |
| | Three variables | Bubble (3rd = area, not radius) | Area encoding; radius doubles the perceived error |
| | Many pairwise | Heatmap / correlation matrix | Diverging palette around 0 |
| **Trend** | One or few series over time | Line | Default for anything time-indexed |
| | Volume over time, discrete buckets | Column | Use when gaps are meaningful (daily orders) |
| | Cumulative over time | Area | Only when the area's total means something |
| | Many series (> 6) | Small multiples | Sparkline grid, shared y-scale |
| **Geo** | Rates by region | Choropleth (rate, never raw count) | Raw counts on a choropleth just draw population |
| | Point events | Dot density / cluster map | |
| **Flow** | Stage-to-stage drop | Funnel or step bar | Label absolute + conversion % per step |
| | Source → destination | Sankey | ≤ 3 stages before it becomes spaghetti |
| **Single value** | Value vs. target | Stat tile + bullet | Not a gauge (§13) |

### 4.2 Hard Rules

| Rule | Reason |
|------|--------|
| **Bar charts start at zero.** Always. No exceptions. | Bar length *is* the value. A truncated baseline multiplies the visual difference — a 2% change can be drawn as 5x. |
| **Line charts may truncate the y-axis** — but must label the range clearly and never imply zero. | Lines encode *change*, not magnitude; forcing zero can flatten a meaningful 3% move into a straight line. |
| **No pie/donut beyond ~5 slices**, and none where slices are within ~5% of each other. | Angle judgment error is ~2x length judgment error; adjacent similar slices are unrankable. |
| **Time goes on the x-axis, left→right, and time-series use lines**, not bars, unless buckets are discrete and gaps are meaningful. | Connected lines encode continuity; disconnected bars imply independence. |
| **Avoid dual y-axes.** | The crossing point is arbitrary — you can manufacture or erase a "correlation" by rescaling. Use two stacked charts with a shared x-axis, or index both series to 100 at t₀. |
| **Direct-label series when ≤ 4**; use a legend only at 5+. | Direct labels remove a lookup round-trip and survive being printed in grayscale. |
| **Order categorical bars by value descending**, not alphabetically — unless the category has an inherent order (days, sizes, severity levels) or the user is *looking up* a known name. | Value order makes rank readable at a glance; alphabetical order makes rank invisible. |
| **Don't connect the dots across missing data.** Break the line or render a dashed "gap" segment. | An interpolated line asserts data you do not have. |
| **Never truncate the *top*** of a bar with a "//" break marker. | It hides the outlier that is usually the point. Use a log scale or a separate callout. |
| **Cap series at 8 lines** on one chart; past that, small multiples. | Beyond ~8 the categorical palette runs out and lines occlude. |

### 4.3 Instead of a Dual Axis

```
BAD                                 GOOD (option A: stacked, shared x)
 revenue ─╮        ╭─ margin %      ┌──────────────────────────┐
 100K ────┼────────┼──── 40%        │ revenue (line)           │
  50K ────┼──╱─────┼──── 20%        └──────────────────────────┘
   0  ────┴────────┴──── 0%         ┌──────────────────────────┐
   ↑ scales chosen to "correlate"   │ margin % (line)          │
                                    └──────────────────────────┘
                                     shared x-axis, one label row

GOOD (option B: index both to 100 at t₀ on a single axis)
```

---

## 5. Chart Color

| Palette type | Use when | Limits |
|--------------|----------|--------|
| **Categorical** | Series have no order (channels, plans, regions) | 6 comfortable, 8 hard max. At 9+ hues become unnameable and colorblind-unsafe. |
| **Sequential** | One variable, ordered low→high (volume, density) | Single hue, monotonic lightness ramp. 5–7 steps for binned; continuous for heatmaps. |
| **Diverging** | Values spread around a **meaningful** midpoint (0, target, baseline) | Two hues, neutral middle. The midpoint must be real — a diverging scale centered on the data's mean is a fabricated story. |
| **Highlight/mute** | One series matters, the rest are context | 1 accent + neutral gray for all others. The most under-used and most effective option. |

**Do:**
- Verify the palette under deuteranopia and protanopia (~8% of men). Red/green side-by-side series is the classic failure.
- Keep semantic colors semantic: if red means "error" in the app, don't use red as series #3.
- Give every encoded quantity a **second channel** — position, length, shape, direct label, or pattern. Color-only encoding fails in grayscale printing, colorblindness, and low-quality projectors.
- Keep a series' color **stable across every widget on the page** and across sessions. "Enterprise" is the same blue everywhere or the dashboard is unreadable.
- Test in dark mode: the same hue set needs different lightness against a dark ground; don't just invert the background.

**Don't:**
- Don't use a rainbow (`jet`/`turbo`) scale for magnitude — it has non-monotonic perceived lightness and invents banding edges that aren't in the data.
- Don't color 12 series and hand the user a legend as an apology.
- Don't rely on hue alone to distinguish "actual" from "forecast" — dash the forecast.

---

## 6. Axes, Gridlines, Tooltips, Annotations

| Element | Standard |
|---------|----------|
| Y-axis label | Always present when the unit isn't in the title. Horizontal, top-left of the axis, never rotated 90° if avoidable. |
| Y-axis ticks | 4–6 ticks. Round numbers (0, 25, 50…), not 0, 23.7, 47.4. |
| X-axis (time) ticks | Adaptive: hours for ≤ 2 d, days for ≤ 90 d, weeks for ≤ 1 y, months beyond. Never > 12 tick labels. |
| Tick labels | Abbreviate consistently (`10K` not `10,000` on a crowded axis). Never rotate below 0°/45°; if you need rotation, use a horizontal bar chart. |
| Gridlines | Horizontal only, 1 px, `--color-border-subtle` at ~10–15% contrast against the plot ground. Vertical gridlines only for discrete time buckets. |
| Zero line | Rendered at 1.5x gridline weight when the data crosses zero. |
| Plot border | None. The axes are enough. |
| Tooltip trigger | Nearest-point within ~20 px, not exact hover. On multi-series, show **all** series at that x with a crosshair. |
| Tooltip content | x value (full precision, with timezone) · each series name + swatch + value + unit · optional delta vs. previous point. Ordered by value descending. |
| Tooltip latency | Render < 16 ms; never animate in with a delay > 100 ms. |
| Touch | Tap-and-hold shows the tooltip; it must dismiss on tap-outside and not block the chart. |
| Annotations | Mark deploys, incidents, pricing changes, and known data outages with a vertical rule + short label. **A dashboard that doesn't mark its own outages teaches users to distrust the dips.** |
| Reference lines | Targets, SLOs, and thresholds as a dashed line with an inline label at the right edge. |

**Do:**
- Show the timezone once, at the dashboard level ("Times in America/Phoenix (UTC−7)"), and again in tooltips.
- Include the unit in tooltip values even when it's in the axis label.

**Don't:**
- Don't put values on both the axis and every data point; pick one.
- Don't hide critical information (the actual number) exclusively in a hover tooltip — it's unreachable on touch and by keyboard-only users unless you also implement §12.

---

## 7. Time Range & Freshness

### 7.1 Range Control

```
┌────────────────────────────────────────────────────────────────────────┐
│ [ 1h ][ 24h ][ 7d ][ 30d ][ 90d ][ Custom ▾ ]   ⟳ Compare: prev period ▾│
│                                                                        │
│ Data as of 14:32 MST · updated 2 min ago · auto-refresh 5m  [ Pause ]   │
└────────────────────────────────────────────────────────────────────────┘
```

| Control | Rules |
|---------|-------|
| Presets | 4–6, chosen for the job (§1.2). Include the one the user will pick 80% of the time as the default. |
| Custom | Absolute range picker **and** relative expressions (`now-6h`, `last full week`). Relative ranges are what make a saved/shared dashboard reusable. |
| Period boundaries | Say whether ranges are inclusive/exclusive and aligned to calendar or rolling. "Last 30 days" ≠ "last month". |
| Comparison | Offer `previous period`, `same period last year`, `none`. Render the comparison as a muted/dashed ghost series, never a second solid color. |
| Timezone | One explicit timezone for the whole dashboard, user-settable, displayed in the header. Default to the user's profile timezone, not the browser's, so the same link means the same thing to two people. |
| "As of" stamp | Always present. Show the **data watermark** (latest event timestamp in the warehouse), not the query time — those differ by hours in batch pipelines and the gap is the number users need. |
| Staleness | If data is older than 2x the expected cadence, show a warning chip on the affected widget, not silently stale numbers. |
| Auto-refresh | Only on Monitor dashboards. Give a visible cadence and a Pause control. Pause automatically when the tab is hidden and when a tooltip/menu is open. |
| Partial periods | Label explicitly: "Sep 1–5 (month-to-date)". Never let a partial bucket render as a cliff at the right edge — dash it or omit it. |

**Do:**
- Encode the range, filters, and comparison in the URL so a dashboard link is a *reproducible* artifact.
- Persist the last-used range per user per dashboard, but always show what it resolved to.

**Don't:**
- Don't auto-refresh under an open tooltip, a selection, or an in-progress drill-down.
- Don't animate the whole chart on refresh; transition values, keep the axes stable.

---

## 8. Filters, Cross-Filtering, Drill-Down

### 8.1 Filters

| Aspect | Rule |
|--------|------|
| Placement | Top bar for ≤ 4 global filters; left rail for 5+ or faceted exploration. |
| Scope clarity | Global filters visually separated from widget-local ones. Ambiguity here produces wrong decisions. |
| Applied state | Every active filter is a removable chip with an "Clear all" affordance. Never hide an applied filter in a collapsed panel. |
| Apply model | Auto-apply when queries are < 500 ms; explicit "Apply" button when they are expensive (and say why). |
| Empty result | "No data matches these filters" + the exact filters + a one-click way to relax the narrowest one. |
| URL | Filters serialize to the URL. |

### 8.2 Cross-Filtering

Clicking a bar filters the rest of the page to that segment.

**Do:**
- Show the resulting filter as a chip, exactly like a manual filter — the user must be able to see and undo what a click did.
- Keep the clicked element in a persistent selected state; unselect on second click.
- Exempt the source widget from its own filter, or it collapses to a single bar.

**Don't:**
- Don't cross-filter silently. An unexplained page-wide change reads as a bug.
- Don't make cross-filtering the *only* way to filter; it is invisible to keyboard and touch users unless every data point is focusable (§12).

### 8.3 Drill-Down

```mermaid
flowchart LR
    K["KPI tile<br/>$482K"] --> T["Trend<br/>filtered to metric"]
    T --> B["Breakdown<br/>by channel"]
    B --> R["Row table<br/>orders in that channel"]
    R --> D["Record page<br/>order #48213"]
    R --> X["Export CSV<br/>same filters applied"]
```

**Rules:**
- **Every aggregate must have a path to its rows.** Trust in a dashboard is a function of whether the user can audit one number end-to-end.
- Drill-down carries the full filter + time-range context and shows it as chips on the destination.
- Export produces exactly the filtered rows, and names the file with the filters and range (`orders_2026-08-01_2026-08-31_channel-paid.csv`).
- Provide a breadcrumb back up; drilling must not be a one-way trip that requires re-selecting five filters.
- Cap inline drill-down tables at ~200 rows with "Open full view" beyond that — a 50k-row modal is a hang.

---

## 9. Layout & Grid

### 9.1 Grid

| Breakpoint | Columns | Gutter | Widget behavior |
|------------|---------|--------|-----------------|
| ≥ 1440 px | 12 | 24 px | KPI 3-col, charts 6-col, tables 12-col |
| 1024–1439 px | 12 | 20 px | KPI 3-col, charts 6-col |
| 768–1023 px | 8 | 16 px | KPI 4-col (2-up), charts 8-col (full width) |
| < 768 px | 4 | 16 px | Everything full width, single column |

| Widget | Min span | Preferred | Min height |
|--------|----------|-----------|------------|
| KPI tile | 3 | 3 | 96 px |
| Sparkline row | 6 | 12 | 120 px |
| Line/bar chart | 6 | 6 | 260 px (below ~200 px a chart stops being readable) |
| Heatmap | 6 | 12 | 320 px |
| Table | 12 | 12 | 6 rows visible |

### 9.2 Mobile Stacking Order

Reflow order is a content decision, not a CSS accident. Order on small screens:
KPI tiles (2-up) → primary trend → top 1 breakdown → table (as cards or a horizontally
scrolling table with a pinned first column) → remaining breakdowns.

**Do:** set `order` explicitly for the mobile layout; drop widgets that cannot be read
below 340 px wide and offer them behind a "View on a larger screen" note rather than
rendering an illegible 3-pixel-per-bar chart.

### 9.3 Drag-Resize Dashboards

| Situation | Verdict |
|-----------|---------|
| Internal analytics tool, analysts build their own views | **Worth it** — personalization is the product |
| Customer-facing product dashboard with a designed narrative | **Mistake** — you're outsourcing IA to users who will produce worse layouts, and you now own layout persistence, collisions, responsive reflow of arbitrary grids, and per-user bug reports |
| Ops/monitor wallboards | Mixed — offer 2–3 curated presets instead |

**Rule:** ship a **strong default layout first** and add customization only after
telemetry shows users actively fighting it. If you do build it: snap to the 12-col grid,
enforce widget min spans, provide "Reset to default", and never let a drag destroy an
unsaved filter state.

---

## 10. Per-Widget States

**One failing widget must never blank the page.** Fetch per widget, render per widget,
fail per widget.

| State | Presentation | Rules |
|-------|--------------|-------|
| Loading (first) | Skeleton matching the widget's final geometry | No layout shift on resolve. Show a spinner only past 400 ms. |
| Loading (refresh) | Keep old data, dim to ~60% opacity + small spinner in the header | Never replace existing data with a skeleton on refresh — it destroys the reading position. |
| Empty (no data in range) | Icon + "No data for Aug 1–31" + widen-range action | Distinguish from "no data ever" (needs setup instructions). |
| Empty (good news) | "No incidents" with a positive tone | Not every empty state is a failure. |
| Partial | Render what resolved + a chip "3 of 5 regions unavailable" | Silent partial data is the worst outcome on this list. |
| Error | Inline: short cause + Retry + "Copy error ID" | Never a raw stack trace; never a page-level takeover for one widget. |
| Stale | Warning chip "Data delayed 4h" over the existing values | Better than hiding; users can decide. |
| No permission | "You don't have access to Revenue" + who to ask | Do not render an error that looks like a bug. |

> Full state taxonomy, copy patterns, and skeleton specs: [./states.md](./states.md)

---

## 11. Performance

| Budget | Target | Why |
|--------|--------|-----|
| First KPI tile painted | < 1.0 s | Band 1 is the headline; it must not wait on band 4 |
| All above-fold widgets | < 2.5 s | Beyond this users switch tabs |
| Filter/range change → repaint | < 500 ms (auto-apply) or explicit Apply | 500 ms is the threshold at which auto-apply stops feeling responsive |
| Tooltip render | < 16 ms | One frame |
| Chart re-render on data update | < 100 ms | |

**Do:**
- **Stagger loading in pyramid order**: KPIs first, then trend, then breakdowns, then the table. Never issue 14 parallel queries at mount — the cheap tiles get queued behind the expensive table.
- Lazy-load below-fold widgets on intersection.
- Serve cached results immediately with a visible "as of" stamp, then revalidate. Fresh-but-slow loses to fast-and-honestly-stamped.
- Pre-aggregate: a dashboard should query rollup tables, not raw fact tables. If a widget's p95 query is > 3 s, that's a data-modeling bug, not a UI problem.
- Downsample before rendering: > 2,000 points on a line is invisible detail and slow. Use LTTB or bucketed min/max so spikes survive downsampling.
- Cancel in-flight queries on filter change (`AbortController`) so a slow old result cannot overwrite a fast new one.
- Cap concurrency at 4–6 requests; browsers queue beyond that anyway.

**Don't:**
- Don't poll every widget on the same interval — jitter the schedule so the backend doesn't see a thundering herd every 30 s.
- Don't re-run every query when only one widget's filter changed.

---

## 12. Accessibility for Charts

A chart is an image of data. Make the data reachable by other means.

| Requirement | Implementation |
|-------------|----------------|
| Accessible name | `role="img"` + `aria-label` on the chart container, or `<figure>` + `<figcaption>`. |
| Summary text | A one-to-two sentence generated description of the takeaway: *"Line chart of net revenue, Aug 1–31. Rises from $12K to $19K, with a dip to $8K on Aug 14."* Visually hidden or shown — either is fine; absent is not. |
| Data table fallback | A `<table>` with the same data, in a `<details>` "View as table" disclosure directly under the chart. This is the single highest-value chart a11y feature and it doubles as the drill-down. |
| Focusable data points | For interactive charts, make points/bars reachable with `tabindex` (roving), arrow keys to move along a series, up/down to switch series, Enter to drill. Announce value on focus via `aria-live="polite"` region. |
| Not color alone | Direct labels, dash patterns, or markers distinguish series (§5). |
| Contrast | Data marks ≥ 3:1 against the plot background; text ≥ 4.5:1. Gridlines are exempt (decorative) but must not be mistaken for data. |
| Motion | Respect `prefers-reduced-motion`: no chart entrance animations, no auto-rotating carousels of widgets. |
| Touch targets | Interactive points get a ≥ 44 px hit area even when the visual mark is 6 px. |
| Tooltip parity | Anything only available on hover must also be available on focus and in the data table. |

```tsx
<figure className="chart" role="group" aria-labelledby="rev-title" aria-describedby="rev-summary">
  <figcaption id="rev-title">Net revenue — Aug 1–31, 2026</figcaption>
  <p id="rev-summary" className="sr-only">
    Line chart. Net revenue rises from $12,400 on Aug 1 to $19,100 on Aug 31,
    with a low of $8,050 on Aug 14 during the payment outage.
  </p>
  <svg role="img" aria-hidden="true">{/* marks */}</svg>
  <details>
    <summary>View as table</summary>
    <table>{/* date / value rows, same numbers */}</table>
  </details>
</figure>
```

> Focus rings, live regions, and keyboard traversal patterns:
> [../patterns/accessibility.md](../patterns/accessibility.md) and
> [./keyboard-and-power-users.md](./keyboard-and-power-users.md)

---

## 13. Anti-Patterns

| Anti-pattern | Why it fails | Do instead |
|--------------|--------------|------------|
| **Vanity metrics** (total signups ever, cumulative pageviews) | Monotonically increasing, cannot go down, so they never inform a decision | Rate, cohort, or per-period metrics |
| **Gauges / speedometers** | Consume ~10x the pixels of a stat tile to encode one number, and the arc encoding is imprecise | Stat tile + bullet chart with target and bands |
| **Donut walls** | Six donuts = six angle-comparison tasks users cannot do | One stacked/grouped bar |
| **3D anything** | Perspective distorts length and area; occlusion hides data | 2D |
| **Dual y-axes** | The correlation is an artifact of scale choice | Stacked charts or index-to-100 |
| **Alphabetical bars** | Rank — the thing you built a bar chart to show — becomes invisible | Sort by value |
| **Real-time when daily suffices** | Adds infra cost, refresh flicker, and noise-chasing; users start reacting to variance | Match cadence to decision cadence |
| **Dashboard nobody acts on** | No owner, no decision attached | For each widget ask "what changes if this number doubles?" If nothing, delete it |
| **Every metric on one page** | 30 widgets = 0 attention | ≤ 4 KPIs, pyramid below |
| **Truncated bar baselines** | Visually multiplies small differences | Start at zero |
| **Precision theater** (`$482,309.4471`) | Implies exactness the pipeline doesn't have | Round to what the data supports |
| **Hover-only values** | Unreachable on touch and by keyboard | Data table fallback + direct labels |
| **Unlabeled comparison** ("▲ 8.2%") | vs. what? | Always state the comparison basis |
| **Silent partial data** | Users make decisions on 60% of the truth | Render a partial-data chip |
| **Custom-everything layouts by default** | Outsources IA to users; multiplies support surface | Strong default first |

---

## 14. Dashboard Checklist

- [ ] The dashboard's job (monitor / explore / report / act) is stated and defaults match §1.2
- [ ] ≤ 4 top-line KPI tiles; layout follows the inverted pyramid
- [ ] Every widget answers one question and its title says which
- [ ] Every metric has a definition tooltip (source, filter, cadence)
- [ ] Every delta declares `direction` and colors on good/bad, not up/down
- [ ] Deltas state their comparison basis in words; low-sample deltas suppressed
- [ ] Values use tabular numerals and defensible precision + units
- [ ] Bars start at zero; bars sorted by value; no pie > 5 slices; no dual axes
- [ ] ≤ 8 series per chart; ≤ 4 series direct-labeled instead of a legend
- [ ] Series colors are stable across all widgets and verified colorblind-safe
- [ ] Color is never the only encoding
- [ ] Timezone stated; "data as of" watermark shown; staleness surfaces as a chip
- [ ] Time range, filters, and comparison serialize to the URL
- [ ] Every aggregate drills down to rows; export matches the applied filters
- [ ] Per-widget loading / empty / error / partial / no-permission states implemented
- [ ] Refresh keeps existing data visible (dim + spinner), never a skeleton
- [ ] Loading is staggered in pyramid order; below-fold widgets lazy-load
- [ ] First KPI < 1.0 s; above-fold complete < 2.5 s; in-flight queries cancel on filter change
- [ ] Every chart has an accessible name, a summary sentence, and a data-table fallback
- [ ] Interactive charts are keyboard traversable with announced values
- [ ] `prefers-reduced-motion` honored
- [ ] Mobile stacking order set explicitly; unreadable widgets omitted, not squeezed
- [ ] No gauges, no 3D, no vanity metrics, no widget without a decision attached

---

## References

- Few, S. *Information Dashboard Design* (2nd ed.) — dashboard IA, gauge critique
- Tufte, E. *The Visual Display of Quantitative Information* — data-ink, sparklines
- Cleveland & McGill (1984), "Graphical Perception" — the accuracy ranking behind bar > angle > area
- Munzner, T. *Visualization Analysis and Design* — task-driven encoding choice
- Wilke, C. *Fundamentals of Data Visualization* — palette types, common pitfalls
- WCAG 2.2 — 1.4.1 Use of Color, 1.4.11 Non-text Contrast, 2.1.1 Keyboard
- `dataviz` skill (this repo) — palette validator, mark specs, chart implementation
- [../patterns/layout.md](../patterns/layout.md) · [../patterns/accessibility.md](../patterns/accessibility.md) · [./data-display.md](./data-display.md) · [./states.md](./states.md)

---

*Version: 0.1.0*
