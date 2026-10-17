# Data-Dense Views

> Tables, lists, boards, filters, search, pagination, selection, and inline editing — the decisions and code behind views that show hundreds of records without becoming unusable.

## Table of Contents

- [1. Choosing the Right View](#1-choosing-the-right-view)
- [2. Table Anatomy](#2-table-anatomy)
- [3. Typographic Rules for Data](#3-typographic-rules-for-data)
- [4. Column Design](#4-column-design)
- [5. Sorting](#5-sorting)
- [6. Filtering](#6-filtering)
- [7. Search](#7-search)
- [8. Pagination, Infinite Scroll & Load More](#8-pagination-infinite-scroll--load-more)
- [9. Selection & Bulk Actions](#9-selection--bulk-actions)
- [10. Inline Editing](#10-inline-editing)
- [11. Row Detail: Expand vs Drawer vs Page](#11-row-detail-expand-vs-drawer-vs-page)
- [12. Mobile Strategy](#12-mobile-strategy)
- [13. Performance & Virtualization](#13-performance--virtualization)
- [14. Export](#14-export)
- [15. Accessibility for Data Grids](#15-accessibility-for-data-grids)
- [16. DataTable API Sketch](#16-datatable-api-sketch)
- [17. Failure Modes](#17-failure-modes)
- [References](#references)

---

## 1. Choosing the Right View

The view type is determined by what the user does with the collection, not by how the data is shaped.

| View | Use when | Records shown well | Comparison across records | Avoid when |
|---|---|---|---|---|
| **Table** | Users compare ≥4 attributes, sort, and scan for outliers | 25–100/page | Excellent (aligned columns) | Records have <3 meaningful attributes |
| **List** (rows w/ hierarchy) | One dominant identifier + 2–3 supporting facts; triage flow | 20–50 | Weak | Users need to compare numbers |
| **Card grid** | Visual identity matters (images, avatars, previews) | 12–24 | Poor | >30 items — scanning collapses |
| **Board** (kanban) | Records move through a small set of states, and moving them is the job | 100 across 4–6 columns | Within a column only | States >7, or ordering is meaningless |
| **Timeline / Gantt** | Time position and duration are the point | 30–80 rows | Along one axis | No real duration; instants only → use a table with a time column |
| **Tree** | Genuine parent-child containment (files, org, categories) | 200 with lazy expand | Poor | Relationship is tagging, not containment → use filters |
| **Map** | Location is the primary key to the record | any | Poor | Location is incidental metadata |

**Do:**
- Offer at most **2** view modes for a dataset (e.g. Table + Board), as a segmented control on the right of the toolbar, with the mode in the URL (`?view=board`).
- Default to **table** for anything an admin or operator touches; it is the only view that supports sorting, comparison, and bulk actions simultaneously.

**Don't:**
- Ship a card grid for records with no image. A card of 5 text fields is a table row with worse alignment and 4× the pixels.
- Build a board when the columns aren't a workflow. Grouping by "owner" in a board makes 40 columns.

---

## 2. Table Anatomy

```
┌──────────────────────────────────────────────────────────────────────────┐
│ Runs                                     [Export ▾]  [ New run ]         │ page header
├──────────────────────────────────────────────────────────────────────────┤
│ 🔍 Search runs…   [Status ▾] [Env ▾] [Date ▾]  ⌗ 3 filters  [Save view]  │ filter bar 48px, sticky
├──────────────────────────────────────────────────────────────────────────┤
│ ☑ 12 selected      [Re-run] [Cancel]                    [Delete]  [×]    │ bulk bar (replaces filter bar)
├───┬────────────────┬──────────┬─────────┬───────────┬─────────┬──────────┤
│ ☐ │ Run ▲          │ Status   │ Env     │ Duration  │ Owner   │          │ header 40px, sticky
├───┼────────────────┼──────────┼─────────┼───────────┼─────────┼──────────┤
│ ☐ │ atlas-4192     │ ● Failed │ prod    │     1m 42s│ (K) Kim │      ⋯   │ row 40px
│ ☑ │ atlas-4191     │ ● Passed │ prod    │    12m 03s│ (J) Jo  │      ⋯   │
│ ☐ │ atlas-4190     │ ○ Queued │ staging │         — │ (K) Kim │      ⋯   │
├───┴────────────────┴──────────┴─────────┴───────────┴─────────┴──────────┤
│ 1–50 of 2,417            [‹ Prev]  1  2  3 … 49  [Next ›]     50 / page  │ footer 48px
└──────────────────────────────────────────────────────────────────────────┘
  40   flex, min 180      104        88        96 right   140       48
```

### 2.1 Structural Rules

| Element | Spec | Reason |
|---|---|---|
| Header row | 40px, sticky `top: 0`, opaque background, `z-index: 2` | Column meaning is unrecoverable once scrolled away |
| First column | Sticky left when total column width > container | The entity identifier anchors every other cell |
| Row height | `var(--density-row-h)`, fixed — never content-driven | Variable rows break virtualization and make scanning arrhythmic |
| Row separators | 1px bottom border at 8–10% opacity, or nothing + hover | Zebra striping adds visual noise at ≥8 columns |
| Hover | Full-row background change, 0ms in / 0ms out | Row tracking across 8 columns is the #1 scanning aid |
| Selected row | Accent-subtle background + 2px accent left border | Must be distinguishable from hover *and* from focus |
| Focused cell | 2px accent outline, `outline-offset: -2px` | Keyboard users need a distinct signal from selection |
| Action column | 48px, right-aligned, sticky right if horizontal scroll | Actions must remain reachable when scrolled |

### 2.2 Zebra vs Borderless vs Hover

| Treatment | Best at | Cost |
|---|---|---|
| Hover-only (borderless) | ≤6 columns, ≤25 rows/page | Row tracking fails on wide tables for non-mouse users |
| 1px row borders | Default for 7+ columns | Slight visual density increase; use 8% opacity, not 20% |
| Zebra striping | Print/export, or ≥10 columns with no hover (touch) | Fights with status colors and selection tints |

Pick **one**. Zebra + borders + hover tint simultaneously is three grouping systems competing.

### 2.3 Dense Table CSS

```css
.dt {
  width: 100%;
  border-collapse: separate;      /* required for sticky headers to render borders */
  border-spacing: 0;
  font-size: var(--density-font);
  line-height: var(--density-line);
  font-variant-numeric: tabular-nums;   /* digits share a width -> columns align */
}

.dt thead th {
  position: sticky;
  top: 0;
  z-index: 2;
  height: var(--density-row-h);
  padding: 0 var(--density-pad-x);
  text-align: left;
  font-weight: 500;
  font-size: 12px;
  letter-spacing: 0.01em;
  color: var(--color-text-muted);
  background: var(--color-surface);              /* opaque: rows must not show through */
  border-bottom: 1px solid var(--color-border);
  white-space: nowrap;
  user-select: none;
}

.dt tbody td {
  height: var(--density-row-h);
  padding: 0 var(--density-pad-x);
  border-bottom: 1px solid color-mix(in oklch, var(--color-border) 60%, transparent);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dt tbody tr:hover td { background: var(--color-surface-subtle); }
.dt tbody tr[aria-selected="true"] td { background: var(--color-accent-subtle); }
.dt tbody tr[aria-selected="true"] td:first-child { box-shadow: inset 2px 0 0 var(--color-accent); }
.dt td:focus-visible, .dt th:focus-visible { outline: 2px solid var(--color-accent); outline-offset: -2px; }

/* Numeric + temporal columns right-align so magnitude is comparable at a glance. */
.dt .num, .dt th.num { text-align: right; font-variant-numeric: tabular-nums; }
/* Identifiers/hashes get a mono face and a slightly tighter size. */
.dt .mono { font-family: var(--font-mono); font-size: calc(var(--density-font) - 1px); }

/* Sticky first column when the table scrolls horizontally. */
.dt--pinned td:first-child, .dt--pinned th:first-child {
  position: sticky; left: 0; z-index: 1; background: var(--color-surface);
}
.dt--pinned th:first-child { z-index: 3; }
.dt--pinned td:first-child::after {      /* shadow only while actually scrolled */
  content: ""; position: absolute; inset-block: 0; right: -8px; width: 8px;
  background: linear-gradient(to right, rgb(0 0 0 / 0.06), transparent);
  opacity: var(--dt-scrolled, 0); transition: opacity 120ms;
}

.dt__scroller { overflow: auto; overscroll-behavior-x: contain; scrollbar-gutter: stable; }
```

---

## 3. Typographic Rules for Data

| Content | Alignment | Face | Notes |
|---|---|---|---|
| Names, titles, descriptions | Left | Sans | Truncate with ellipsis + `title` |
| Integers, currency, percentages | **Right** | Sans, `tabular-nums` | Fixed decimals; align decimal points |
| Dates & timestamps | Left (absolute) / Right (relative durations) | Sans, `tabular-nums` | See below |
| IDs, hashes, SKUs, IPs | Left | **Mono**, −1px | Mono makes transposition errors visible |
| Status, category | Left | Sans | Badge or dot + text, never color alone |
| Booleans | Center | — | Icon + `aria-label`; never a bare "true" |
| Counts in a header | Right | `tabular-nums` | — |

**Numbers:**
- Same column ⇒ same decimal precision. `1.5` next to `1.50` next to `2` reads as three different quantities.
- Thousands separators per locale via `Intl.NumberFormat`; never hand-rolled regex.
- Abbreviate only above 5 digits (`24.1k`), and keep the exact value in `title`.
- Zero is `0`, not `-`. Missing is `—` (em dash, muted), not `0`, not `null`, not blank. Blank cells are indistinguishable from a rendering bug.

**Dates:**
- Relative for <7 days (`4m ago`, `3h ago`, `Yesterday`), absolute after (`Mar 14, 2026`). Always put the full ISO-8601 timestamp with timezone in `title`.
- Sortable columns sort by the underlying instant, never the rendered string.
- State the timezone once in the table footer or a column header tooltip ("Times in UTC"), not per cell.

### 3.1 Truncation vs Wrap vs Tooltip

| Situation | Treatment |
|---|---|
| Value is usually short, occasionally long (names) | Single-line ellipsis + native `title` |
| Value is the primary identifier | Ellipsis, and pin the column so it never scrolls away |
| Value is long-form prose (a message body) | Clamp to 2 lines (`-webkit-line-clamp: 2`) and accept a taller fixed row |
| Value is exact and must be copied (IDs, keys) | Truncate the **middle** (`acct_9f3…c21b`) + copy button |
| Value must never be truncated (money, status) | Give the column a `min-width` that fits its widest realistic value |

Never truncate to fewer than ~12 visible characters — `atl…` distinguishes nothing. If a column can't afford 12 characters, drop the column.

---

## 4. Column Design

### 4.1 What Earns a Column

A column earns its width if it is used to **sort**, **filter**, **compare**, or **identify**. Everything else belongs in the detail view.

| Column type | Contents | Width | Notes |
|---|---|---|---|
| Selection | Checkbox | 40px | Only if bulk actions exist |
| Primary identity | Name + optional secondary line (id, path) | `minmax(180px, 1.5fr)` | Links to the record; the only two-line cell allowed |
| Entity/avatar | 20px avatar + name, or avatar stack (max 3 + "+2") | 140–180px | `alt=""`, name is the accessible text |
| Status | Dot/badge + label | 96–120px | Shape or text differentiates, never hue alone |
| Numeric metric | Right-aligned number + unit | 88–120px | Optional inline bar for relative magnitude |
| Derived/computed | e.g. success rate, delta vs prior | 96–120px | Label must say it's derived; show the formula in a header tooltip |
| Timestamp | Relative or absolute | 120–160px | — |
| Actions | Icon buttons (≤2) or `⋯` menu | 48–96px | Sticky right |

**Do:**
- Set `min-width` on every column and let only 1–2 flex. `table-layout: fixed` plus explicit widths prevents the column-jump-on-data-load flicker.
- Cap total columns at **9 visible by default**; put the rest behind a column-visibility menu.
- Order columns: identity → status → the 2–3 attributes users filter on → metrics → time → actions.

**Don't:**
- Put a raw UUID in a visible column. Show a truncated mono form with a copy button, or nothing.
- Render more than 2 icon buttons per row; at 3+, users mis-click. Use `⋯`.

### 4.2 Status Cells

```tsx
// Color is redundant, never load-bearing: dot shape/label carries the meaning.
const STATUS = {
  passed:  { label: "Passed",  tone: "success", glyph: "●" },
  failed:  { label: "Failed",  tone: "danger",  glyph: "●" },
  queued:  { label: "Queued",  tone: "neutral", glyph: "○" },
  running: { label: "Running", tone: "info",    glyph: "◐" },
} as const;

<span className={`status status--${STATUS[s].tone}`}>
  <span aria-hidden>{STATUS[s].glyph}</span> {STATUS[s].label}
</span>
```

### 4.3 Column Visibility, Reorder, Resize

| Feature | Build it when | Persistence |
|---|---|---|
| Visibility toggle | >9 candidate columns | Per user + per view, server-side |
| Reorder (drag) | Users have genuinely different jobs on the same table | Per user + per view |
| Resize (drag edge) | Text columns whose ideal width varies by tenant | Per user; store px, clamp to `min-width` |
| Pin/unpin column | Horizontal scroll exists | Per user |

Every one of these must have a **"Reset to default"** item in the column menu. Users *will* drag a column to 12px and need a way out.

---

## 5. Sorting

| Convention | Spec |
|---|---|
| Affordance | Header is a `<button>` filling the cell; arrow appears on hover at 40% opacity, 100% when active |
| Cycle | asc → desc → **none** (back to default sort) for optional sorts; asc ⇄ desc only when a sort is mandatory |
| Default direction | Text → ascending (A–Z). Numbers, dates, counts → **descending** (biggest/newest first) |
| Indicator | `▲`/`▼` immediately after the label; plus a small ordinal (`1`,`2`) for multi-sort |
| Multi-sort | Shift-click adds a level; cap at 3; show applied sorts as removable chips near the filter bar |
| URL | `?sort=-started_at,name` — `-` prefix = descending, comma-separated priority |
| Accessibility | `aria-sort="ascending|descending|none"` on the `<th>`; announce the change in a live region: "Sorted by Started, descending" |
| Server threshold | Sort server-side once the dataset exceeds one page — client-sorting page 1 of 49 silently sorts the wrong set |

**Do:** keep the row that was focused before sorting in view after re-sort by scrolling it back into position; otherwise the user loses their place.
**Don't:** sort on a column whose rendered value differs from its sort key without saying so (e.g. sorting "Owner" by user ID). Sort by what's displayed, or rename the column.

---

## 6. Filtering

### 6.1 Choosing a Filter Mechanism

| Mechanism | Use when | Filters | Discoverability | Cost |
|---|---|---|---|---|
| **Inline filter bar** (dropdown per filter) | 2–5 common filters | ≤5 | High | Runs out of horizontal room fast |
| **Filter panel** (button → popover/drawer) | 6–15 filters, applied in batches | 6–15 | Medium | Extra click; needs an applied-summary |
| **Faceted sidebar** (checkbox lists + counts) | Browsing/exploration, values have counts | any | Highest | 240px of permanent width |
| **Query language** (`status:failed env:prod`) | Power users, arbitrary combinations | unbounded | Low without help | Needs autocomplete, docs, and a builder fallback |
| **Column filters** (per-header) | Spreadsheet-mental-model users | = columns | Medium | Applied state is easy to lose track of |

Most SaaS tables want: **inline bar for the top 3 filters + a "More filters" panel + always-visible applied-filter chips**.

### 6.2 Filter Bar (tsx)

```tsx
export function FilterBar({ state, onChange, facets }: FilterBarProps) {
  const applied = countApplied(state);
  return (
    <div className="sticky top-0 z-10 flex items-center gap-2 border-b bg-surface px-4 py-2">
      <SearchInput
        value={state.q}
        onChange={q => onChange({ ...state, q, page: 1 })}  // any filter change resets to page 1
        placeholder="Search runs…"
        debounceMs={300}
        aria-label="Search runs"
      />

      <FacetSelect label="Status" multiple options={facets.status}
        value={state.status} onChange={status => onChange({ ...state, status, page: 1 })} />
      <FacetSelect label="Environment" multiple options={facets.env}
        value={state.env} onChange={env => onChange({ ...state, env, page: 1 })} />
      <DateRangeSelect label="Started" value={state.range}
        onChange={range => onChange({ ...state, range, page: 1 })}
        presets={["Last 24h", "Last 7d", "Last 30d", "Custom"]} />

      <FilterPanelTrigger count={applied - visibleCount(state)} />

      {applied > 0 && (
        <button className="text-sm text-muted underline-offset-2 hover:underline"
                onClick={() => onChange(EMPTY_STATE)}>
          Clear all
        </button>
      )}

      <div className="ml-auto flex items-center gap-2">
        <SavedViewMenu current={state} />
        <ViewModeToggle value={state.view} onChange={view => onChange({ ...state, view })} />
      </div>

      {/* Applied filters are restated as removable chips so state is never invisible. */}
      {applied > 0 && (
        <ul className="basis-full flex flex-wrap gap-1.5 pt-2" aria-label="Applied filters">
          {toChips(state).map(c => (
            <li key={c.key}>
              <button className="inline-flex h-6 items-center gap-1 rounded-full border px-2 text-xs"
                      onClick={() => onChange(c.remove(state))}>
                <span className="text-muted">{c.field}:</span>{c.value}
                <span aria-hidden>×</span>
                <span className="sr-only">Remove filter {c.field} {c.value}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

### 6.3 Rules

**Do:**
- **Encode every filter in the URL.** A filtered view that can't be shared, bookmarked, or reached by the back button is half a feature. (See [./app-shell.md](./app-shell.md) §7.)
- Show an applied-filter summary as chips *and* update the result count: "247 results · 3 filters".
- Reset `page` to 1 on any filter change, and announce the new count politely.
- Show facet counts (`Failed 42`) when they're cheap to compute; disable (don't hide) zero-count options so the vocabulary stays stable.
- Debounce free-text 300ms; apply select/checkbox filters immediately (0ms) — the user already committed.

**Don't:**
- Auto-apply a *panel* of filters on each keystroke. Panels get an explicit **Apply** (with the pending count on the button) so users can compose a query; inline controls apply instantly.
- Hide the "Clear all" affordance. Being stuck in a filter state with zero results and no exit is the single most common data-view dead end.
- Let a filter silently drop when its value disappears from the dataset — keep the chip and mark it "no longer available".

### 6.4 Saved Views

| Property | Spec |
|---|---|
| Contents | filters + sort + visible/ordered columns + density + view mode |
| Scope | Personal by default; "Share with team" as an explicit action |
| URL | `?view=view_9fa2` resolves server-side to the full state, then rewrites to the expanded URL so it stays editable |
| Editing | "Save" vs "Save as new" — never silently mutate a shared view |
| Default | Users can set one default per table; falls back to system default |
| Dirty state | Show "Modified" next to the view name with Reset / Save actions |

---

## 7. Search

| Type | Scope | Trigger | Latency target |
|---|---|---|---|
| **Global** (⌘K) | Everything: records, settings, actions, docs | Instant, debounce 150ms | <200ms p95 to first result |
| **Scoped** (in-view) | Current collection only | Debounce 300ms | <300ms p95 |
| **Query builder** | Current collection, structured | Explicit submit | any |

**Do:**
- Scope the input's placeholder to say what it searches: "Search runs…" not "Search".
- Highlight matched substrings in results with `<mark>`, cap at 3 highlights per field.
- Rank: exact ID match → prefix match on name → substring on name → match in secondary fields. Show *why* something matched when it matched a secondary field ("matched: description").
- Show recent searches (max 5) and, for global search, recent records on focus with an empty query — an empty dropdown is a wasted affordance.
- Keep the query in the URL (`?q=`) with `replaceState` while typing, `pushState` on submit/selection.
- Handle the race: discard responses whose request sequence number is older than the latest (`AbortController` per keystroke).

**Don't:**
- Search on every keystroke without a debounce; at 300ms you cut ~70% of requests versus 0ms with no perceptible lag.
- Clear the results area while loading. Dim the existing results to 60% and show a 2px top progress bar; blanking causes visible thrash on fast connections.
- Require exact case or full tokens. Case-insensitive substring is the floor.

**Empty result copy** must state the query, the scope, and offer a widening action: *"No runs match **atlas-99** with 3 filters applied. [Clear filters] or [Search all projects]."*

> Empty/error/loading state design in depth: [./states.md](./states.md).

---

## 8. Pagination, Infinite Scroll & Load More

| Approach | Deep-link | Back button | Reachable footer | "Where am I" | Best for |
|---|---|---|---|---|---|
| **Numbered pagination** | Yes (`?page=3`) | Correct | Yes | Exact (`1–50 of 2,417`) | Admin tables, anything with bulk ops or exports |
| **Load more** button | Partial (`?limit=150`) | Usually correct | Yes | Approximate | Feeds, logs, medium lists |
| **Infinite scroll** | No (without effort) | Broken by default | **No** | None | Consumer feeds, image walls |
| **Cursor + virtual scroll** | Via cursor param | Needs restore work | N/A (no footer) | Position only | Logs, event streams, >100k rows |

**Default to numbered pagination for application tables.** Reasons, concretely: bulk selection needs a bounded set; export needs a defined scope; support needs "page 3, row 12"; and infinite scroll makes the footer (settings, per-page, totals) unreachable.

**Rules:**
- Page sizes: **25 / 50 / 100** (+250 only if rows are ≤4 columns). Persist the choice per user per table.
- Show `1–50 of 2,417`. If an exact count is too expensive, show `1–50 of 2,400+` and say so — never show a fake precise number.
- Keep the pagination control's position fixed as the page count changes (don't let it jump between 5 and 9 page chips); use `1 2 3 … 49`.
- Changing page scrolls the **table scroller** to top, not the window, and moves focus to the table so keyboard users don't restart at the page top.
- Infinite scroll, if used: sentinel at `rootMargin: 600px`, an explicit **Load more** fallback button for keyboard/screen-reader users, `aria-live` announcing "50 more loaded, 150 total", and scroll-position restore on back.

---

## 9. Selection & Bulk Actions

```
┌───┬────────────────┬──────────┬────────────────────────────────┐
│ ☑ │ ...            │          │   ← header checkbox: indeterminate when partial
└───┴────────────────┴──────────┴────────────────────────────────┘
      ┌──────────────────────────────────────────────────────┐
      │ ☑ 50 selected on this page.  Select all 2,417 →      │  banner row under header
      └──────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────┐
│  12 selected   [Re-run]  [Cancel]  [Move ▾]      [Delete]  × │  sticky bottom, 56px
└──────────────────────────────────────────────────────────────┘
```

| Rule | Spec |
|---|---|
| Checkbox column | 40px, first column, `aria-label="Select run atlas-4192"` per row |
| Header checkbox | Selects/deselects **the current page only**; `indeterminate` when partial |
| Select-all-across-pages | Never implicit. Offer it as a second, explicit step in a banner, and label the count exactly |
| Range select | Shift-click selects the contiguous range from the last clicked row |
| Persistence | Selection survives sort and page change; it is **cleared** by any filter or search change (the underlying set changed) — say so: "Selection cleared because filters changed" |
| Bulk bar | Sticky bottom, 56px, appears with a 120ms slide; contains the count, ≤4 actions, destructive last and visually separated, and an `×` to clear |
| Destructive bulk op | Typed confirmation when count >10 or the action is irreversible: type the count or the resource name |
| Partial failure | Never a bare "Done". Report `9 of 12 succeeded` with a list of failures and a **Retry failed** action |
| Progress | >2s ⇒ progress with a count (`Deleting 47 of 200…`) and a Cancel that actually cancels |

**Do:** disable, don't hide, bulk actions the current selection can't perform, and put the reason in a tooltip ("3 selected runs are still running").
**Don't:** make "select all" ambiguous. `Select all` meaning "all 2,417 across pages" without a confirm is how people delete a production dataset.

---

## 10. Inline Editing

| Use inline editing when | Use a form/drawer instead when |
|---|---|
| 1–3 fields per row change frequently | Edits need validation across fields |
| The value is self-validating (enum, boolean, short text) | The edit has side effects (re-provisioning, billing) |
| Users edit many rows in a session | Edits are rare and consequential |

**Mechanics:**
- Affordance: cell shows a subtle edit glyph on row hover, or the whole cell is a click target with a 1px border on hover. A cell that's editable must never look identical to one that isn't.
- Enter edit: click, `Enter`, or `F2` on the focused cell. Exit: `Enter` commits, `Esc` reverts, `Tab` commits and moves to the next editable cell.
- Save model: **optimistic** with immediate visual commit, a 250ms inline spinner in the cell, and on failure revert the value + show an inline error + a toast with **Retry**. Never leave the user's typed value discarded silently.
- Show the pending state per-cell, not per-row — a row-level spinner blocks scanning.
- Concurrency: if the server returns a newer version, show a conflict inline ("Changed by Jo 2m ago — [Keep mine] [Use theirs]"), not a silent overwrite.
- Never inline-edit a value that other rows' computed columns depend on without recomputing them visibly.

---

## 11. Row Detail: Expand vs Drawer vs Page

| Pattern | Use when | Deep-link | Cost |
|---|---|---|---|
| **Expandable row** | Detail is ≤6 fields or a small nested table, and comparing two records' details matters | `?expanded=id` (rarely worth it) | Breaks fixed row height ⇒ no virtualization |
| **Detail drawer** (right, 480–640px) | Users inspect many records in sequence and must keep list context | `?peek=id` — required | Cramped for anything with tabs |
| **Detail page** (route) | Detail is rich, has its own actions/tabs, or is shared externally | `/runs/:id` — natural | Loses list context; needs prev/next |

**Do:**
- In a drawer, provide `↑`/`↓` (or `j`/`k`) to move to the previous/next row *without closing*, and keep the list's selection highlight in sync.
- Give the drawer a "Open full page ↗" link — it's the escape hatch when the drawer isn't enough.
- Return focus to the originating row when a drawer or expanded row closes.

**Don't:** use all three in one table. Pick one detail affordance so clicking a row has one meaning.

> Drawer/modal focus trapping and dismissal rules: [./overlays.md](./overlays.md).

---

## 12. Mobile Strategy

Tables do not survive <768px unchanged. Choose one strategy per table and state it in the spec.

| Strategy | How | Use when |
|---|---|---|
| **Card collapse** | Each row becomes a card: identity as title, 2–3 priority fields as label/value pairs, actions in `⋯` | Rows are read, tapped, and acted on individually |
| **Priority columns** | Keep 2–3 columns (identity + status + one metric), hide the rest; tap opens detail | Users scan for a specific record |
| **Horizontal scroll + pinned first column** | Full table in a `overflow-x: auto` scroller, identity column `position: sticky; left: 0` | Comparison genuinely matters and the audience is technical |

```css
@media (max-width: 767px) {
  .dt--cards thead { display: none; }
  .dt--cards tr {
    display: grid; grid-template-columns: auto 1fr; gap: 4px 12px;
    padding: 12px; border-bottom: 1px solid var(--color-border);
  }
  .dt--cards td { display: contents; height: auto; white-space: normal; }
  .dt--cards td::before { content: attr(data-label); color: var(--color-text-muted); font-size: 12px; }
  .dt--cards td[data-primary]::before { content: none; }
  .dt--cards td[data-primary] { grid-column: 1 / -1; font-weight: 600; font-size: 15px; }
}
```

**Do:** keep sort and filter available on mobile — via a bottom sheet triggered by a "Sort & filter (3)" button. Dropping filtering on mobile makes long lists unusable.
**Don't:** shrink font below 13px or targets below 44px to preserve columns. Drop columns instead.

---

## 13. Performance & Virtualization

| Threshold | Action |
|---|---|
| >100 rows in the response | Paginate server-side; stop returning the full collection |
| >1,000 total records | Server-side sort **and** filter — client-side is now wrong, not just slow |
| >200 rows rendered simultaneously | Consider virtualization |
| >500 rows rendered simultaneously | Virtualize (row recycling); DOM nodes past this cost noticeable scroll jank |
| >10 columns × 500 rows | Virtualize both axes, or reduce columns |

**Virtualization is a cost, not a feature.** It requires fixed row heights, breaks browser find-in-page (`⌘F`), complicates screen-reader row counts, and breaks naive "select all visible". Prefer pagination; virtualize only for genuinely unbounded streams (logs, events, time series).

If you virtualize:
- Fixed `--density-row-h`; measure-and-cache only if rows truly vary.
- Overscan 5–10 rows so fast scrolling doesn't show blanks.
- Set `aria-rowcount` to the *total*, and `aria-rowindex` on each rendered row, so assistive tech reports "row 4,201 of 90,000" correctly.
- Provide an in-table search since `⌘F` no longer works, and say so in the empty-ish affordance.

**Loading:**
- Skeleton rows: render exactly the page size, capped at **10** — 50 shimmering rows is visual noise, and the count itself implies a promise.
- Keep column widths fixed during skeleton→data swap so nothing reflows.
- Subsequent page loads: keep old rows at 60% opacity + 2px top progress bar rather than swapping to skeletons; a full skeleton flash on every page turn reads as a slower app than it is.
- Target: interaction → first painted row change ≤ **200ms** for cached/client ops, ≤ **500ms** p95 for server round-trips; beyond 500ms show the progress indicator.

> Perf budgets and measurement: [../eval/rubrics/performance-budget.md](../../eval/rubrics/performance-budget.md).

---

## 14. Export

| Rule | Spec |
|---|---|
| Scope | Offer explicitly: **Selected rows** / **Current filtered view** / **All records**. Default to the current filtered view and label it with the count |
| Columns | Export visible columns by default; offer "all columns" |
| Formats | CSV (default), JSON for API-shaped data, XLSX only if finance is the audience |
| Values | Export raw values (ISO timestamps, unrounded numbers, full IDs), not display strings |
| CSV safety | Prefix `=`, `+`, `-`, `@` leading cells with `'` to prevent formula injection in Excel/Sheets |
| Async | >5,000 rows ⇒ generate server-side, notify with a download link; don't hold the tab hostage |
| Feedback | Toast with the filename and row count on success; a real error message on failure |

---

## 15. Accessibility for Data Grids

### 15.1 Native Table vs `role="grid"`

| Choose | When | Keyboard model |
|---|---|---|
| Native `<table>` (no ARIA grid role) | Read-mostly data, links and buttons in cells | Normal tab order through interactive elements |
| `role="grid"` | Cell-level navigation, inline editing, spreadsheet behavior | **One tab stop** for the grid; arrows move a roving `tabindex` |

Do not add `role="grid"` to a table you haven't implemented arrow-key navigation for — you'll remove the semantics screen readers already handled correctly and give nothing back.

### 15.2 Requirements

```html
<table class="dt" aria-labelledby="runs-heading" aria-rowcount="2417">
  <caption class="sr-only">Runs, sorted by started time descending, 3 filters applied</caption>
  <thead>
    <tr>
      <th scope="col"><input type="checkbox" aria-label="Select all runs on this page"></th>
      <th scope="col" aria-sort="descending">
        <button type="button">Started <span aria-hidden>▼</span></button>
      </th>
      <th scope="col">Status</th>
    </tr>
  </thead>
  <tbody>
    <tr aria-rowindex="1" aria-selected="false">
      <td><input type="checkbox" aria-label="Select run atlas-4192"></td>
      <th scope="row"><a href="/runs/atlas-4192">atlas-4192</a></th>
      <td><span class="status status--danger">● Failed</span></td>
    </tr>
  </tbody>
</table>

<!-- Announce every asynchronous change to the result set. -->
<div aria-live="polite" class="sr-only" id="dt-status">
  247 results, 3 filters applied. Sorted by Started, descending.
</div>
```

| Requirement | Detail |
|---|---|
| Row header | The identity cell is `<th scope="row">` so screen readers announce it as context for every other cell |
| Sort state | `aria-sort` on the active `<th>` only; announce changes in the polite live region |
| Selection | `aria-selected` on `<tr>` (grid role) or rely on the checkbox's own state (native table); announce "12 of 50 selected" |
| Result count | Announced politely after filter/search/page change — never assertively (it would interrupt typing) |
| Keyboard (grid role) | `←↑→↓` cells, `Home`/`End` row ends, `Ctrl+Home`/`Ctrl+End` grid ends, `PageUp`/`PageDown` viewport, `Space` toggle selection, `Shift+Space` select row, `Enter`/`F2` edit |
| Focus after action | Deleting a row moves focus to the next row (or the table) — never to `<body>` |
| Truncation | A truncated cell must expose the full value to AT (`title` + the untruncated text in the accessible name) |
| Contrast | Status colors, muted timestamps, and zebra stripes all ≥4.5:1 against their background; check in compact density |
| Color independence | Status = glyph + label + color, never color alone |
| Reduced motion | Skeleton shimmer and bulk-bar slide respect `prefers-reduced-motion` |

> Full WCAG criteria and audit procedure: [../patterns/accessibility.md](../patterns/accessibility.md) and [../eval/rubrics/accessibility-audit.md](../../eval/rubrics/accessibility-audit.md).

### Section checklist

- [ ] View type justified by user task, not data shape
- [ ] `tabular-nums` on all numeric columns; numerics right-aligned, text left
- [ ] Every column has a `min-width`; ≤9 visible by default; extras behind a menu
- [ ] Missing = `—`, zero = `0`; consistent decimal precision per column
- [ ] Sticky header; sticky identity column when horizontally scrolling
- [ ] Filters, sort, page, search, selected row all URL-encoded
- [ ] Applied-filter chips + result count + "Clear all" always visible
- [ ] Pagination numbered with exact-or-honest totals; page size persisted
- [ ] Select-all-across-pages is an explicit second step; bulk bar sticky with count
- [ ] Server-side sort/filter above 1,000 records
- [ ] Skeleton rows ≤10; no column reflow on data arrival
- [ ] Mobile strategy chosen (cards / priority columns / pinned scroll) and filters still reachable
- [ ] `aria-sort`, `<th scope="row">`, live-region announcements, focus-after-delete verified

---

## 16. DataTable API Sketch

```ts
type SortDir = "asc" | "desc";

interface ColumnDef<T> {
  id: string;
  header: string;
  /** Cell renderer. Keep it pure and cheap — it runs per visible row on every scroll frame. */
  cell: (row: T) => React.ReactNode;
  /** Value used for sorting/exporting when it differs from the rendered node. */
  value?: (row: T) => string | number | Date | null;

  align?: "left" | "right" | "center";     // default: "right" for numeric, else "left"
  width?: number;                          // px, initial; user resize overrides
  minWidth?: number;                       // px, hard floor — default 80
  maxWidth?: number;
  flex?: number;                           // share of leftover width; default 0

  sortable?: boolean;
  sortKey?: string;                        // server-side sort field; defaults to id
  pinned?: "left" | "right";
  hideable?: boolean;                      // default true; identity column false
  defaultHidden?: boolean;
  truncate?: "end" | "middle" | "clamp-2" | "none";  // default "end"
  exportValue?: (row: T) => string;        // raw value for CSV; defaults to value()
  headerTooltip?: string;                  // required for derived/computed columns
}

interface ViewState {
  q: string;
  filters: Record<string, string[] | { from: string; to: string }>;
  sort: Array<{ id: string; dir: SortDir }>;   // max 3
  page: number;                                 // 1-based
  pageSize: 25 | 50 | 100 | 250;
  columns: { order: string[]; hidden: string[]; widths: Record<string, number> };
  density: "compact" | "comfortable" | "spacious";
  view: "table" | "board";
  peek?: string;                                // open detail drawer for this row id
}

interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  rows: T[];
  rowId: (row: T) => string;

  /** Single source of truth; the host serializes this to the URL. Never keep a private copy. */
  state: ViewState;
  onStateChange: (next: ViewState) => void;

  /** Server-driven when provided; omit only for datasets that will never exceed 1,000 rows. */
  totalRows?: number;
  totalIsApproximate?: boolean;

  status: "idle" | "loading" | "refreshing" | "error";
  error?: { message: string; retry: () => void };
  emptyState: React.ReactNode;               // must differ for "no data" vs "no matches"

  selection?: {
    mode: "none" | "single" | "multi";
    selected: Set<string>;
    allAcrossPages: boolean;
    onChange: (selected: Set<string>, allAcrossPages: boolean) => void;
    actions: BulkAction<T>[];                // disabled+reason, never hidden
  };

  onRowActivate?: (row: T) => void;          // click / Enter — one meaning only
  rowHref?: (row: T) => string;              // preferred: makes rows real links (⌘-click, middle-click)
  editable?: { cell: (row: T, columnId: string) => boolean;
               onCommit: (row: T, columnId: string, value: unknown) => Promise<void> };

  virtualize?: boolean;                      // default false; only for unbounded streams
  stickyHeader?: boolean;                    // default true
  skeletonRows?: number;                     // default min(pageSize, 10)
  "aria-labelledby": string;                 // required
}
```

**Design notes baked into this interface:**
- `state`/`onStateChange` is a single controlled object so the URL can be the source of truth (§6.3). A table with internal filter state cannot be deep-linked.
- `rowHref` over `onRowActivate` wherever possible: real anchors give ⌘-click, middle-click, right-click → "Open in new tab", and keyboard activation for free.
- `totalIsApproximate` exists because pretending to know an exact count you estimated is worse than admitting it.
- `emptyState` is required and must distinguish "you have no runs yet" (onboarding, primary CTA) from "no runs match these filters" (clear-filters CTA).
- Bulk `actions` carry a disabled reason; hiding actions makes capability undiscoverable.

---

## 17. Failure Modes

| Failure | Symptom | Fix |
|---|---|---|
| Client-side sort on paginated data | Sorting "reorders" only the 50 visible rows; the top result is wrong | Sort server-side once `totalRows > pageSize` |
| Filters not in URL | Back button loses the view; nobody can share a query | Serialize to the query string; `pushState` on apply |
| Column jitter | Columns resize as data loads or pages change | `table-layout: fixed` + explicit widths + `min-width` |
| Proportional numerals | Numbers in a column visually misalign | `font-variant-numeric: tabular-nums` |
| Blank vs zero ambiguity | Empty cell could be 0, null, or a bug | `—` for missing, `0` for zero, always |
| Ambiguous select-all | Header checkbox silently means "all 2,417" | Page-scope by default; across-pages is an explicit banner action |
| Silent bulk partial failure | "Done" toast after 3 of 12 failed | Report per-item results + Retry failed |
| Truncation without recovery | `atl…` with no tooltip, no copy, no detail link | `title` + middle-truncate IDs + copy button |
| Infinite scroll over a footer | Per-page control, totals, and pagination unreachable | Numbered pagination, or move footer content into the toolbar |
| Skeleton flash on every page turn | App feels slower than it is | Dim existing rows + top progress bar for refetches |
| Virtualized without need | `⌘F` broken, AT row counts wrong, for 300 rows | Paginate instead; virtualize above ~500 rendered rows |
| Color-only status | Red/green dots, unlabeled | Glyph + label + color |
| Row click ambiguity | Row click navigates *and* has 4 in-row links/buttons | One row-activation meaning; stop propagation on in-cell controls |
| Filter dead end | 0 results, no visible filters, no clear action | Chips + count + "Clear all" always present |
| Export of display strings | CSV contains "4m ago" and "24.1k" | Export raw values; ISO timestamps; guard CSV formula injection |

---

## References

- [./app-shell.md](./app-shell.md) — shell archetypes, URL-as-state, density tokens, sticky mechanics
- [./states.md](./states.md) — empty, loading, error, and partial-failure states
- [./forms.md](./forms.md) — validation, save models, inline-edit conventions
- [./overlays.md](./overlays.md) — detail drawers, modals, confirmation for destructive bulk ops
- [./dashboards.md](./dashboards.md) — metric tiles, charts, and summary rows above tables
- [./keyboard-and-power-users.md](./keyboard-and-power-users.md) — grid keyboard model, `j`/`k` traversal, ⌘K
- [./component-api-design.md](./component-api-design.md) — controlled-state and prop-design conventions
- [./elegance-playbook.md](./elegance-playbook.md) — restraint heuristics for dense UI
- [./exemplars.md](./exemplars.md) — annotated tables from shipped products
- [../patterns/components.md](../patterns/components.md) — badges, checkboxes, menus, button hierarchy
- [../patterns/interaction.md](../patterns/interaction.md) — debounce, hover, and motion timings
- [../patterns/responsive.md](../patterns/responsive.md) — breakpoints and touch targets
- [../patterns/accessibility.md](../patterns/accessibility.md) — ARIA grid, live regions, focus management
- [../design-tokens.md](../design-tokens.md) — density and color token definitions
- [../eval/rubrics/performance-budget.md](../../eval/rubrics/performance-budget.md) — latency budgets for data views
- [../eval/rubrics/accessibility-audit.md](../../eval/rubrics/accessibility-audit.md) — audit procedure for data grids

---

*Version: 0.1.0*
