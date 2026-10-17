# Application Exemplars

> Applications worth studying, what each one solved, and the transferable move to steal — organized so you can find a precedent for the screen you are designing right now.

## Table of Contents

- [1. How to Use This File](#1-how-to-use-this-file)
- [2. The Gallery](#2-the-gallery)
- [3. Precedent by Problem](#3-precedent-by-problem)
- [4. Deep Reads: Five Patterns Worth Copying](#4-deep-reads-five-patterns-worth-copying)
- [5. Category Conventions](#5-category-conventions)
- [6. What Not to Copy](#6-what-not-to-copy)
- [7. The Precedent Ritual](#7-the-precedent-ritual)
- [References](#references)

---

## 1. How to Use This File

Before designing any application screen, find two or three products that already solved the same structural problem and study *how they structured it*, not how they colored it.

**Steal structure, not skin.** The transferable asset is the information architecture, the interaction model, the state coverage, and the defaults. The palette, the typeface, and the illustration style are brand, and copying those produces a knock-off rather than a good product.

Three rules:

1. **Match the problem, not the industry.** If you are building an invoice list, the right precedent may be an email client, not another accounting tool.
2. **Study the boring screens.** Marketing pages and dashboards get the design attention; the settings page, the bulk-edit flow, and the permission-denied state reveal whether a team actually finished the work.
3. **Note the defaults.** What is on by default, what is collapsed by default, what is sorted by default — defaults are where most of the product judgment lives.

---

## 2. The Gallery

| Product | Category | Uniquely good at | The move to steal |
|---------|----------|------------------|-------------------|
| **Linear** | Issue tracking | Speed as a design principle; keyboard-first | Every action has a shortcut and a palette entry; optimistic UI everywhere; 120ms transitions; opinionated defaults over configuration |
| **Stripe Dashboard** | Payments / data-dense | Making complex financial data legible and trustworthy | Dense tables with perfect numeric typography; filter → saved-view flow; every object has a detail page with a consistent header; error copy that is genuinely helpful |
| **Vercel** | Developer platform | Calm, restrained information density | Neutral-heavy palette with one accent; status as small colored dots, not banners; deployment log streaming with a real skeleton |
| **Notion** | Documents / database hybrid | Progressive disclosure; content-first chrome | Chrome that disappears until hovered; slash-command as the universal entry point; the same object viewable as table, board, calendar, gallery |
| **Raycast** | Launcher | Command palette as the entire application | Ranking by recency+frequency; command arguments; nested modes; keyboard round-trips with zero mouse |
| **Superhuman** | Email | Designing for the daily driver | Shortcut-per-action with in-app teaching; sub-100ms perceived response as a hard requirement; split-pane reading |
| **Figma** | Design tool | Multiplayer and canvas UI | Presence indicators; contextual right-panel that changes with selection; nested panels without losing orientation |
| **GitHub** | Developer platform | Enormous surface area kept navigable | Consistent repo-scoped tab bar; diff view as a solved problem; permission states that explain rather than hide |
| **Sentry** | Observability | Turning noise into a triage queue | Issue grouping with counts and trend sparklines; the "what do I do about this" panel; time-range control that is always visible |
| **Height / Height-like trackers** | Project management | Flexible views over one dataset | View switcher (list/board/calendar) preserving filters; per-view saved configuration |
| **Retool / internal tools** | Admin builders | The honest shape of CRUD | Master-detail with a resizable panel; inline edit; bulk selection semantics |
| **Shopify Admin** | Commerce admin | Admin UX at scale for non-technical users | Polaris page header pattern (title + status badge + primary action + overflow); consistent index-page anatomy across dozens of resources |
| **Datadog / Grafana** | Monitoring | Dashboards that are actually used | Time-range as global state; widget-level failure isolation; drill-down from chart to raw events |
| **Slack** | Communication | Persistent navigation with deep nesting | Workspace switcher; unread as a first-class hierarchy; keyboard navigation across a sprawling IA |
| **Tailscale** | Networking admin | Making a technical model comprehensible | Explaining state in plain language; machine list with status and last-seen; ACL editor with validation and preview |
| **Plausible / Fathom** | Analytics | Restraint in analytics UI | One page, no dashboard builder; a small number of well-chosen defaults; instant filter-by-click on any value |

---

## 3. Precedent by Problem

Find your screen, then go look at these products' equivalent screen.

| Problem you're designing | Study | Why |
|--------------------------|-------|-----|
| List of many records with filters | Stripe payments list, Linear issue list, Sentry issue stream | Three different answers to filter placement and saved views |
| Master-detail (list + record) | Superhuman, Sentry, Retool, mail clients generally | Split-pane vs drawer vs navigate-away tradeoffs |
| Object detail page | Stripe payment detail, GitHub PR, Shopify order | Header anatomy, metadata layout, activity timeline |
| Dashboard | Vercel project overview, Datadog, Plausible | Purpose-driven layout: monitor vs explore vs report |
| Settings | Stripe settings, GitHub settings, Vercel project settings | Scope separation (account/org/project) done well |
| Onboarding / first-run | Linear, Notion, Vercel | Seed data vs guided setup vs teach-in-the-empty-state |
| Command palette | Raycast, Linear, VS Code, GitHub `⌘K` | Ranking, scoping, arguments |
| Permission / access denied | GitHub, Notion | Explaining instead of hiding, with a request-access path |
| Bulk operations | Gmail, Linear, Shopify | Select-all-across-pages semantics and the sticky action bar |
| Multi-step creation | Stripe Connect onboarding, Vercel new-project | Wizard with resumable progress |
| Log / event stream | Vercel build logs, Datadog logs, Sentry | Streaming, follow-tail, search-in-stream |
| Editor-adjacent UI | Notion, Figma, Linear's editor | Contextual toolbars and slash commands |
| Empty state that teaches | Notion, Linear, Airtable | The empty state as the onboarding surface |
| Pricing/usage/billing inside an app | Stripe, Vercel, Twilio | Usage meters, quota warnings, upgrade paths that aren't hostile |

---

## 4. Deep Reads: Five Patterns Worth Copying

### 4.1 Linear — speed as a visible design property

What they did: treated latency as a design constraint rather than an engineering detail. Local-first data, optimistic mutation, and animations short enough (~100-150ms) that they never gate an action.

Transferable rules:
- Every mutation renders immediately and reconciles later; failures surface as an inline revert with an explanation, not a blocking modal.
- Any action reachable by mouse is reachable by shortcut and by the command palette. Three paths, one behavior.
- Configuration is minimized in favor of strong defaults. Fewer settings means fewer states to design and fewer ways to make the product ugly.

What *not* to take: the aesthetic (dark, purple-tinted, very low contrast in places) is brand-specific and some of its contrast choices fail WCAG AA.

### 4.2 Stripe — data density with trust

What they did: made dense financial tables readable through typographic discipline rather than decoration.

Transferable rules:
- Tabular numerals, right-aligned amounts, currency codes in a muted weight, monospace for IDs.
- Every row links to a detail page with an identical header structure, so the user learns one layout and reuses it across twenty object types.
- Filters compile into a visible summary ("3 filters") that can be saved as a view and shared by URL.
- Error and edge copy is written like documentation: what happened, why, what to do.

### 4.3 Vercel — restraint in a technical product

What they did: kept a complex platform calm using an almost entirely neutral palette, small status dots instead of colored banners, and no gratuitous elevation.

Transferable rules:
- Status can be a 6-8px dot plus a text label; it does not need a filled badge on every row.
- Real-time output (build logs) gets a genuine streaming design with follow-tail and a clear terminal state — not a spinner.
- Chrome stays quiet: single-weight sidebar, 1px dividers, no gradients, brand color reserved for the primary action.

### 4.4 Notion — chrome that gets out of the way

What they did: hid nearly all controls until hover or focus, letting content own the screen, with a universal `/` entry point for anything else.

Transferable rules:
- Progressive disclosure of controls is viable *if* there is a keyboard path and a persistent alternative — hover-only would otherwise exclude touch and keyboard users.
- One universal command entry point (`/` or `⌘K`) removes pressure to surface every feature in the chrome.
- The same underlying data offered as multiple views (table/board/calendar) is often better than designing three separate features.

### 4.5 Sentry — turning volume into a queue

What they did: reframed "a firehose of errors" as "a prioritized list of decisions," with grouping, counts, trends, and a clear next action per item.

Transferable rules:
- When data volume is the problem, the design answer is aggregation plus ranking, not a bigger table.
- Each row carries the three facts needed to triage (what, how often, trending which way) and nothing else; detail lives one click away.
- Give every item an explicit disposition (resolve, ignore, assign) so the list can be driven to zero.

---

## 5. Category Conventions

Users arrive with expectations set by the category leader. Deviating costs learning time, so deviate only where you are genuinely better.

| Category | Conventional shell | Conventional home | Conventions users expect |
|----------|-------------------|-------------------|--------------------------|
| Developer platform | Left sidebar, org/project switcher top-left | Project list or activity | Dark mode, monospace for identifiers, copy buttons, API keys page, logs |
| Analytics | Top nav + global time range | Overview dashboard | Date-range presets, comparison to previous period, click-a-value-to-filter, export |
| CRM / sales | Left sidebar + record tabs | Pipeline or today's queue | Board view, activity timeline on every record, bulk edit, saved views |
| Commerce admin | Left sidebar, resource-per-item | Orders needing action | Index page per resource with identical anatomy, status badges, fulfillment flows |
| Communication | Persistent left rail + channel list + thread pane | Unread | Unread hierarchy, presence, keyboard nav, threading |
| Project / issue tracking | Left sidebar, view switcher | My issues | Board/list toggle, filters as saved views, keyboard shortcuts, quick-add |
| Monitoring / ops | Top nav + time range + environment selector | Service health | Environment banner, drill-down, alert states, on-call context |
| Internal admin | Left sidebar, thin chrome | Search or record list | Master-detail, inline edit, audit trail, impersonation banner |

**Do:** adopt the conventional shell for your category, then differentiate on the two or three screens where your product is actually distinctive.
**Don't:** invent a novel navigation model to signal innovation. Novel navigation is a tax paid by every user on every session.

---

## 6. What Not to Copy

| Tempting thing | Why it fails when copied |
|----------------|--------------------------|
| Linear's low-contrast dark theme | Tuned for a specific brand and audience; often fails 4.5:1 and hurts in bright rooms |
| Notion's hover-reveal controls | Only works because there is a complete keyboard path underneath; copy the reveal without the path and you break touch and AT users |
| Big-product information architecture | Slack and GitHub have IA shaped by a decade of features; a 6-screen product with that IA reads as empty |
| Dashboard-builder flexibility | Drag-resize dashboards look impressive, cost enormous effort, and most users never rearrange anything. Ship good fixed layouts first |
| Dribbble/Behance app concepts | Non-functional: no empty states, no long strings, no error handling, no accessibility, fictional data. Study craft details only |
| Marketing-site aesthetics inside the app | Hero type scales, gradients, and 96px section padding destroy density and make tools slow to use |
| Real-time everything | Live-updating rows fight the user's reading position. Prefer a "3 new items — refresh" affordance |
| AI chat bolted onto every screen | Only justified where the task is genuinely open-ended; elsewhere it hides deterministic features behind a guessing game |

---

## 7. The Precedent Ritual

Run this before designing a new screen. Twenty minutes, and it prevents most structural mistakes.

- [ ] Name the screen's job in one sentence ("triage failing deployments", not "deployments page")
- [ ] Pick 3 products that solve the same *structural* problem (not necessarily the same industry)
- [ ] For each, capture: the shell, where the primary action lives, how filtering works, what the empty state says, what happens on error
- [ ] Note the defaults: default sort, default filter, default view, what's collapsed
- [ ] Note the density: rows visible without scrolling at 1440×900
- [ ] Write down the one thing each does better than the others
- [ ] Decide explicitly which convention you are adopting and which single one you are breaking, and why
- [ ] Record that decision in the design brief so it survives review

> Then run the generated design through the diagnostic pass in [./elegance-playbook.md §13](./elegance-playbook.md#13-the-diagnostic-pass) and score it with [../eval/rubrics/app-ui-rubric.md](../../eval/rubrics/app-ui-rubric.md).

---

## References

- [./elegance-playbook.md](./elegance-playbook.md) — The corrective rules and diagnostic pass
- [./app-shell.md](./app-shell.md) — Shell archetypes matching the category conventions above
- [./data-display.md](./data-display.md) — Table, filter, and saved-view mechanics
- [./states.md](./states.md) — Empty, loading, error, and permission states
- [./dashboards.md](./dashboards.md) — Dashboard purpose and layout
- [./keyboard-and-power-users.md](./keyboard-and-power-users.md) — Command palette and shortcut models
- [./resources.md](./resources.md) — Pattern libraries, design systems, books, and tooling
- [../eval/rubrics/app-ui-rubric.md](../../eval/rubrics/app-ui-rubric.md) — Weighted application UI scoring

---
*Version: 0.1.0*
