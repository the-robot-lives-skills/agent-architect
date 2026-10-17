# Application Shell & Navigation Architecture

> Shell archetypes, navigation IA, wayfinding, URL-as-state, density modes, and responsive collapse for web application UI (SaaS consoles, admin panels, dashboards).

## Table of Contents

- [1. Choosing a Shell Archetype](#1-choosing-a-shell-archetype)
- [2. The Six Archetypes](#2-the-six-archetypes)
- [3. Navigation Information Architecture](#3-navigation-information-architecture)
- [4. Switchers, Account Menus & Global Actions](#4-switchers-account-menus--global-actions)
- [5. Breadcrumbs & Wayfinding](#5-breadcrumbs--wayfinding)
- [6. Secondary & Contextual Navigation](#6-secondary--contextual-navigation)
- [7. The URL Is Application State](#7-the-url-is-application-state)
- [8. Page Header Anatomy](#8-page-header-anatomy)
- [9. Scroll & Sticky Mechanics](#9-scroll--sticky-mechanics)
- [10. Density Modes](#10-density-modes)
- [11. Responsive Collapse Strategy](#11-responsive-collapse-strategy)
- [12. Environment, Tenancy & Impersonation Banners](#12-environment-tenancy--impersonation-banners)
- [13. Reference Implementation](#13-reference-implementation)
- [14. Failure Modes](#14-failure-modes)
- [References](#references)

---

## 1. Choosing a Shell Archetype

> Marketing pages optimize for a single scroll narrative. App shells optimize for
> *return visits*: a user hits the same three screens 40 times a day. Persistent,
> memorizable chrome beats elegance-through-emptiness here.
> For the underlying grid/spacing system see [../patterns/layout.md](../patterns/layout.md).

The shell is decided by two numbers: how many top-level destinations exist, and whether the primary work object is a *list of things you pick from* or a *single canvas*.

| Top-level destinations | Primary object | Recommended archetype |
|---|---|---|
| 1–4 | Single canvas/page | Top-bar only |
| 5–12 | Pages | Fixed sidebar |
| 5–12, but canvas needs width | Canvas (editor, map, video) | Collapsible icon-rail sidebar |
| 5–12 + per-object tools | Object with inspector | Dual sidebar |
| Any | Stream of records (mail, tickets, logs) | Three-pane list–detail |
| >12 | Anything | Fix the IA first — see [§3](#3-navigation-information-architecture) |

**Do:**
- Pick one archetype for the whole product; a settings area may nest a different one *inside* the content region.
- Decide the archetype before any visual design — it dictates every max-width, breakpoint, and scroll container.

**Don't:**
- Mix archetypes across sibling routes (sidebar on `/projects`, top-bar on `/reports`). The user re-learns the app on every navigation.
- Choose a sidebar for a 3-destination app "so it looks like a real SaaS." 240px of permanently-empty rail is a tax on every page.

---

## 2. The Six Archetypes

### 2.1 Top-Bar Only

```
┌──────────────────────────────────────────────────────────────┐
│ ▣ Logo   Overview  Usage  Billing         🔍  ?  ⚙  (A)      │ 56px, sticky
├──────────────────────────────────────────────────────────────┤
│                                                              │
│   ┌──────────────────────────────────────────────┐           │
│   │  Page header: title / actions                │           │
│   ├──────────────────────────────────────────────┤           │
│   │  Content, max-width 1280px, centered         │  ← page   │
│   │                                              │    scroll │
│   └──────────────────────────────────────────────┘           │
└──────────────────────────────────────────────────────────────┘
```

| Use when | Avoid when |
|---|---|
| ≤4 top-level destinations, stable for 12+ months | Destinations will grow (nav overflows into "More" within a quarter) |
| Content is read-mostly and centered (billing, docs, account) | Users need to jump between sections mid-task constantly |
| Marketing site and app share chrome | Deep hierarchy: top-bar gives you no second axis |
| Mobile parity matters most — this archetype degrades most cleanly | You need persistent per-object context |

Cost: **56px** of vertical chrome. Cheapest shell there is.

### 2.2 Fixed Sidebar

```
┌────────────┬─────────────────────────────────────────────────┐
│ ▣ Acme  ▾  │ ◀ Projects / Atlas / Settings      [Save] [⋯]   │ header 64px
│ ┌────────┐ ├─────────────────────────────────────────────────┤
│ │🔍 Search│ │                                                 │
│ └────────┘ │  ┌─────────────────────────────────────────┐    │
│ ⌂ Home     │  │                                         │    │
│ ▤ Projects │  │  Content — own scroll container         │    │
│ ▦ Runs     │  │                                         │    │
│ ⚑ Alerts 3 │  │                                         │    │
│ ── DATA ── │  │                                         │    │
│ ▧ Sources  │  └─────────────────────────────────────────┘    │
│ ▨ Models   │                                                  │
│            │                                                  │
│ (A) Kim ▾  │                                                  │
└────────────┴─────────────────────────────────────────────────┘
 240–280px
```

| Use when | Avoid when |
|---|---|
| 5–12 destinations in 2–3 labeled groups | Viewport width < 1024px is the dominant case |
| Users navigate laterally many times per session | Content is a wide canvas (table with 14 columns, timeline, map) |
| Nav labels benefit from text (icons alone are ambiguous) | You have >12 destinations — nest or switch first |

Widths: **240px** default, **280px** if labels wrap or you show counts + icons. Below 240px labels truncate; above 288px the rail visibly steals canvas.

### 2.3 Collapsible / Icon-Rail Sidebar

```
Expanded (264px)                  Collapsed (56px)
┌──────────────┬────────────      ┌────┬──────────────────────
│ ▣ Acme    ◀  │                  │ ▣  │
│ ⌂ Home       │                  │ ⌂  │   ← tooltip on hover,
│ ▤ Projects   │                  │ ▤  │     200ms delay
│ ▦ Runs       │                  │ ▦  │
│ ⚑ Alerts   3 │                  │ ⚑• │   ← badge becomes dot
│ (A) Kim   ▾  │                  │(A) │
└──────────────┴────────────      └────┴──────────────────────
```

| Use when | Avoid when |
|---|---|
| Canvas benefits from every pixel (editors, diagrams, wide tables) | Icons for your destinations have no established metaphor |
| Power users repeat 3–4 destinations and memorize positions | Nav has >9 items — an icon rail of 12 unlabeled glyphs is a memory test |
| You can persist the collapsed state per user | Users are occasional (weekly); they never build the icon map |

**Rules:**
- Collapsed rail = **56px** (48px icon target + 4px inset each side). Never below 48px.
- Persist state to `localStorage` **and** the user profile; read from `localStorage` during SSR/first paint to avoid a 1-frame flash of the wrong width.
- Auto-collapse at `<1280px`, but a manual toggle after that must win until the next breakpoint crossing.
- Tooltips on collapsed items are **mandatory**, `delay 200ms`, and must carry the same string as the expanded label.

### 2.4 Dual Sidebar (Nav + Inspector)

```
┌──────────┬───────────────────────────────────┬───────────────┐
│ nav      │ Canvas / primary object           │ Inspector     │
│ 240px    │                                   │ 280–360px     │
│          │  ┌────────────────────────────┐   │ ┌───────────┐ │
│ ⌂ Home   │  │                            │   │ │ Properties│ │
│ ▤ Boards │  │        selected object     │   │ ├───────────┤ │
│ ▦ Flows  │  │                            │   │ │ Name  [ ] │ │
│          │  └────────────────────────────┘   │ │ Type  [▾] │ │
│          │                                   │ │ Owner [▾] │ │
└──────────┴───────────────────────────────────┴───────────────┘
                                       min canvas 640px
```

| Use when | Avoid when |
|---|---|
| Selection-driven editing: pick object → edit properties | Viewport can't afford it — needs ≥1280px for a 640px canvas |
| Inspector content is *contextual to selection*, not global | Inspector would be empty most of the time — use a drawer instead |
| Users edit many objects in a session (round-trips to a modal would be brutal) | Editing is rare; a detail page is simpler and deep-linkable |

Inspector must collapse to a right-edge drawer below **1280px** and become a bottom sheet below **768px**.

### 2.5 Three-Pane List–Detail

```
┌────────┬────────────────┬─────────────────────────────────────┐
│ nav    │ list 320–400px │ detail (flex)                       │
│ 56–240 │ ┌────────────┐ │ ┌─────────────────────────────────┐ │
│        │ │🔍 filter   │ │ │ Subject line          [⋯][×]    │ │
│ ⌂      │ ├────────────┤ │ ├─────────────────────────────────┤ │
│ ✉ ●    │ │▸ item  2m  │ │ │                                 │ │
│ ⚑      │ │▸ item  9m  │ │ │  body, own scroll               │ │
│ ▤      │ │▸ ITEM  1h ◀│ │ │                                 │ │
│        │ │▸ item  1h  │ │ │                                 │ │
│        │ └────────────┘ │ └─────────────────────────────────┘ │
└────────┴────────────────┴─────────────────────────────────────┘
          each pane scrolls independently
```

| Use when | Avoid when |
|---|---|
| Users triage a stream: mail, tickets, alerts, logs, reviews | Records are wide (need >900px of detail) at typical viewports |
| Sequential processing matters (`j`/`k` to next item without losing place) | List rows require >4 fields to be scannable — use a table |
| Selection should survive list refresh | Records are visited from search once and never in sequence |

**Non-negotiables:** the selected item must be in the URL (`/inbox/msg_123`), `j`/`k` traverse, and the detail pane keeps its own scroll position per item.

### 2.6 Tab-in-Tab (Nested Tabs)

```
┌───────────────────────────────────────────────────────────────┐
│ Project Atlas                                    [Deploy] [⋯] │
│ Overview │ Deployments │ Settings │ Members                   │ ← primary tabs
├───────────────────────────────────────────────────────────────┤
│   General  Domains  Env Vars  Integrations                    │ ← secondary tabs
├───────────────────────────────────────────────────────────────┤
```

| Use when | Avoid when |
|---|---|
| One entity has 3–6 facets, each a full page of content | You'd need a third level — that's a routing/IA failure, not a tab |
| Facets share the same object header and primary action | Tabs would exceed ~7 at either level (use a settings sidebar instead) |
| Users compare facets of the same record | Each tab has an unrelated primary action — split into routes |

**Hard rule:** maximum **2** levels of tabs. A third level means the entity is really two entities, or the second level should become a left settings nav.

---

## 3. Navigation Information Architecture

### 3.1 How Many Top-Level Destinations

| Count | Verdict | Action |
|---|---|---|
| 1–4 | Ideal | Top-bar works |
| 5–7 | Healthy | Sidebar, no grouping needed |
| 8–12 | Needs structure | Group into 2–3 labeled sections of 3–5 |
| 13–20 | Broken | Promote a switcher, demote leaves into landing pages |
| >20 | Failed IA | Rebuild around 5–7 nouns; everything else nests |

Group headers are **not** free navigation: a group label ("DATA", "ADMIN") is uppercase 11px, `letter-spacing: 0.06em`, muted, and is **not clickable**. If you want it clickable, it's a destination, not a group.

### 3.2 Nest, Switch, or Promote

| Signal | Answer |
|---|---|
| Item is *another instance of the same thing* (org, project, environment) | **Switcher**, not a nav item |
| Item is reachable only from one parent record | **Nest** under that record (secondary nav / tabs) |
| Item is visited daily by >50% of users | **Promote** to top level |
| Item is visited < once a month by anyone | Move to Settings or a command palette entry |
| Item is a verb ("Create report") | Not navigation — it's an action, put it in a header or `+ New` menu |

**Do:**
- Name destinations with **nouns** the user already says out loud ("Runs", "Invoices"), not internal service names ("Orchestrator").
- Keep nav order stable across roles; hide items a role can't access rather than reordering.
- Keep every top-level item to **1–2 words**; the 3rd word truncates at 240px.

**Don't:**
- Add a nav item per feature launch. Nav growth is monotonic unless someone owns pruning; assign that owner.
- Use a "More" overflow in a sidebar. Vertical space is cheap; overflow here just hides.

### 3.3 Depth Budget

```mermaid
flowchart LR
    A["/ (workspace switcher)"] --> B["Top-level destination<br/>e.g. /projects"]
    B --> C["Record<br/>/projects/atlas"]
    C --> D["Facet tab<br/>/projects/atlas/settings"]
    D --> E["Sub-facet<br/>/projects/atlas/settings/domains"]
    E -.->|"depth 5 = stop"| F["Anything deeper is a drawer,<br/>modal, or query param"]
```

Five path segments is the ceiling. Past that, breadcrumbs stop fitting and users stop knowing where they are.

---

## 4. Switchers, Account Menus & Global Actions

### 4.1 Switcher vs Navigation

A **switcher** changes the *scope* of everything below it. Navigation changes *what you're looking at* within the current scope.

| Concept | Widget | Position | Behavior on change |
|---|---|---|---|
| Organization / tenant | Switcher (combobox) | Top-left, above nav | Full reload of scope; land on the org's home, not the equivalent deep route |
| Workspace / team | Switcher, nested in org menu | Top-left | Same |
| Project | Switcher **or** nav destination — see below | Top-left if scope, in-nav if a list | If scope: preserve the current facet (`/settings` → `/settings`) |
| Environment (prod/staging) | Segmented control or switcher + banner | Header, right of title | Preserve route exactly; environments are mirrors |
| Account / user | Avatar menu | Bottom of sidebar (sidebar shells) or top-right (top-bar shells) | Never changes scope |

**Rule:** if the switcher has >7 options, it must have a filter input and show 5 recents first. Above 25 options, add a "View all …" route.

### 4.2 Account Menu Contents

Ordered, with dividers:

1. Identity block (name, email, current role) — not clickable.
2. Profile, Preferences (density, theme, language).
3. Personal API keys / tokens (if applicable).
4. Theme toggle (inline segmented: System / Light / Dark).
5. Help, Keyboard shortcuts (`?`), What's new, Status page.
6. Sign out (last, always).

**Don't** bury org-level Settings in the *account* menu — that conflates "me" with "the org" and is the #1 findability complaint in admin consoles. Org settings belong in the nav or the org switcher's footer.

---

## 5. Breadcrumbs & Wayfinding

### 5.1 When Breadcrumbs Earn Their Row

| Condition | Breadcrumbs? |
|---|---|
| Route depth ≤2 (`/projects`) | No — the nav highlight is enough |
| Depth 3+ with a real hierarchy | Yes |
| Users arrive by deep link (search, email, Slack) | Yes — they have no nav context |
| Hierarchy is faceted, not tree-shaped (filters, tags) | No — use an applied-filter summary instead |

### 5.2 Rules

```
Projects  /  Atlas  /  Settings  /  Domains
   ↑          ↑           ↑          ↑
 link       link      link      current (not a link, aria-current="page")
```

**Do:**
- Make every crumb except the last a real link to a real page that exists.
- Truncate the *middle* with an overflow menu when >4 crumbs: `Projects / … / Settings / Domains`. Never truncate the last two.
- Use the record's actual display name, not its ID; if the name is loading, show a skeleton of the crumb, not the raw UUID.
- Set `aria-label="Breadcrumb"` on the `<nav>` and mark the last item `aria-current="page"`.

**Don't:**
- Show breadcrumbs that reconstruct the *URL* rather than the *hierarchy*. `Projects / atlas / settings / domains` with lowercased slugs is a lie dressed as wayfinding.
- Include a crumb for a route that 404s or redirects — a breadcrumb that lies is worse than none.
- Duplicate the page title as the final crumb *and* the H1 at 24px directly under it if space is tight; on <768px drop the crumb trail to the parent link only (`← Settings`).

---

## 6. Secondary & Contextual Navigation

| Pattern | Use for | Max items | Placement |
|---|---|---|---|
| Facet tabs | Views of one record | 6 | Under page title, above content |
| Settings sidebar | Config sections | 15 (grouped) | Left of content, inside shell |
| Segmented control | Mutually-exclusive views of one dataset (Table/Board/Calendar) | 4 | Right side of the toolbar |
| Sub-nav rail | Deep tool sections (e.g. Observability → Logs/Traces/Metrics) | 8 | Second rail, 200px |
| In-page anchor nav | Long single documents | any | Sticky right column, ≥1024px only |

**Do:** highlight both the top-level ancestor *and* the current secondary item — orphan highlighting ("nothing looks selected") is the most common shell bug.

**Don't:** reuse tabs for *actions* ("Export" as a tab). Tabs change what is shown; they never mutate.

---

## 7. The URL Is Application State

Everything a user can reproduce, share, or return to must live in the URL. This is the single highest-leverage decision in app-shell design and the most commonly skipped.

### 7.1 What Goes Where

| State | Location | Example |
|---|---|---|
| Destination, record identity | Path | `/projects/atlas/runs/run_91` |
| Selected item in list–detail | Path | `/inbox/msg_123` |
| Active tab | Path segment (preferred) or `?tab=` | `/projects/atlas/settings` |
| Filters, search query, sort, page | Query string | `?status=failed&sort=-started_at&page=3` |
| Open detail drawer over a list | Query string | `/runs?peek=run_91` |
| Density, theme, sidebar collapsed | User prefs (not URL) | `localStorage` + profile |
| Unsaved form input | Component state (+ draft autosave) | — |
| Modal that creates something | Query string if deep-linkable (`?new=member`) | — |

### 7.2 Encoding Rules

```ts
// Canonical, stable, diffable query state.
// - omit defaults (never emit ?page=1&sort=)
// - stable key order so URLs are comparable/cacheable
// - array values repeat the key: ?status=failed&status=queued
// - replaceState for typing, pushState for committed navigation
function toSearchParams(s: ViewState): string {
  const p = new URLSearchParams();
  if (s.q) p.set("q", s.q);
  for (const v of s.status ?? []) p.append("status", v);
  if (s.sort && s.sort !== DEFAULT_SORT) p.set("sort", s.sort);
  if (s.page > 1) p.set("page", String(s.page));
  if (s.peek) p.set("peek", s.peek);
  p.sort();
  return p.toString();
}
```

**Do:**
- Use `history.replaceState` while a user is typing in a search box (debounced 300ms) so the back button doesn't accumulate 20 entries; use `pushState` when they apply a filter chip or change page.
- Restore scroll position on `popstate` for the *scroll container*, not `window`, in shells with inner scrollers.
- Make every URL survive a hard reload with no client state: that's the test.

**Don't:**
- Store filters only in a store (Redux/Zustand/context). The user cannot send a teammate "the failing runs from Tuesday," which is the whole job of an admin console.
- Base64-encode filter state. It breaks bookmark editing, defeats server-side rendering of the view, and makes support tickets unreadable.

> Deep-linkable filters interact with data-view design; see [./data-display.md](./data-display.md) §5.

---

## 8. Page Header Anatomy

```
┌─────────────────────────────────────────────────────────────────────┐
│ Projects / Atlas                                    ← breadcrumbs   │ 12px muted
│                                                                     │
│ Atlas  [ Production ]              [Invite]  [ Deploy ▾ ]  [ ⋯ ]    │
│  ↑        ↑                          ↑           ↑          ↑       │
│ title   status badge             secondary    primary    overflow   │ H1 24/28
│ Last deployed 4 minutes ago by kim@acme.com     ← subtitle/metadata  │ 13px muted
│                                                                     │
│ Overview │ Deployments │ Settings │ Members         ← facet tabs     │
└─────────────────────────────────────────────────────────────────────┘
   optional sticky region ends here; content scrolls under it
```

### 8.1 Slot Rules

| Slot | Rule |
|---|---|
| Title | H1, 24–28px, single line, truncate with `title` attribute at container width. Never wrap to 3 lines. |
| Status badge | Inline after title, same baseline; only for *state of this record* (Active, Archived, Failing) |
| Subtitle | One line, ≤80 chars, metadata only (owner, updated, ID with copy button) |
| Primary action | **Top-right of the page header**, exactly one, filled style |
| Secondary actions | Left of primary, max 2 outlined; the 3rd goes into overflow |
| Overflow `⋯` | Rightmost; destructive items last, separated, red label |
| Tabs | Bottom edge of the header block, aligned to content left edge |

### 8.2 Where the Primary Action Lives

| Situation | Placement |
|---|---|
| Applies to the whole page/record | Page header, top-right |
| Applies to a section | That section's card header, right |
| Applies to selected rows | Sticky bulk-action bar, not the header |
| Is the *only* thing on an empty state | Center of the empty state **and** header (both, same label) |
| Is a form submit | Bottom-right of the form **and**, for long forms, a sticky footer bar |

**Do:** keep the primary action in the same pixel position across sibling routes so it becomes muscle memory.
**Don't:** put a page-level primary action inside the global top bar — global chrome is for global actions (search, help, create-anything). Mixing them means the button changes meaning as you navigate, and users stop trusting it.

---

## 9. Scroll & Sticky Mechanics

### 9.1 One Scroll Container Per Region

```
100dvh grid
┌───────────────────────────────────────────────┐
│ topbar   (fixed, no scroll)                   │
├──────────┬────────────────────────────────────┤
│ sidebar  │ page header (sticky within content)│
│ overflow │ ───────────────────────────────────│
│ -y:auto  │ content                            │
│ (own     │ overflow-y: auto  ← the ONLY       │
│ scroll,  │                     page scroller  │
│ min-h:0) │                                    │
└──────────┴────────────────────────────────────┘
```

```css
.shell {
  display: grid;
  grid-template-columns: var(--shell-sidebar-w) minmax(0, 1fr);
  grid-template-rows: var(--shell-topbar-h) minmax(0, 1fr);
  height: 100dvh;          /* dvh, not vh — mobile URL bar */
  overflow: hidden;         /* kills the outer scrollbar entirely */
}
.shell__sidebar { grid-row: 1 / -1; overflow-y: auto; min-height: 0; overscroll-behavior: contain; }
.shell__main    { overflow-y: auto; min-height: 0; overscroll-behavior: contain; scrollbar-gutter: stable; }
.page-header    { position: sticky; top: 0; z-index: 20; background: var(--color-surface);
                  backdrop-filter: saturate(1.2) blur(6px); }
```

`minmax(0, 1fr)` and `min-height: 0` are load-bearing: without them a grid/flex child refuses to shrink below its content and you get the classic double scrollbar.

### 9.2 What Stays Pinned

| Element | Pinned? | Why |
|---|---|---|
| Global top bar | Yes | Search + switcher must always be one click away |
| Sidebar nav | Yes (own scroll if long) | Lateral navigation is constant |
| Page title + primary action | Sticky **only** if the action is used mid-scroll (e.g. Save) | Otherwise it's 88px of tax on every screen |
| Facet tabs | Yes, when content is long (>2 viewports) | Switching facets mid-scroll is common |
| Table header row | Yes | Column meaning is unrecoverable otherwise |
| Bulk-action bar | Yes, bottom | Selection persists while scrolling |
| Filter bar | Yes, under the sticky header | Refining while scanning results is the loop |

**Budget: all persistent chrome ≤ 25% of viewport height at 900px tall (≤225px).** Top bar 56 + page header 72 + tabs 44 + filter bar 48 = 220px. That's already at the limit — which is why the page header should un-stick when it doesn't hold an action.

**Don't:**
- Nest three scroll containers vertically. A user's wheel event should have one unambiguous target.
- Use `position: fixed` for chrome inside a grid shell; `sticky` inside the correct scroller composites better and respects the grid.
- Forget `scrollbar-gutter: stable` — content shifting 15px when a list becomes scrollable reads as a bug.

---

## 10. Density Modes

Density is one token scale that everything else derives from. Do not hand-tune components per mode.

```css
:root,
[data-density="comfortable"] {
  --density-row-h: 40px;      /* table row, list item, menu item */
  --density-control-h: 36px;  /* input, button, select */
  --density-pad-x: 12px;
  --density-pad-y: 8px;
  --density-gap: 12px;
  --density-font: 14px;
  --density-line: 20px;
  --density-icon: 16px;
  --density-section-gap: 24px;
}
[data-density="compact"] {
  --density-row-h: 32px;
  --density-control-h: 28px;
  --density-pad-x: 8px;
  --density-pad-y: 4px;
  --density-gap: 8px;
  --density-font: 13px;
  --density-line: 18px;
  --density-icon: 14px;
  --density-section-gap: 16px;
}
[data-density="spacious"] {
  --density-row-h: 52px;
  --density-control-h: 44px;
  --density-pad-x: 16px;
  --density-pad-y: 12px;
  --density-gap: 16px;
  --density-font: 15px;
  --density-line: 24px;
  --density-icon: 20px;
  --density-section-gap: 32px;
}

/* Touch always wins over the stored preference: 44px minimum target. */
@media (pointer: coarse) {
  :root { --density-row-h: 48px; --density-control-h: 44px; --density-icon: 20px; }
}
```

| Mode | Rows visible @900px content | Use as default when |
|---|---|---|
| Compact | ~24 | Users are operators scanning >100 rows/day (logs, trades, tickets) |
| Comfortable | ~19 | General SaaS — the correct default for ~90% of products |
| Spacious | ~14 | Low-frequency, high-stakes, or accessibility-first deployments |

**Do:**
- Set `data-density` on `<html>` from the user profile, mirrored in `localStorage`, applied before first paint.
- Ship exactly three modes. Four is unmaintainable; a slider is worse.
- Verify contrast and hit targets in **compact** — that's where 32px rows with 14px icons fail WCAG 2.5.8 (24×24 minimum target).

**Don't:** let density change font *family*, color, or border radius. It changes spacing and size only, so screenshots stay comparable and bug reports stay legible.

> Token naming and the base spacing scale: [../design-tokens.md](../design-tokens.md).

---

## 11. Responsive Collapse Strategy

Breakpoints used throughout: **≥1440 (wide)**, **1024–1439 (desktop)**, **768–1023 (tablet)**, **<768 (mobile)**.

| Archetype | ≥1440 | 1024–1439 | 768–1023 | <768 |
|---|---|---|---|---|
| Top-bar only | Full nav inline | Full nav inline | Nav inline, drop secondary icons | Hamburger → full-screen sheet |
| Fixed sidebar | 280px expanded | 240px expanded | Icon rail 56px | Off-canvas drawer + bottom bar (≤5 items) |
| Icon-rail sidebar | User preference | User preference | Force rail | Off-canvas drawer |
| Dual sidebar | Both open | Nav + inspector-as-drawer | Rail + inspector drawer | Single column; inspector = bottom sheet |
| Three-pane | All three | Rail + list + detail | Two-pane (list ⇄ detail toggle) | One pane; list → detail is a route push with `←` back |
| Tab-in-tab | Both rows | Both rows | Primary tabs scroll-x; secondary → select | Primary tabs scroll-x; secondary → select |

**Do:**
- Route-push on mobile list→detail so the OS/browser back gesture works. Never do detail-over-list with only a custom `×`.
- Give horizontally-scrolling tab rows an edge fade + `scroll-snap-align: start`, and scroll the active tab into view on mount.
- Use a bottom tab bar on mobile only when there are ≤5 destinations *and* they're all frequently used; otherwise a single hamburger drawer is more honest.

**Don't:**
- Hide the sidebar behind a hamburger at ≥1024px. Desktop users have the pixels; hiding nav costs a click on every navigation and destroys the "where am I" signal.
- Reflow a 12-column table into a 12-row card — see [./data-display.md](./data-display.md) §12 for priority-column strategy.

---

## 12. Environment, Tenancy & Impersonation Banners

Modes where a mistake is expensive need chrome the user cannot miss or dismiss.

| Mode | Treatment | Dismissible | Persistent affordance |
|---|---|---|---|
| Non-prod environment (staging/dev) | 4px top border + label chip in header, distinct hue (violet/teal — never red/green) | No | Environment switcher in header |
| Impersonating a user | 40px full-width bar, amber/orange, "Viewing as **jane@acme.com**" | No | **Exit impersonation** button, right, high contrast |
| Read-only / suspended account | 40px bar, neutral+warning icon, reason + link to billing | No | Primary CTA to resolve |
| Destructive-mode toggle (prod delete) | Inline within the action's confirm, not global chrome | — | Typed confirmation |
| Maintenance window | 32px bar, informational, with end time in the user's locale | Yes (session) | — |

```
┌───────────────────────────────────────────────────────────────┐
│ ⚠ Viewing as jane@acme.com (Support session)   [Exit] 12:41 ▾ │ 40px, amber
├───────────────────────────────────────────────────────────────┤
│ ▣ Acme ▾   ...                                                │
```

**Do:**
- Subtract banner height from the shell grid (`--shell-banner-h`) rather than overlaying — overlays clip sticky headers and mis-position dropdowns.
- Include impersonation state in the page `<title>` too; it shows in the tab and in screenshots attached to support tickets.
- Make the non-prod hue reach the favicon and page title (`[staging] Runs · Acme`).

**Don't:** use red for staging. Red must stay reserved for errors and destruction, or it stops meaning anything.

### Section checklist

- [ ] Archetype chosen from destination count + primary object, and applied consistently
- [ ] Top-level nav ≤12, grouped if >7, nouns only, stable order
- [ ] Switchers used for scope; nav used for destinations; account menu holds only "me"
- [ ] Breadcrumbs at depth ≥3, every crumb a live link, last one `aria-current="page"`
- [ ] Filters/sort/page/tab/selection are in the URL and survive reload + share
- [ ] Exactly one primary action per page, top-right of the page header
- [ ] One scroll container per region; no double scrollbars; chrome ≤25% of viewport
- [ ] `data-density` implemented as tokens; touch targets ≥44px on coarse pointers
- [ ] Collapse plan defined for all four breakpoints, sidebar visible ≥1024px
- [ ] Environment/impersonation banners non-dismissible, sized into the grid

---

## 13. Reference Implementation

### 13.1 Grid Shell (CSS)

```css
:root {
  --shell-topbar-h: 56px;
  --shell-banner-h: 0px;              /* set to 40px when a banner mounts */
  --shell-sidebar-w: 264px;
  --shell-sidebar-w-collapsed: 56px;
  --shell-content-max: 1440px;
}
[data-sidebar="collapsed"] { --shell-sidebar-w: var(--shell-sidebar-w-collapsed); }

.shell {
  display: grid;
  grid-template-areas:
    "banner  banner"
    "sidebar topbar"
    "sidebar main";
  grid-template-columns: var(--shell-sidebar-w) minmax(0, 1fr);
  grid-template-rows: var(--shell-banner-h) var(--shell-topbar-h) minmax(0, 1fr);
  height: 100dvh;
  overflow: hidden;
  /* width change is the only animated property; 150ms reads as instant-but-smooth */
  transition: grid-template-columns 150ms cubic-bezier(0.2, 0, 0, 1);
}
@media (prefers-reduced-motion: reduce) { .shell { transition: none; } }

.shell__banner  { grid-area: banner; }
.shell__sidebar { grid-area: sidebar; overflow-y: auto; min-height: 0; overscroll-behavior: contain;
                  border-right: 1px solid var(--color-border); }
.shell__topbar  { grid-area: topbar; display: flex; align-items: center; gap: var(--density-gap);
                  border-bottom: 1px solid var(--color-border); padding-inline: 16px; }
.shell__main    { grid-area: main; overflow-y: auto; min-height: 0; scrollbar-gutter: stable; }
.shell__content { max-width: var(--shell-content-max); margin-inline: auto; padding: 24px; }

@media (max-width: 1023px) {
  .shell { grid-template-columns: minmax(0, 1fr); grid-template-areas: "banner" "topbar" "main"; }
  .shell__sidebar { position: fixed; inset-block: 0; inset-inline-start: 0; width: 288px; z-index: 50;
                    transform: translateX(-100%); transition: transform 200ms ease; }
  [data-drawer="open"] .shell__sidebar { transform: none; }
}
```

### 13.2 Sidebar with Persisted Collapse (tsx)

```tsx
// Read synchronously so SSR/hydration never flashes the wrong width.
const KEY = "shell.sidebar";
function readCollapsed(): boolean {
  try { return localStorage.getItem(KEY) === "collapsed"; } catch { return false; }
}

export function AppShell({ nav, children }: { nav: NavSection[]; children: React.ReactNode }) {
  const [collapsed, setCollapsed] = React.useState(readCollapsed);

  React.useEffect(() => {
    document.documentElement.dataset.sidebar = collapsed ? "collapsed" : "expanded";
    try { localStorage.setItem(KEY, collapsed ? "collapsed" : "expanded"); } catch {}
    void fetch("/api/prefs", {                       // durable, cross-device
      method: "PATCH", headers: { "content-type": "application/json" },
      body: JSON.stringify({ sidebar: collapsed ? "collapsed" : "expanded" }),
    });
  }, [collapsed]);

  // ⌘/Ctrl+B toggles — the convention users already know from editors.
  React.useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") { e.preventDefault(); setCollapsed(c => !c); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  return (
    <div className="shell">
      <nav
        className="shell__sidebar flex flex-col gap-1 p-2"
        aria-label="Primary"
        data-state={collapsed ? "collapsed" : "expanded"}
      >
        <OrgSwitcher collapsed={collapsed} />
        {nav.map(section => (
          <div key={section.id} className="mt-3">
            {section.label && !collapsed && (
              <div className="px-2 pb-1 text-[11px] font-medium uppercase tracking-[0.06em] text-muted">
                {section.label}
              </div>
            )}
            <ul role="list">
              {section.items.map(item => <NavItem key={item.href} {...item} collapsed={collapsed} />)}
            </ul>
          </div>
        ))}
        <div className="mt-auto"><AccountMenu collapsed={collapsed} /></div>
      </nav>

      <header className="shell__topbar">
        <button
          onClick={() => setCollapsed(c => !c)}
          aria-expanded={!collapsed}
          aria-controls="primary-nav"
          aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
          className="rounded p-2 hover:bg-subtle"
        >
          <IconSidebar />
        </button>
        <GlobalSearch />           {/* ⌘K */}
        <div className="ml-auto flex items-center gap-2"><HelpMenu /><Notifications /></div>
      </header>

      <main className="shell__main" id="content" tabIndex={-1}>
        <div className="shell__content">{children}</div>
      </main>
    </div>
  );
}

function NavItem({ href, label, icon: Icon, badge, collapsed }: NavItemProps) {
  const active = useIsActive(href);            // prefix-match, but exact for index routes
  return (
    <li>
      <a
        href={href}
        aria-current={active ? "page" : undefined}
        title={collapsed ? label : undefined}
        className={[
          "flex h-9 items-center gap-2.5 rounded-md px-2 text-sm",
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          active ? "bg-accent-subtle font-medium text-accent-strong" : "text-body hover:bg-subtle",
          collapsed ? "justify-center px-0" : "",
        ].join(" ")}
      >
        <Icon className="size-4 shrink-0" aria-hidden />
        {!collapsed && <span className="truncate">{label}</span>}
        {!collapsed && badge ? <span className="ml-auto text-xs tabular-nums text-muted">{badge}</span> : null}
        {collapsed && badge ? <span className="absolute right-2 top-2 size-1.5 rounded-full bg-accent" /> : null}
      </a>
    </li>
  );
}
```

**Also required, and routinely forgotten:**
- A `Skip to content` link as the first focusable element, targeting `#content` (which has `tabIndex={-1}`).
- `aria-label="Primary"` on the nav landmark; a second nav landmark must have a distinct label.
- Route change moves focus to `#content` and announces the new page title in a polite live region — otherwise screen-reader users hear nothing when the SPA navigates.

> Focus management, live regions, and landmark rules in depth: [../patterns/accessibility.md](../patterns/accessibility.md).

---

## 14. Failure Modes

| Failure | Symptom | Fix |
|---|---|---|
| Hamburger on desktop | Nav hidden at 1440px; every navigation costs 2 clicks and a mode | Show the sidebar ≥1024px; collapse to a rail, not to nothing |
| Unbounded nav growth | 19 items, no groups, "More" overflow, new item each release | Cap at 12; assign a nav owner; demote to Settings or command palette |
| Orphan pages | Route exists, no nav item highlights, no breadcrumb parent | Every route maps to a nav ancestor; add a lint over the route table |
| Lying breadcrumbs | Crumbs built from URL slugs; middle crumb 404s | Build from a resolved hierarchy; assert each crumb has a real route |
| Chrome obesity | Top bar + header + tabs + filter + banner = 320px of 900px | Budget 25%; un-stick the page header; merge tabs into the header row |
| Double scrollbars | Two vertical scrollbars, wheel scrolls the wrong thing | `min-height: 0` / `minmax(0,1fr)` on grid children; `overflow: hidden` on `.shell` |
| Filter amnesia | Back button loses filters; users can't share a view | Filters in the query string; `pushState` on apply |
| Stateless primary action | The header button changes meaning per route with the same label ("Create") | Label the object: "New project", "New run" |
| Icon-rail amnesia | 11 unlabeled glyphs; users hover-hunt | Cap the rail at 9; mandatory 200ms tooltips; expand by default for new users |
| Layout shift on load | Sidebar renders expanded then snaps collapsed | Read the preference synchronously (inline script sets `data-sidebar` before paint) |
| Modal-as-navigation | Deep config lives in a modal; not linkable, not back-able | Promote to a route; use `?panel=` for genuinely transient drawers |
| Density fork | Compact mode hand-tuned per component; drifts | Single token scale; components read `--density-*` only |

### Section checklist

- [ ] No route is unreachable from nav or search
- [ ] Back/forward restores filters, tab, selection, and scroll position
- [ ] Sidebar visible without interaction at ≥1024px
- [ ] Zero double scrollbars at 1280×800 and 1440×900
- [ ] Sticky chrome measured ≤25% of viewport height
- [ ] Nav item count reviewed against the cap before each release
- [ ] Skip link, nav landmarks, and route-change focus/announcement verified with a screen reader

---

## References

- [../patterns/layout.md](../patterns/layout.md) — grid systems, spacing scale, container widths
- [../patterns/components.md](../patterns/components.md) — button hierarchy, nav item states, menu anatomy
- [../patterns/interaction.md](../patterns/interaction.md) — motion durations, hover/tooltip timing
- [../patterns/responsive.md](../patterns/responsive.md) — breakpoint system and touch targets
- [../patterns/accessibility.md](../patterns/accessibility.md) — landmarks, focus management, live regions
- [../design-tokens.md](../design-tokens.md) — token naming and the base scales density derives from
- [./data-display.md](./data-display.md) — tables, filters, URL-encoded views
- [./dashboards.md](./dashboards.md) — dashboard-specific layout and widget grids
- [./states.md](./states.md) — empty, loading, and error states for shell regions
- [./overlays.md](./overlays.md) — drawers, modals, and command palette
- [./keyboard-and-power-users.md](./keyboard-and-power-users.md) — shortcut map, ⌘K, focus order
- [./elegance-playbook.md](./elegance-playbook.md) — restraint heuristics for app chrome
- [./exemplars.md](./exemplars.md) — annotated shells from shipped products
- [../eval/rubrics/rubrics.md](../../eval/rubrics/rubrics.md) — scoring an app shell

---

*Version: 0.1.0*
