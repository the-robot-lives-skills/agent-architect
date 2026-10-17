# Search & Findability

> Helping a user find something when they don't know where it lives — browse, filter, search, facets, and AI query, chosen by collection size and by how well-formed the user's intent is.

`./data-display.md` covers *filtering a list the user is already looking at* (column filters, facet sidebars scoped to one table). This file covers *global findability* — how a user gets from "I don't know where this is" to the record, across the whole app, before they've landed on any particular view.

## Table of Contents

- [1. The Findability Toolkit](#1-the-findability-toolkit)
- [2. Global Search Anatomy](#2-global-search-anatomy)
- [3. Search Box vs Command Palette](#3-search-box-vs-command-palette)
- [4. Instant vs Submitted Search](#4-instant-vs-submitted-search)
- [5. Result Design](#5-result-design)
- [6. Ranking](#6-ranking)
- [7. Typo Tolerance, Synonyms & Stemming](#7-typo-tolerance-synonyms--stemming)
- [8. Scoping](#8-scoping)
- [9. Faceted Search](#9-faceted-search)
- [10. Zero-Results Design](#10-zero-results-design)
- [11. Recent Searches & Empty-State Suggestions](#11-recent-searches--empty-state-suggestions)
- [12. Search-in-Page vs Search-the-App](#12-search-in-page-vs-search-the-app)
- [13. Deep-Linking a Search](#13-deep-linking-a-search)
- [14. Performance Targets](#14-performance-targets)
- [15. Analytics Worth Capturing](#15-analytics-worth-capturing)
- [16. Accessibility](#16-accessibility)
- [17. Failure Modes](#17-failure-modes)
- [References](#references)

---

## 1. The Findability Toolkit

Seven mechanisms solve "help the user find X," and each wins under different conditions. Picking the wrong one is the most common findability mistake — a faceted sidebar on a 40-item list, or a bare search box on a 12-item settings page, both cost more than they return.

### 1.1 By Collection Size

| Collection size | Best primary mechanism | Why |
|---|---|---|
| ≤20 items | **Browse** (a visible list/nav, no search box) | Search adds a decision ("what do I type?") to a set small enough to just scan |
| 20–200 items | **Filter** (in-view, per `./data-display.md`) | The set fits a filter bar; global search is overkill for one collection |
| 200–5,000 items | **Filter + local search** | Filtering narrows by known attributes; a search box handles free-text recall |
| 5,000–100,000 items | **Faceted search** | Facet counts guide a user who doesn't know the vocabulary of the collection |
| >100,000 items or spanning collections | **Global search** (ranked, typo-tolerant) | No filter UI scales to cross-entity, cross-attribute recall at this size |
| Any size, recurring query | **Saved views** | The user already knows the query; re-running it should cost one click |
| Any size, short-term recall | **Recents** | "I was just looking at this" is not a search problem, it's a memory-aid problem |
| Any size, habitual destination | **Favorites/pins** | The user revisits the same handful of records regardless of collection size |
| Any size, intent is fuzzy or compound | **AI / natural-language query** | "Show me failed runs from last week that Kim owns" has no single filter/facet mapping |

### 1.2 By Whether the User Knows What They're Looking For

| User's state | Mechanism | Reason |
|---|---|---|
| Knows the exact name/ID | Search box, instant, exact-match-first ranking | Fastest path is typing the identifier and hitting Enter on result 1 |
| Knows some attributes, not the exact record | Faceted search or filter panel | Narrowing by known attributes beats guessing search terms |
| Knows the record exists but not any identifying text | Browse + recents + favorites | There's nothing to type; navigation and memory aids are the only tools |
| Doesn't know if it exists, or what it would be called | Global search with generous typo tolerance + "did you mean" | The system must do the vocabulary work the user can't |
| Has a compound, fuzzy, or comparative intent | AI/natural-language query | "This but faster" or "the ones like the failed one from Tuesday" isn't a filter combination |
| Returning to a task from earlier today | Recents | Recency beats every ranking algorithm for this specific case |

**Do:** offer at least two of these on any page above ~200 records — typically local filter plus global search, with recents in the empty state of search.
**Don't:** build faceted search for a 40-row settings table because "search is good UX." Below ~200 items, facets add a permanent 240px sidebar to answer a question a filter dropdown answers in one click.

---

## 2. Global Search Anatomy

```
┌──────────────────────────────────────────────────────────────────────────┐
│  ☰  Acme            [ 🔍  Search everything…            ⌘K ]     👤 Kim  │  app shell header
└──────────────────────────────────────────────────────────────────────────┘
                                    │ click / ⌘K
                                    ▼
┌──────────────────────────────────────────────────────────────────────────┐
│  🔍  atlas                                              [ This project ▾]│  scope chip, changeable
├──────────────────────────────────────────────────────────────────────────┤
│  RUNS (3 of 41)                                                          │
│  ▶ atlas-4192   ● Failed · prod · 2m ago         …in "atlas-4192-retry" │
│  ▶ atlas-4191   ● Passed · prod · 12m ago                                │
│  ▶ atlas-4188   ○ Queued · staging · 1h ago                              │
│     See all 41 in Runs →                                                 │
│                                                                           │
│  PROJECTS (1)                                                            │
│  ▶ Atlas Migration                               owner: Kim · 12 members │
│                                                                           │
│  DOCS (2 of 6)                                                           │
│  ▶ Atlas rollback runbook                match: "…roll back atlas via…" │
│     See all 6 in Docs →                                                  │
├──────────────────────────────────────────────────────────────────────────┤
│  ↑↓ navigate   ↵ open   ⌘↵ open in new tab   esc close                  │
└──────────────────────────────────────────────────────────────────────────┘
```

### 2.1 Placement in the Shell

| Placement | Use when | Notes |
|---|---|---|
| Persistent input in the top bar | Search is a top-3 task in the product | Always visible; no discovery cost, but competes for header width |
| Icon that expands to an input | Search is used, but not constantly | Saves header width; must still be reachable by keyboard without a click |
| `⌘K` overlay only, no visible input | Command palette is the primary entry point | Fastest for power users; invisible to anyone who doesn't know the shortcut — pair with a visible icon regardless |

**Rule:** if global search exists, it must have a **visible** entry point somewhere in the shell, even when `⌘K` is the primary path. A shortcut-only feature is undiscoverable to the majority of users who never learn shortcuts (see [./keyboard-and-power-users.md](./keyboard-and-power-users.md)).

### 2.2 `⌘K` vs `/`

| Shortcut | Convention | Use when |
|---|---|---|
| `⌘K` / `Ctrl+K` | Desktop-app and modern-SaaS convention (Slack, Linear, GitHub, Superhuman) | Default choice for a command-palette-style global search |
| `/` | Web-native convention (Gmail-era, Vim-influenced tools, docs sites) | Product is content/document-heavy and keyboard users expect a browser-like "focus search" gesture |
| Both | Large surface area, mixed audience | Bind both to the same action; never make them do different things |

Never bind `/` unconditionally without checking focus context — if it fires while a text input already has focus, it types a literal `/` instead of opening search. Guard: only intercept `/` when `document.activeElement` is not an editable element.

---

## 3. Search Box vs Command Palette

A search *box* returns records. A *command palette* returns records **and** actions ("Create run", "Go to Settings", "Invite teammate"). They look identical collapsed, which is why teams conflate them and then either bury actions no one finds, or clutter every search with commands no one wanted.

| | Search box | Command palette |
|---|---|---|
| Returns | Entities/records only | Entities + navigation targets + actions |
| Query style | Free text matched against content | Free text matched against content, titles, and verb phrases ("new", "invite") |
| Result grouping | By entity type | By type, with **Actions** typically pinned first for exact verb matches |
| Keyboard result | Opens the record | Opens the record, navigates, or executes the action directly |
| Right fit for | Products where "find a record" dominates usage | Products where "do a thing" and "find a thing" are equally common |

### 3.1 When to Merge Them

Merge into one command palette when:
- The product already has more than ~15 named actions users trigger via menus (a palette collapses menu-hunting).
- Power users are a meaningful segment (internal tools, admin panels, IDE-adjacent products).
- Actions and records share a namespace conceptually (e.g., typing a project name should offer both "open Atlas Migration" and "create a run in Atlas Migration").

Keep them separate when:
- The audience is majority non-technical and a mixed action/record list reads as clutter or risk (accidentally triggering "Delete" from a search result is a real failure mode — see [./overlays.md §6.4](./overlays.md#64-confirmation-vs-undo)).
- Actions have side effects serious enough that they deserve their own confirmation flow, not a one-keystroke palette execution.

**If merged:** visually separate the **Actions** group from entity results (different icon treatment, e.g. a `⌘` glyph prefix), and never let a destructive action be the top-ranked result for an ambiguous query.

---

## 4. Instant vs Submitted Search

| Mode | Behavior | Use when |
|---|---|---|
| **Instant** | Results update as the user types, debounced | Query is cheap (indexed, cached, or client-side), and results are read-only |
| **Submitted** | Results appear only on Enter / explicit submit | Query is expensive, has side effects, or the result set could be destructive to act on quickly |

### 4.1 Debounce Values

| Context | Debounce | Reason |
|---|---|---|
| Local/client-side search (in-memory index) | **150ms** | Round-trip is free; the delay exists only to avoid re-rendering on every keystroke |
| Server-side global search, indexed | **250ms** | Balances perceived responsiveness against request volume — cuts ~60% of requests a 0ms debounce would send |
| Server-side search hitting a live/uncached query path | **300ms** | The higher end of the range buys real load reduction when each query is not free |

Below 150ms, the debounce does nothing perceptible. Above 300ms, users perceive lag on their own typing rhythm (average typing produces a keystroke every 150–250ms, so a 300ms+ debounce starts feeling like "the box is behind me").

### 4.2 When Instant Is Wrong

| Situation | Why instant fails | Use instead |
|---|---|---|
| The query is expensive (full-text scan of a huge unindexed table, a join across services) | Every keystroke fires a costly query; typing "atlas" fires 5 queries where 1 was needed | Submitted search, or instant only after the index/cache is confirmed cheap |
| The search scope is destructive-adjacent (e.g., "search records to bulk-delete") | Instant results invite fast, low-friction selection into a dangerous action before the user has finished specifying intent | Submitted search with an explicit review step before any bulk action |
| The query requires structured parsing before it's meaningful (a query-language box, `status:failed env:prod`) | Partial input ("status:fail") is a syntax error mid-type, not a smaller result set | Instant preview of syntax validity, submitted for the actual query |
| Rate-limited or metered backends (paid external API per search call) | Instant search multiplies API cost per user session | Submitted search, or aggressive debounce + minimum query length (see below) |

**Rule:** below a **2-character** minimum, never fire a query at all — a single character returns a firehose of near-random matches and costs the same as a real query.

---

## 5. Result Design

### 5.1 Grouping by Type

Group results by entity type with a visible header (`RUNS`, `PROJECTS`, `DOCS`) and a per-group cap (typically 3–5 in the palette, more on a dedicated results page). Type grouping lets a user scan for the *kind* of thing they're picturing without reading every result's full text.

### 5.2 Three Facts Per Result

Every result row shows exactly **three facts**, no more: the primary identifier, one or two disambiguating attributes, and recency. More than three facts turns a scannable list into a second table.

```
▶ atlas-4192          ● Failed · prod              2m ago
  ↑ identifier         ↑ 1-2 disambiguators          ↑ recency
```

### 5.3 Snippet with Match Highlighting

When the match occurred in a field other than the title (a doc body, a comment, a description), show a short snippet with the matched substring wrapped in `<mark>`, truncated to ~80 characters centered on the match — not from the start of the field:

```tsx
function snippet(text: string, matchStart: number, matchLen: number, radius = 40) {
  const start = Math.max(0, matchStart - radius);
  const end = Math.min(text.length, matchStart + matchLen + radius);
  const prefix = start > 0 ? "…" : "";
  const suffix = end < text.length ? "…" : "";
  return { pre: prefix + text.slice(start, matchStart),
           match: text.slice(matchStart, matchStart + matchLen),
           post: text.slice(matchStart + matchLen, end) + suffix };
}
```

### 5.4 Entity Icons

Give every entity type a distinct, consistent icon (not just color) reused everywhere that type appears — search results, breadcrumbs, notifications. A user who has learned "the run icon looks like this" scans results by icon shape before reading any text.

### 5.5 Keyboard Traversal

| Key | Action |
|---|---|
| `↓` / `↑` (or `Tab`/`Shift+Tab`) | Move selection between results, wrapping within the list, crossing group boundaries |
| `Enter` | Open the selected result |
| `⌘+Enter` / `Ctrl+Enter` | Open in a new tab (only if the result is a real link — see [./data-display.md §16](./data-display.md#16-datatable-api-sketch) on `rowHref`) |
| `Esc` | Close the search surface, return focus to the trigger |

### 5.6 "See All N in X"

Every truncated group ends with a **"See all N in Runs →"** row that submits the query scoped to that one entity type on a full results page or filtered list view — never a dead end where 3 of 41 results is presented as if it were complete.

---

## 6. Ranking

### 6.1 Why Recency + Frequency Beats Pure Relevance

Pure text relevance (TF-IDF/BM25-style scoring) answers "which document's text best matches these terms." App search answers a different question: "which record does *this user* mean." For app search, two additional signals usually dominate relevance:

- **Recency**: a record the user viewed, edited, or that changed in the last hour is far more likely to be the one they mean than a textually-cleaner match from six months ago.
- **Frequency**: records the user (or their team) opens often are more likely destinations than a one-time match, all else equal.

A practical blended score:

```
score = w1 * text_relevance + w2 * recency_decay(last_viewed_at) + w3 * log(1 + open_count_30d)
```

Weight recency heavily for personal/workspace search (`w2` comparable to or larger than `w1`); weight text relevance more heavily for content/document search where the corpus is large and impersonal (a knowledge base, public docs).

### 6.2 Exact-Match Priority

Regardless of the blended score, an **exact ID or exact-name match** always ranks first, unconditionally. A user who types `atlas-4192` typed the identifier for a reason — burying it under a "more relevant" fuzzy match on a differently-named record is the single most common ranking complaint in app search.

---

## 7. Typo Tolerance, Synonyms & Stemming

These are UX concerns, not just search-engine configuration — the product decision (how forgiving should this be?) belongs with design, even though the implementation lives in the search backend.

| Concern | What it solves | Risk if overtuned |
|---|---|---|
| **Typo tolerance** (edit-distance fuzzy match, e.g. 1 edit for ≤5 chars, 2 for longer) | "atals" finds "atlas" | Too loose ⇒ short queries match unrelated terms (`"run"` matching `"ruin"`); scale tolerance to query length |
| **Synonyms** (curated list: "org" ↔ "organization", "env" ↔ "environment") | Internal jargon and abbreviations resolve to the same records | A generic synonym dictionary imported wholesale introduces wrong matches for domain-specific terms — curate per product, don't accept a stock thesaurus |
| **Stemming** (run/runs/running treated as one root) | Plural/verb-form mismatches don't produce zero results | Aggressive stemming can conflate distinct concepts ("test" and "testing" as a product feature name vs the verb) — verify against real query logs, not assumption |

**Do:** tune typo tolerance to be more forgiving as the query gets longer — a 3-character query has almost no room for edit distance without becoming meaningless; a 12-character query can tolerate 2 edits safely.
**Don't:** apply the same fuzzy-match aggressiveness to an ID/code field as to a natural-language field. IDs (`atlas-4192`) should require near-exact match; free text should be forgiving.

---

## 8. Scoping

Every global search operates over a scope, and that scope must be **visible and changeable**, never implicit.

```
┌──────────────────────────────────────────────────────────────┐
│  🔍  atlas                                  [ This project ▾]│
└──────────────────────────────────────────────────────────────┘
                                                    │
                                          ┌─────────▼──────────┐
                                          │ ○ This project      │
                                          │ ● Everything         │
                                          │ ○ Runs only          │
                                          │ ○ Docs only           │
                                          └──────────────────────┘
```

| Rule | Reason |
|---|---|
| Default scope = the context the user is already in (current project, current workspace) | Most searches are about "here," and a narrower default returns fewer, more relevant results faster |
| Scope chip always visible next to the input, even collapsed | A user who gets zero results must be able to see *why* — an invisible scope is indistinguishable from "nothing exists" |
| Widening scope is one click from the zero-results state | See [§10](#10-zero-results-design) — this is the single highest-leverage recovery action |
| Scope persists per search surface, not globally forever | A user who explicitly chose "Everything" for one query shouldn't be silently narrowed on the next, but a scope chosen a week ago for a different task shouldn't stick either — persist per session, not permanently |

---

## 9. Faceted Search

Faceted search combines free-text search with checkbox-style attribute filters that show live counts, letting a user narrow without knowing the exact vocabulary in advance (see [§1](#1-the-findability-toolkit) for when this beats plain filtering).

### 9.1 Facet Selection & Ordering

| Rule | Spec |
|---|---|
| Facet order | Highest-discriminating-power first (the facet that most evenly splits the current result set), not alphabetical |
| Facet count | Facets ≤6 candidate fields shown expanded; more behind a "More filters" disclosure, per [./data-display.md §6.1](./data-display.md#61-choosing-a-filter-mechanism) |
| Values per facet | Show top 5–8 values by count, with a "Show more" expansion — never dump 40 checkboxes |

### 9.2 Counts & Multi-Select Semantics

- Show a live count next to each facet value: `Failed (42)`. Counts reflect the result set **after all other active facets**, so they answer "if I also select this, how many results remain" — not the count against the unfiltered collection.
- **Within one facet group, multi-select is OR** ("Status: Failed or Queued" — either matches).
- **Across facet groups, combination is AND** ("Status: Failed" AND "Env: prod" — both must match).
- State this behavior once, visibly, if it's ever ambiguous to your audience (a small "matches any of the selected values" caption under a facet group the first time it's used).

### 9.3 Zero-Result Facets

Never hide a facet value that would produce zero results given the current selection — **disable it and keep it visible**, with its count showing `(0)`. Hiding options makes the vocabulary of the collection feel unstable ("where did that option go?"); disabling keeps the full shape of the data visible while being honest about what's reachable from here.

---

## 10. Zero-Results Design

This is the single most important state in any search or findability system, because it is the moment a user is most likely to conclude "this doesn't have what I need" and leave — often incorrectly.

**Never show a bare "No results."** A zero-results state must answer three things: what was searched, why it might be empty, and what to do next.

```
┌──────────────────────────────────────────────────────────────┐
│                                                                │
│                         🔍                                    │
│         No results for "atlas-99" in Runs                    │
│         with 3 filters applied (Status: Failed,               │
│         Env: prod, Started: Last 24h)                         │
│                                                                │
│         Try:                                                  │
│         • [ Clear filters ]                                   │
│         • [ Search all projects ] instead of "Atlas Migration"│
│         • Check the spelling — did you mean "atlas-9"?        │
│                                                                │
└──────────────────────────────────────────────────────────────┘
```

| Element | Required | Reason |
|---|---|---|
| Restated query | Yes | The user needs to confirm the system understood what they typed |
| Restated scope + active filters | Yes | Zero results with 3 invisible filters applied reads as "nothing exists"; naming them reveals the actual cause |
| At least one relaxation action | Yes | "Clear filters" or "widen scope" turns a dead end into a two-click recovery |
| "Did you mean" for likely typos | When edit-distance to a real term is ≤2 | Cheapest possible save — most zero-result queries are one typo away from a hit |
| Offer to search a wider scope explicitly | Yes, when scope is narrower than "everything" | Directly actionable, not just a suggestion to "try again" |
| Generic empty-state illustration only | No — never *only* an illustration | A picture with no text or actions is decoration, not a recovery path |

> General empty/loading/error state patterns: [./states.md](./states.md). This section specializes that guidance for the zero-results-from-search case specifically.

---

## 11. Recent Searches & Suggestions on Empty

An empty query box (focused, nothing typed) is not an empty state — it's a prediction opportunity. Populate it:

| Content | When to show | Cap |
|---|---|---|
| Recent searches (the literal query strings) | Always, if the user has search history | 5 |
| Recently viewed records | If recent searches are sparse or absent (new user) | 5 |
| Suggested/popular searches (org-wide) | New user with no personal history at all | 5 |

```tsx
function EmptyQuerySuggestions({ recentQueries, recentRecords }: Props) {
  if (recentQueries.length > 0) {
    return <SuggestionList label="Recent searches" items={recentQueries} onSelect={runQuery} />;
  }
  if (recentRecords.length > 0) {
    return <SuggestionList label="Recently viewed" items={recentRecords} onSelect={openRecord} />;
  }
  return <SuggestionList label="Popular" items={orgPopularSearches} onSelect={runQuery} />;
}
```

**Don't** show a blank dropdown on focus. An empty affordance where a useful one was possible is a wasted interaction — the user already paid the cost of opening search.

---

## 12. Search-in-Page vs Search-the-App

`⌘F` (or `Ctrl+F`) is the browser's native find-in-page. Global app search competing for the same shortcut is a recurring conflict.

| Rule | Spec |
|---|---|
| Never intercept `⌘F` | Browser find-in-page is a deeply learned, cross-site expectation; hijacking it to open app search breaks a muscle-memory action users rely on for *this exact page* |
| Bind app search to a different shortcut | `⌘K` or `/` (see [§2.2](#22-k-vs-)), never `⌘F` |
| If the app has a custom in-page find (e.g., inside a code viewer or a virtualized table where `⌘F` can't see off-screen content) | Use a visually distinct in-page find bar (bottom-right overlay, not full-screen), bound to a different shortcut or scoped explicitly to that component's focus, and say so ("Search within this file") so it's never confused with global search |
| Virtualized content | Since `⌘F` cannot find text that isn't in the DOM (see [./data-display.md §13](./data-display.md#13-performance--virtualization)), provide an explicit in-component search when virtualizing — this is the direct mitigation for that tradeoff |

---

## 13. Deep-Linking a Search

Encode the query in the URL: `?q=atlas&scope=project&filters=status:failed`. This makes a search:

- **Bookmarkable** — a support engineer can save "all failed prod runs" as a link.
- **Shareable** — pasting the URL reproduces the exact same result set for a teammate.
- **Back-button correct** — navigating back from a result returns to the search state, not an empty box.

Use `history.replaceState` while the user is actively typing (avoid polluting back-history with every keystroke), and `history.pushState` on submit or on selecting a result — the same rule as filter state in [./data-display.md §6.3](./data-display.md#63-rules).

---

## 14. Performance Targets

| Search type | Target (p95) | Beyond target |
|---|---|---|
| Local/client-side (in-memory index, small dataset) | **<150ms** | Show a skeleton state; investigate the index size or move server-side |
| Server-side, indexed | **<500ms** | Show a progress indicator; investigate query plan or add caching |
| Any search, regardless of backend | Skeleton/loading indicator appears only **after 200ms** | Below 200ms, a flash of loading state reads as jank, not helpfulness — perceived-performance research consistently puts the "instant" threshold at ~100–200ms |

**Do:** dim (not blank) existing results while a refined query loads, matching the pattern in [./data-display.md §7](./data-display.md#7-search) — a search box that blanks its own results on every keystroke looks broken even when it's fast.

---

## 15. Analytics Worth Capturing

| Metric | Why it matters |
|---|---|
| **Zero-result queries** (the literal query strings, ranked by frequency) | This is a product roadmap, not a search-quality metric — a term that returns nothing repeatedly means either content is missing, a synonym is missing, or a feature doesn't exist yet and users are asking for it by name |
| Query → no click (result shown but nothing selected) | The result set exists but ranking or snippet quality failed to convince the user any result was the one they wanted |
| Time from query to selection | A long delay before clicking suggests the user is reading multiple results to disambiguate — a signal that result facts (§5.2) aren't sufficient |
| Scope-widening rate | How often users have to escalate from a narrow default scope to "everything" — a high rate means the default scope is wrong |
| Repeat identical queries within a session | A user re-running the same search suggests the first attempt's results weren't retained (no "recent" surface, or navigation lost their place) |
| Query reformulation chains (query A → query B within N seconds) | Reveals the vocabulary gap directly — B is usually the term that should have been a synonym for A |

Route the zero-result-query list to whoever owns content/feature backlog on a recurring cadence (weekly is typical) — it is free, unsolicited user research.

---

## 16. Accessibility

### 16.1 Roles

Global search is a **combobox** pattern: an input with an associated popup listbox of suggestions.

```html
<div role="combobox" aria-expanded="true" aria-haspopup="listbox"
     aria-owns="search-results" aria-controls="search-results">
  <input type="text" aria-autocomplete="list" aria-activedescendant="result-atlas-4192"
         aria-label="Search everything" />
</div>
<ul role="listbox" id="search-results">
  <li role="option" id="result-atlas-4192" aria-selected="true">atlas-4192 · Failed · prod</li>
  <li role="option" id="result-atlas-4191" aria-selected="false">atlas-4191 · Passed · prod</li>
</ul>
<div aria-live="polite" class="sr-only" id="search-status">
  41 results for atlas. 3 shown in Runs.
</div>
```

| Requirement | Detail |
|---|---|
| `role="combobox"` on the input's container, `aria-expanded` reflecting whether results are showing | Standard combobox contract screen readers already know how to operate |
| `aria-activedescendant` on the input, pointing at the currently arrow-key-selected result's `id` | Lets a screen reader announce the active option without moving DOM focus off the input — focus must stay in the input the entire time |
| Result count announced via a **polite** live region, debounced to fire once per settled query, not once per keystroke | Announcing every keystroke's interim count is disorienting; announce the final count after results settle |
| Focus never leaves the input during arrow-key navigation | Moving actual DOM focus to each result as the user arrows through would fire a storm of focus events and break the combobox contract |
| `Esc` returns focus to the triggering element (the search icon/shortcut origin), not to `<body>` | Consistent with modal/drawer focus-return rules in [./overlays.md §2.5](./overlays.md#25-focus-management) |
| The search surface itself must not be a focus trap | Unlike a modal, a search overlay dismisses on outside click/`Esc` without holding focus hostage — it's a transient overlay, not a blocking one |

### Section checklist

- [ ] Findability mechanism chosen from [§1](#1-the-findability-toolkit) by collection size and user certainty, not by default habit
- [ ] Global search has a visible entry point in the shell, even when `⌘K`/`/` also works
- [ ] Search box vs command palette decided deliberately; destructive actions never top-ranked
- [ ] Debounce set correctly for the query's cost (150–300ms); instant search never used for expensive or destructive queries
- [ ] Results grouped by type, capped per group, three facts per result, "See all N" on every truncated group
- [ ] Ranking blends recency + frequency, not pure text relevance; exact ID/name match always ranks first
- [ ] Typo tolerance scaled to query length; IDs stay near-exact match
- [ ] Scope is visible, changeable, and defaults to current context
- [ ] Facet counts reflect current selection; zero-count facets disabled, not hidden
- [ ] Zero-results state names the query, scope, and filters, and offers at least one relaxation action
- [ ] Recent searches and suggestions populate the empty query state
- [ ] `⌘F` never intercepted; app search bound to a distinct shortcut
- [ ] Query state encoded in the URL (`?q=`)
- [ ] Performance targets met: <150ms local, <500ms server, skeleton only after 200ms
- [ ] Zero-result query log routed to product/content backlog on a recurring cadence
- [ ] Combobox/listbox roles correct; `aria-activedescendant` used; result count announced politely; focus never trapped

---

## References

- [./data-display.md](./data-display.md) — filtering a known list, facet sidebars scoped to one table, search-within-a-table
- [./app-shell.md](./app-shell.md) — shell placement, URL-as-state conventions
- [./overlays.md](./overlays.md) — the search overlay/palette as a surface, focus management, motion
- [./keyboard-and-power-users.md](./keyboard-and-power-users.md) — `⌘K` conventions, shortcut discoverability, palette actions
- [./states.md](./states.md) — general empty/loading/error state patterns this file specializes for search
- [./ai-surfaces.md](./ai-surfaces.md) — natural-language query design, intent parsing, and confidence display
- [./onboarding-and-settings.md](./onboarding-and-settings.md) — first-run coach marks for search discoverability
- [./elegance-playbook.md](./elegance-playbook.md) — restraint heuristics applied to result density
- [./exemplars.md](./exemplars.md) — annotated search/palette implementations from shipped products
- [../patterns/components.md](../patterns/components.md) — combobox, listbox, and chip component conventions
- [../patterns/interaction.md](../patterns/interaction.md) — debounce and motion timings
- [../patterns/accessibility.md](../patterns/accessibility.md) — combobox ARIA pattern, live regions
- [../design-tokens.md](../design-tokens.md) — spacing and elevation tokens used in the search overlay
- [../eval/rubrics/app-ui-rubric.md](../../eval/rubrics/app-ui-rubric.md) — scoring findability in a design review

---

*Version: 0.1.0*
