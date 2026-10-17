# Worked Example: Deployment Ops Console

> End-to-end application UI design — brief through diagnostic pass — for a deployment console. Demonstrates the sequence in [app/index.md](app/index.md) applied to a real, dense, multi-screen product.

## Table of Contents

- [1. The Brief](#1-the-brief)
- [2. Object & Permission Model](#2-object--permission-model)
- [3. Screen Inventory & IA](#3-screen-inventory--ia)
- [4. Shell Selection](#4-shell-selection)
- [5. State Matrix Before Layout](#5-state-matrix-before-layout)
- [6. Screen 1: Deployments Index](#6-screen-1-deployments-index)
- [7. Screen 2: Deployment Detail](#7-screen-2-deployment-detail)
- [8. Screen 3: Service Health Dashboard](#8-screen-3-service-health-dashboard)
- [9. Tokens & Component Layer](#9-tokens--component-layer)
- [10. Keyboard & Accessibility Pass](#10-keyboard--accessibility-pass)
- [11. Diagnostic Pass & Score](#11-diagnostic-pass--score)
- [12. What the First Draft Got Wrong](#12-what-the-first-draft-got-wrong)
- [References](#references)

---

## 1. The Brief

> "We run about 40 services across 3 environments. Engineers need to see what's deployed, roll back a bad release fast, and check whether a service is healthy. Today it's kubectl and a Slack channel."

**Extracted facts:**

| Dimension | Value |
|-----------|-------|
| Primary actor | Platform/product engineer, technical, daily use |
| Secondary actor | On-call responder (same person, different urgency) |
| Tertiary actor | Engineering manager, weekly, read-only |
| Top task 1 | "Is my service deployed, and which version?" — many times daily |
| Top task 2 | "Roll back this deploy" — rare, urgent, high-stakes |
| Top task 3 | "Why is this service unhealthy?" — during incidents |
| Data scale | ~40 services × 3 envs; ~200 deployments/week; logs unbounded |
| Constraint | Users live in a terminal; keyboard expectations are high |
| Constraint | Incident use means the UI must work at 3am on a laptop in a bright room |

**Design implications, stated before any pixels:**

1. Task 1 is high-frequency and low-stakes → optimize for *glanceability and density*. It must be answerable without clicking.
2. Task 2 is low-frequency and irreversible-ish → optimize for *confidence and confirmation*, not speed. Undo is not available (a rollback is itself a deploy), so this is one of the rare cases where a type-to-confirm is justified.
3. Task 3 is exploratory under stress → optimize for *drill-down* and against modal interruption.
4. Bright-room, 3am use → high contrast is a functional requirement, not a compliance checkbox. Rules out a low-contrast dark-only aesthetic.

> Brief extraction method: [references/process/brief-interpretation.md](process/brief-interpretation.md).

---

## 2. Object & Permission Model

```
Organization
└── Environment (production | staging | dev)
    └── Service (40)
        ├── Deployment (many, ordered, immutable)
        │   ├── Build (sha, image, author, duration)
        │   └── Log stream
        └── Health (status, replicas, error rate, latency)
```

| Action | Engineer | On-call | Manager |
|--------|----------|---------|---------|
| View deployments, health, logs | ✅ | ✅ | ✅ |
| Deploy to dev/staging | ✅ | ✅ | ❌ |
| Deploy to production | ✅ (own services) | ✅ (any) | ❌ |
| Roll back production | ✅ (own services) | ✅ (any) | ❌ |
| Edit service config | ✅ (own services) | ❌ | ❌ |

**Permission design decision:** where a manager lacks an action, the control is *shown and disabled with an explanation* rather than hidden. Reason: hiding creates the "is this product broken or am I not allowed?" ambiguity, and managers reviewing a screen with an engineer need to see the same interface.

> Hide vs disable vs explain decision rule: [app/states.md](app/states.md) §6.

---

## 3. Screen Inventory & IA

| # | Screen | Archetype | URL |
|---|--------|-----------|-----|
| 1 | Deployments index | Index / list | `/:env/deployments?service=&status=&author=&page=` |
| 2 | Deployment detail | Record detail | `/:env/deployments/:id` (tabs: `?tab=logs\|diff\|events`) |
| 3 | Services index | Index / list | `/:env/services?q=&status=` |
| 4 | Service detail | Record detail + dashboard | `/:env/services/:name` |
| 5 | Health dashboard | Dashboard | `/:env/health?range=24h` |
| 6 | Settings | Settings | `/settings/{profile,org,tokens,notifications}` |

**Navigation tree** — 4 top-level destinations, environment as a switcher rather than a nav item:

```
[env switcher: production ▾]
  Deployments
  Services
  Health
  Settings
```

**Why environment is a switcher, not nav:** it is a *scope*, not a destination. Every screen exists in all three environments. Making it a switcher keeps the nav at 4 items and makes the current scope permanently visible — which matters because deploying to the wrong environment is the catastrophic error this product must prevent.

**URL rule:** every filter, sort, tab, page, and open panel is in the URL. Reason: engineers paste links into incident channels; a link that doesn't reproduce the sender's view is worse than useless.

> Shell and IA options: [app/app-shell.md](app/app-shell.md).

---

## 4. Shell Selection

**Chosen:** fixed left sidebar (240px, collapsible to a 56px icon rail), persistent top bar carrying the environment switcher and global search.

| Considered | Rejected because |
|------------|------------------|
| Top-nav only | 4 destinations fit, but there is no good home for a persistent environment scope indicator |
| Dual sidebar | Only 4 destinations; a second rail would be empty |
| Three-pane list-detail as the shell | Correct for the deployments screen specifically, not for the whole app |

**Environment as an unmissable scope:** production gets a 3px top border in the danger color and the switcher pill rendered in the danger tone. Staging and dev are neutral.

```
┌──────────────────────────────────────────────────────────────┐
│ ▔▔▔▔▔▔▔▔▔▔▔▔▔▔ 3px production accent ▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔ │
│ ◆ Helm     [production ▾]        [⌘K search]        [KB ▾]   │  48px
├────────────┬─────────────────────────────────────────────────┤
│ Deployments│  Deployments                    [ Deploy ]      │  page header
│ Services   │  ─────────────────────────────────────────────  │
│ Health     │  [search] [service ▾][status ▾][author ▾]  ⌗12  │  filter bar 44px
│ Settings   │  ─────────────────────────────────────────────  │
│            │  ● api-gateway    v2.4.1  prod  2m   kb  ⋯      │  36px rows
│            │  ● billing        v1.9.0  prod  14m  ma  ⋯      │
│  ‹ collapse│  ✕ search-idx     v3.1.2  prod  1h   kb  ⋯      │
└────────────┴─────────────────────────────────────────────────┘
```

Chrome audit at 1440×900: sidebar 240 + topbar 48 = ~19% of viewport area. Under the 25% ceiling.

**Responsive collapse:** ≥1280px full sidebar · 1024-1279px icon rail · <1024px sidebar becomes an overlay drawer, filter bar collapses into a single "Filters (3)" button, table switches to the priority-column card layout.

---

## 5. State Matrix Before Layout

Written for the deployments index *before* drawing the table — and it changed the design twice.

| State | Trigger | User sees | Action offered |
|-------|---------|-----------|----------------|
| Populated | Deployments exist | Table | Filter, sort, open, roll back |
| Empty — first run | No deployments ever in this env | "No deployments in staging yet." + how to deploy + link to docs | Deploy, switch env |
| Empty — filtered | Filters exclude everything | "No deployments match these filters." + the applied filter chips | Clear filters (single click) |
| Loading — initial | First fetch | 12 skeleton rows matching final row height | — |
| Loading — more | Pagination | Inline row-height skeletons at the bottom | — |
| Refreshing | Poll/refetch | Existing rows stay, subtle top progress bar, timestamp dims | — |
| New data available | Poll found newer rows | Non-intrusive pill: "3 new deployments — show" | Show |
| Error — fetch | API 5xx | Inline panel: what failed, retry button, error id | Retry, copy error id |
| Error — permission | 403 | "You don't have access to production deployments." + who to ask | Request access, switch env |
| Not found | Bad env/service in URL | "No environment named `prod-eu`." + valid list | Go to production |
| Degraded | Health API down, deploy API up | Rows render; health column shows "—" with a tooltip | Dismiss |
| Rolling back | Mutation in flight | Row enters `rolling back` state with a progress indicator; row is not removed | Cancel if supported |

**Two design changes this table forced:**

1. The "new data available" state killed the original plan to auto-refresh the table. Rows shifting under a reading user during an incident is actively harmful. Poll, but let the user pull.
2. The degraded state forced health to be a *separate, independently-failing column* rather than baked into the status cell — one dead API must not blank the page.

> Full state catalog and skeleton rules: [app/states.md](app/states.md).

---

## 6. Screen 1: Deployments Index

### 6.1 View choice

Table. Reason: 6 comparable attributes per record, users scan down a single column (status, then age), and the data is homogeneous. A card grid would show 6 records where the table shows 20.

### 6.2 Columns

| Column | Width | Alignment | Notes |
|--------|-------|-----------|-------|
| Status | 28px | center | Dot + accessible label; not color-alone |
| Service | 200px min | left | Primary identity, medium weight |
| Version | 96px | left | Monospace; copy-on-click |
| Commit | 88px | left | Monospace short sha, links out |
| Author | 32px | center | Avatar with initials fallback, name on hover |
| Deployed | 96px | right | Relative time, absolute in `title` |
| Duration | 72px | right | Tabular numerals |
| Health | 80px | left | Independent data source, may show `—` |
| Actions | 40px | right | Overflow menu, always visible (not hover-only) |

Priority order for narrow viewports: Status, Service, Version, Deployed → everything else drops.

### 6.3 Density

36px rows, 13px body, 8px cell padding — the "compact" tier. At 1440×900 that yields ~18 rows without scrolling, which comfortably covers a day of production deploys.

```css
.deploy-table {
  --row-h: 36px;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  border-collapse: separate;
  border-spacing: 0;
}
.deploy-table thead th {
  position: sticky; top: 0; z-index: var(--z-sticky);
  height: 32px;
  background: var(--surface-1);
  border-bottom: 1px solid var(--border);
  font-size: 11px; font-weight: 600; letter-spacing: 0.04em;
  text-transform: uppercase; color: var(--text-tertiary);
  text-align: left;
}
.deploy-table tbody tr { height: var(--row-h); }
.deploy-table tbody tr:hover { background: var(--surface-2); }
.deploy-table tbody tr[aria-selected="true"] { background: var(--accent-50); }
.deploy-table td { padding: 0 8px; border-bottom: 1px solid var(--border-subtle); }
.deploy-table td.numeric { text-align: right; }
```

No zebra striping: with a 1px row divider and a hover state, stripes add visual noise without aiding scanning at this row height.

### 6.4 Filtering

Inline filter bar (not a sidebar): only 4 facets, and a persistent sidebar would cost 240px of the table's width.

```
[🔍 search service or sha]  [Service ▾] [Status ▾] [Author ▾]   3 filters · Clear · Save view
```

- Filter state → URL query params, always.
- Applied-filter count is visible; "Clear" is one click.
- "Save view" persists a named filter set (`?view=my-services`) — the on-call responder's most valuable feature.

### 6.5 Actions

Row overflow menu: View details · View logs · Copy image tag · **Roll back**.

Roll back is separated by a divider and rendered in the danger tone. Its confirmation:

> **Roll back api-gateway in production?**
> This deploys `v2.4.0` (the previous release, deployed 4 hours ago) over the current `v2.4.1`. Traffic shifts within ~90 seconds.
> Type **api-gateway** to confirm.
> [ Cancel ] [ Roll back ]

Type-to-confirm is justified here by irreversibility plus blast radius — it is *not* the default for ordinary destructive actions, where an undo window is better.

> Confirmation vs undo, and the copy formula: [app/forms.md](app/forms.md) and [app/overlays.md](app/overlays.md).

---

## 7. Screen 2: Deployment Detail

### 7.1 Surface choice: page, not drawer

Considered a drawer (keeps the list visible, cheap to open) but chose a full page. Reason: the detail carries a log stream that needs vertical space, and links to it are pasted into incident channels — a drawer's deep-link is more fragile and drawers cannot be opened in a new tab from a middle-click.

Compromise: `j`/`k` navigate to the previous/next deployment *from the detail page*, so the list's traversal advantage is preserved without the drawer.

### 7.2 Header anatomy

```
Deployments / api-gateway / v2.4.1                        ← breadcrumb, 12px
● Succeeded   api-gateway v2.4.1               [ Roll back ] [ ⋯ ]
sha 8f3c1d2 · Keith Brings · 2m ago · 1m 42s · production
─────────────────────────────────────────────────────────────────
 Logs   Diff   Events                                      ← tabs, ?tab=
```

One header shape, reused verbatim on service detail and every other record page. Reason: users learn the layout once and reuse it across object types — the Stripe lesson from [app/exemplars.md](app/exemplars.md) §4.2.

### 7.3 Log stream

- Streams with follow-tail on by default; scrolling up disables follow and shows a "Jump to latest" pill.
- Search-in-stream with match count and next/previous, `⌘F` intercepted within the log pane only.
- Terminal state is explicit: "Stream ended · exit 0" — never an infinite spinner.
- Monospace 12px, 1.5 line-height, timestamps in a muted column with `tabular-nums`.
- Wrap toggle persisted per user.

---

## 8. Screen 3: Service Health Dashboard

**Purpose: monitor** (not explore, not report) — so the layout is fixed, top-line first, and every widget answers one question.

```
Health · production                    [ 24h ▾ ]  updated 12s ago  ⟳
┌──────────────┬──────────────┬──────────────┬──────────────┐
│ Services up  │ Error rate   │ p95 latency  │ Deploys today│
│  38 / 40     │  0.42% ▲0.1  │  184ms ▼12   │  17          │
│  ▁▂▁▁▂▃▂     │  ▁▁▂▅▃▂▁     │  ▃▂▂▁▁▂▁     │              │
└──────────────┴──────────────┴──────────────┴──────────────┘
┌────────────────────────────────┬───────────────────────────┐
│ Error rate by service (top 8)  │ Unhealthy services (2)    │
│ [horizontal bars, sorted desc] │ ✕ search-idx  CrashLoop   │
│                                │ ▲ billing     3/5 replicas│
└────────────────────────────────┴───────────────────────────┘
```

Decisions:

- **Delta color encodes good/bad, not up/down.** Error rate ▲ is red; latency ▼ is green; "services up" ▼ is red. Encoding direction alone would color a rising error rate green.
- **Horizontal bars sorted by value** for error-rate-by-service — categorical comparison, sorted by magnitude, not alphabetically. Bars start at zero.
- **Every widget fails independently**: a dead metrics query renders that card's error state with a retry; the rest of the page is unaffected.
- **Time range is global** and in the URL (`?range=24h`), with presets 1h/6h/24h/7d/custom and an explicit "updated Ns ago" honesty stamp.
- **Every widget drills down**: clicking a bar filters the services index to that service; clicking an unhealthy row opens the service detail.
- No gauges, no donuts, no dashboard builder. Four KPIs and two charts answer the monitoring question; more widgets would dilute it.

> Chart selection and KPI tile anatomy: [app/dashboards.md](app/dashboards.md).

---

## 9. Tokens & Component Layer

### 9.1 Spacing rhythm (4 tiers, used consistently)

```css
--space-1: 4px;   /* icon↔label, dot↔text */
--space-2: 8px;   /* cell padding, chip gap */
--space-4: 16px;  /* between filter bar and table */
--space-6: 32px;  /* between page header and content, between dashboard rows */
```

### 9.2 Neutral ramp tinted toward the brand hue

```css
:root {
  --neutral-50:  oklch(98.4% 0.003 240);
  --neutral-100: oklch(96.2% 0.005 240);
  --neutral-200: oklch(92.0% 0.008 240);
  --neutral-300: oklch(86.5% 0.010 240);
  --neutral-500: oklch(61.0% 0.016 240);
  --neutral-700: oklch(42.0% 0.018 240);
  --neutral-900: oklch(22.5% 0.016 240);

  --surface-0: var(--neutral-50);
  --surface-1: #fff;
  --surface-2: var(--neutral-100);
  --border:        var(--neutral-200);
  --border-subtle: var(--neutral-100);
  --text-primary:   var(--neutral-900);
  --text-secondary: var(--neutral-700);
  --text-tertiary:  var(--neutral-500);

  --accent:    oklch(55% 0.17 250);
  --success:   oklch(58% 0.14 150);
  --warning:   oklch(72% 0.15 75);
  --danger:    oklch(55% 0.20 25);
}
```

Accent appears exactly 3 times on the deployments index: the active nav item, the Deploy button, and the focus ring. Status colors appear only as status.

### 9.3 Component contracts

| Component | Contract |
|-----------|----------|
| `StatusDot` | `status: 'succeeded'\|'failed'\|'running'\|'unknown'`, renders dot + visually-hidden label; never color-alone |
| `DataTable` | Generic over row type; `columns` carry `priority` for responsive drop and `align` for numerics; selection and sort are controlled |
| `FilterBar` | Owns URL sync; emits a filter object; renders applied-count and Clear |
| `PageHeader` | `breadcrumb`, `status`, `title`, `meta[]`, `primaryAction`, `overflow`, `tabs` — one shape for all record pages |
| `EmptyState` | `variant: 'first-run'\|'no-results'\|'error'\|'forbidden'`, `title`, `body`, `action` — forces every list to declare its empty case |
| `ConfirmDialog` | `object`, `consequence`, `confirmText?` — the copy formula is enforced by the API, not by convention |

The `EmptyState` and `ConfirmDialog` contracts are the load-bearing ones: by making the props required, the component layer makes it *impossible* to ship an undesigned empty state or a "Are you sure?" dialog.

> Prop-contract rules: [app/component-api-design.md](app/component-api-design.md).

---

## 10. Keyboard & Accessibility Pass

| Key | Action |
|-----|--------|
| `⌘K` / `Ctrl+K` | Command palette (services, deployments, actions, env switch) |
| `/` | Focus the filter search |
| `j` / `k` | Next / previous row (index) or deployment (detail) |
| `Enter` | Open focused row |
| `e` | Toggle environment switcher |
| `r` | Roll back focused deployment (opens the confirm; never fires directly) |
| `g` then `d/s/h` | Go to Deployments / Services / Health |
| `?` | Shortcut cheatsheet |
| `Esc` | Close overlay, clear focus-in-search |

Accessibility decisions:

- Native `<table>` with `aria-sort` on sortable headers; sort changes announced via a polite live region ("Sorted by deployed, newest first").
- Roving tabindex across rows so `Tab` exits the table rather than traversing 200 rows.
- Row actions are in the DOM at all times (opacity-reduced until hover/focus), never conditionally rendered — hover-only rendering hides them from keyboard and touch.
- `aria-live="polite"` announces result counts after filtering; `aria-busy` during refetch.
- Focus after a rollback returns to the triggering row, not to `<body>`.
- Contrast verified in both themes: body 4.5:1+, status dots paired with text labels, focus ring 3:1 against both adjacent surfaces.
- The production danger border is redundant with the switcher's text label — color is never the only signal that you are in production.

---

## 11. Diagnostic Pass & Score

Running [app/elegance-playbook.md §13](app/elegance-playbook.md#13-the-diagnostic-pass):

| Pass | Result |
|------|--------|
| Squint | Table dominates; Deploy button is the single loudest control; active nav clear ✅ |
| Grid | 19 sampled gaps → 4 token values; 5 vertical edges → 3 x-positions ✅ |
| Color | Accent 3×; semantic colors semantic-only; grayscale parse holds ✅ |
| Type | 6 size/weight combinations; numerics tabular and right-aligned ✅ |
| Content stress | 0/1/10,000 rows verified; 200-char service name truncates with tooltip ✅ |
| Interaction | Top 3 tasks keyboard-only; focus visible throughout; rollback confirmed ✅ |

Rubric score ([eval/rubrics/app-ui-rubric.md](../eval/rubrics/app-ui-rubric.md)): **8.3 / 10** — ship-worthy. Weakest criteria: onboarding (no first-run guidance for a new org) and responsive behavior below 768px (usable, not good). Both logged as follow-ups rather than blockers, since the product's users are desktop-first.

---

## 12. What the First Draft Got Wrong

The first pass at this design — generated before consulting the app references — made exactly the errors catalogued in the playbook. Recording them is the point of this section.

| Draft error | Why it was wrong | Fix |
|-------------|------------------|-----|
| Deployments shown as a grid of cards | 6 records visible instead of 18; comparison across records impossible | Table at 36px rows |
| Every card in a bordered box with `shadow-md` | Shadow implies elevation; static content is not elevated | Border-only, no shadow |
| Uniform 16px gaps throughout | No grouping information; filter bar looked equally related to header and table | 4-tier rhythm |
| 16px body text, 30px page title | Marketing scale inside a tool; cost ~6 rows of density | 13px body, 20px title |
| Auto-refreshing table every 10s | Rows shift under a reading user mid-incident | Poll + "3 new — show" pill |
| Health folded into the status cell | One dead API blanked the whole status column | Independent column with its own degraded state |
| Rollback behind a plain "Are you sure?" | Didn't name the object, version, or consequence | Full confirm copy + type-to-confirm |
| Row actions rendered on hover only | Invisible to keyboard and touch | Always in DOM, opacity on hover/focus |
| Green ▲ on rising error rate | Encoded direction, not meaning | Encode good/bad |
| Environment as a nav item | Scope presented as a destination; wrong-environment deploys stayed possible | Switcher + persistent production treatment |
| Only the populated state designed | 8 of 12 states undefined at handoff | State matrix written before layout |

**The meta-lesson:** none of these were fixed by "making it prettier." Every one was a structural decision corrected by consulting a rule, and the visual quality followed from the structure.

---

## References

- [app/index.md](app/index.md) — The application design sequence used here
- [app/elegance-playbook.md](app/elegance-playbook.md) — The twenty tells and the diagnostic pass
- [app/app-shell.md](app/app-shell.md) — Shell archetypes and navigation IA
- [app/data-display.md](app/data-display.md) — Table, filter, and density mechanics
- [app/states.md](app/states.md) — The state matrix
- [app/forms.md](app/forms.md) — Confirmation copy and destructive actions
- [app/overlays.md](app/overlays.md) — Surface selection
- [app/dashboards.md](app/dashboards.md) — Dashboard purpose and KPI tiles
- [app/keyboard-and-power-users.md](app/keyboard-and-power-users.md) — Shortcut map and focus management
- [app/component-api-design.md](app/component-api-design.md) — Component contracts
- [app/exemplars.md](app/exemplars.md) — Precedent for each screen
- [eval/rubrics/app-ui-rubric.md](../eval/rubrics/app-ui-rubric.md) — The scoring used in §11
- [worked-example-nocturne-landing.md](worked-example-nocturne-landing.md) — The marketing-side counterpart

---
*Version: 0.1.0*
