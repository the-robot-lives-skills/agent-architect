---
name: site-walkthrough
description: >
  Model websites as structured inventories, generate directed task-flow graphs
  for user journey validation, and run persona-driven journey logs that capture
  how different users experience each step. Use this skill when the user wants to
  map a site's pages and elements, define user goals as step-by-step task graphs,
  generate walkthrough scripts with conditional branching, validate that users can
  complete key tasks on a site, audit site usability through goal-directed analysis,
  simulate how users with disabilities or constraints experience a site, or generate
  accessibility and usability observation reports — even if they don't say
  "walkthrough." Also trigger when users mention user journey testing, task flow
  analysis, goal-directed task analysis, GDTA, cognitive walkthrough, site QA,
  usability walkthrough, task completion graph, site inventory, persona testing,
  accessibility walkthrough, journey log, or usability observation.
---

# Site Walkthrough

Model websites as structured YAML inventories and generate directed task-flow graphs that validate whether users can accomplish goals — with conditional branching, fallback paths, and completion criteria.

## Overview

Combines site inventory management with goal-directed task analysis. It provides:

- **Site registry** — YAML-based site inventories under `.npl/sites/{domain}/` capturing pages, elements, navigation, and affordances
- **Task-flow graphs** — Directed graphs modeling user goals as sequences of actions with success/failure/conditional edges
- **Walkthrough generation** — Executable Mermaid/script output for each task flow, suitable for manual QA or automated testing
- **Conditional branching** — "If X not found, do Y" fallback logic built into every graph
- **Completion validation** — Each flow defines what "done" looks like and how to verify it
- **Journey logs** — Persona-driven observation journals that capture how different users *experience* each step — performance, accessibility, cognitive load, emotional friction

## Core Philosophy

**Four Principles:**

1. **Sites are data, not prose** — Capture site structure as machine-readable YAML, not descriptions; this enables graph generation and diffing across versions
2. **Goals drive graphs** — Every task flow starts from a user goal ("buy a ticket," "find the FAQ"), not from a page inventory; the graph is goal-directed, not sitemap-directed
3. **Failure paths are first-class** — A walkthrough that only models the happy path is incomplete; every decision node must have a fallback edge
4. **Executable over decorative** — Graphs should be runnable (as manual checklists, Playwright scripts, or Cypress flows), not just pretty diagrams
5. **Many eyes, many truths** — A sighted power-user and a screen-reader user experience the same page differently; journey logs capture these divergent realities through persona lenses

## When to Use This Skill

- **Inventorying a new site** — Register a site's pages, elements, and navigation in structured YAML
- **Defining user goals** — Break a goal ("donate to the org") into a directed task-flow graph
- **Generating QA walkthroughs** — Produce step-by-step scripts a tester can follow
- **Auditing task completability** — Check whether all critical user goals have viable paths through the site
- **Comparing site versions** — Diff two YAML snapshots to find broken paths after a redesign
- **Onboarding QA testers** — Generate visual Mermaid graphs that show exactly what to test
- **Running persona-driven journey logs** — Simulate how different users (low-vision, non-technical, slow connection, screen reader, etc.) experience a walkthrough and capture observations
- **Accessibility & usability auditing** — Surface issues that only appear through specific user lenses

> For automated browser testing implementation, see **verify** skill.
> For site SEO and discoverability audits, see **seo-guru** skill.
> For UX design and interface evaluation, see **user-experience-engineer** skill.

## Site Registry Format

Sites are stored under `.npl/sites/{domain}/`:

```
.npl/sites/
├── example.com/
│   ├── site.yaml          # Site metadata + global nav
│   ├── personas.yaml      # Persona lenses for journey logs
│   ├── pages/
│   │   ├── home.yaml      # Page inventory: elements, actions, links
│   │   ├── shop.yaml
│   │   └── checkout.yaml
│   ├── goals/
│   │   ├── purchase-item.yaml    # Task-flow graph definition
│   │   └── find-support.yaml
│   ├── walkthroughs/
│   │   ├── purchase-item.md      # Generated walkthrough script
│   │   └── find-support.md
│   ├── issues.yaml           # Issue tracker across all goals
│   ├── journals/
│   │   ├── purchase-item--maria-low-vision.md    # Journey log per persona × goal
│   │   ├── purchase-item--dave-senior.md
│   │   ├── find-support--alex-screen-reader.md
│   │   └── archive/          # Timestamped snapshots for retest diffs
│   │       └── 2026-05-28/
│   │           └── ...
└── another-site.org/
    └── ...
```

### site.yaml

```yaml
domain: example.com
name: Example Store
base_url: https://example.com
last_audited: 2026-05-28
tags: [ecommerce, b2c]

global_nav:
  - label: Home
    page: home
  - label: Shop
    page: shop
  - label: Cart
    page: cart
  - label: Support
    page: support

auth:
  login_page: login
  requires_auth_pages: [checkout, account]
```

### Page YAML (pages/*.yaml)

```yaml
page: shop
url_pattern: /shop
title: Shop — Browse Products
requires_auth: false

elements:
  - id: search-bar
    type: input
    selector: "#product-search"
    description: Product search field
    actions: [type, submit]

  - id: product-grid
    type: container
    selector: ".product-grid"
    description: Grid of product cards
    children:
      - id: product-card
        type: repeating
        selector: ".product-card"
        actions: [click]
        leads_to: product-detail

  - id: filter-sidebar
    type: container
    selector: ".filters"
    actions: [click, select]
    description: Category and price filters

  - id: pagination
    type: navigation
    selector: ".pagination"
    actions: [click]
    leads_to: shop  # self-referential

affordances:
  - search products by keyword
  - filter by category
  - filter by price range
  - browse paginated results
  - click product to view details

exit_points:
  - page: product-detail
    via: product-card click
  - page: cart
    via: global nav
  - page: home
    via: global nav
```

### Goal YAML (goals/*.yaml)

```yaml
goal: purchase-item
description: User wants to find and purchase a specific item
preconditions:
  - site is accessible
  - user has payment method
success_criteria:
  - order confirmation page displayed
  - confirmation email reference shown
estimated_steps: 6-10

flow:
  - id: start
    action: navigate
    target: home
    next: find-item

  - id: find-item
    action: search
    target: search-bar
    input: "{search_term}"
    on_success: select-item
    on_failure: browse-fallback
    note: "If search returns no results, fall back to browsing"

  - id: browse-fallback
    action: navigate
    target: shop
    next: browse-categories

  - id: browse-categories
    action: interact
    target: filter-sidebar
    input: "select category: {category}"
    next: select-item
    on_failure: escalate-no-items
    note: "Filter to relevant category and scan results"

  - id: escalate-no-items
    action: terminal
    result: failure
    reason: "No items found via search or browse"

  - id: select-item
    action: click
    target: product-card
    criteria: "matches {search_term}"
    next: add-to-cart

  - id: add-to-cart
    action: click
    target: add-to-cart-button
    next: go-to-checkout

  - id: go-to-checkout
    action: navigate
    target: checkout
    requires_auth: true
    auth_redirect: login
    next: complete-purchase

  - id: complete-purchase
    action: form-fill
    target: checkout-form
    fields:
      - payment_method
      - shipping_address
    next: confirm

  - id: confirm
    action: click
    target: place-order-button
    next: done

  - id: done
    action: terminal
    result: success
    verify: "Order confirmation visible"

variables:
  search_term:
    description: "What the user is looking for"
    example: "red running shoes"
  category:
    description: "Fallback browse category"
    example: "Footwear"
```

## Task-Flow Graph Generation

### Mermaid Output

From the goal YAML above, the skill generates:

```mermaid
graph TD
    START[🏠 Navigate to Home] --> FIND[🔍 Search for item]
    FIND -->|found| SELECT[👆 Select matching item]
    FIND -->|not found| BROWSE[📂 Browse to Shop]
    BROWSE --> FILTER[🏷️ Filter by category]
    FILTER -->|items found| SELECT
    FILTER -->|no items| FAIL[❌ No items available]
    SELECT --> CART[🛒 Add to cart]
    CART --> CHECKOUT{🔐 Auth required?}
    CHECKOUT -->|logged in| FORM[📝 Fill checkout form]
    CHECKOUT -->|not logged in| LOGIN[🔑 Log in] --> FORM
    FORM --> PLACE[✅ Place order]
    PLACE --> DONE[🎉 Order confirmed]

    style FAIL fill:#ff6b6b,stroke:#c92a2a
    style DONE fill:#51cf66,stroke:#2b8a3e
```

### Walkthrough Script Output

Generated into `walkthroughs/` as Markdown checklists:

```markdown
# Walkthrough: Purchase Item

**Goal:** Find and purchase a specific item
**Estimated steps:** 6-10
**Variables:** search_term = "red running shoes", category = "Footwear"

## Preconditions
- [ ] Site is accessible at https://example.com
- [ ] User has a payment method available

## Steps

### 1. Navigate to Home
- [ ] Go to https://example.com
- [ ] Verify home page loads

### 2. Search for Item
- [ ] Locate search bar (#product-search)
- [ ] Type "red running shoes"
- [ ] Submit search
- **If results found:** → Step 4 (Select Item)
- **If no results:** → Step 3 (Browse Fallback)

### 3. Browse Fallback
- [ ] Navigate to /shop
- [ ] Open filter sidebar
- [ ] Select category: "Footwear"
- **If items found:** → Step 4
- **If no items:** → ❌ FAIL — No items available

### 4. Select Item
- [ ] Find product card matching "red running shoes"
- [ ] Click to view details

### 5. Add to Cart
- [ ] Click "Add to Cart" button
- [ ] Verify cart updated

### 6. Checkout
- [ ] Navigate to checkout
- [ ] If not logged in: complete login flow
- [ ] Fill payment method
- [ ] Fill shipping address

### 7. Place Order
- [ ] Click "Place Order"
- [ ] Verify order confirmation page
- [ ] Verify confirmation reference number visible

## Success Criteria
- [ ] Order confirmation page displayed
- [ ] Confirmation email reference shown
```

## Journey Logs (Persona-Driven Observations)

Journey logs capture *what it feels like* to complete a task from different user perspectives. Where walkthroughs verify that a path **exists**, journey logs reveal whether that path **works for real humans**.

### Persona Lenses

Each site defines persona lenses in `personas.yaml`. A lens is NOT a full user persona — it's a **constraint filter** that colors how every step is experienced.

#### personas.yaml

```yaml
personas:
  - id: maria-low-vision
    name: Maria
    label: Low Vision User
    lens: visual-accessibility
    constraints:
      - color blind (deuteranopia — red/green)
      - relies on high contrast and large text
      - uses browser zoom at 150%
    watches_for:
      - color-only indicators (red/green without icons or text)
      - small click targets (< 44px)
      - low contrast text (< 4.5:1 ratio)
      - text in images without alt text
      - hover-only tooltips
    frustration_triggers:
      - "I can't tell if this is an error or success — both look the same"
      - "The button is too small to click accurately at my zoom level"

  - id: dave-senior
    name: Dave
    label: Non-Technical Senior
    lens: cognitive-simplicity
    constraints:
      - not comfortable with technology
      - reads slowly, easily overwhelmed by options
      - doesn't understand jargon (cart, checkout, SKU)
    watches_for:
      - jargon or unexplained acronyms
      - too many choices on one page (> 5 options)
      - unclear next steps ("what do I do now?")
      - small or faint text
      - multi-step processes without progress indicators
    frustration_triggers:
      - "There are too many buttons, I don't know which one to press"
      - "What does 'proceed to checkout' mean? I just want to buy this"

  - id: alex-screen-reader
    name: Alex
    label: Screen Reader User
    lens: assistive-technology
    constraints:
      - blind, uses NVDA/VoiceOver
      - navigates by headings, landmarks, and tab order
      - cannot see layout, images, or visual hierarchy
    watches_for:
      - missing ARIA labels on interactive elements
      - images without alt text
      - focus traps (modals that can't be escaped)
      - dynamic content that doesn't announce itself
      - forms without associated labels
    frustration_triggers:
      - "Button says 'click here' — click where? For what?"
      - "Something changed on the page but I have no idea what"

  - id: priya-slow-connection
    name: Priya
    label: Slow Connection User
    lens: performance
    constraints:
      - 3G connection (~1.5 Mbps)
      - older Android phone
      - limited data plan
    watches_for:
      - large images without lazy loading
      - JavaScript-heavy interactions
      - pages > 2MB total weight
      - spinners without timeout/fallback
      - actions that require multiple round trips
    frustration_triggers:
      - "The page has been loading for 15 seconds and I see nothing"
      - "I tapped the button but nothing happened — did it work?"

  - id: kai-power-user
    name: Kai
    label: Power User
    lens: efficiency
    constraints:
      - uses keyboard shortcuts exclusively
      - expects instant responses
      - has used the site many times before
    watches_for:
      - lack of keyboard navigation
      - no skip-to-content links
      - forced mouse interactions
      - unnecessary confirmation dialogs
      - no way to bookmark or deep-link to mid-flow states
    frustration_triggers:
      - "I have to click through 5 pages when I could type the URL directly"
      - "Tab order makes no sense — I'm jumping all over the page"
```

### Journey Log Format

Each journal entry walks through a goal step-by-step **from the persona's perspective**, recording observations, pain points, and severity at every step.

#### journals/{goal}--{persona-id}.md

```markdown
# Journey Log: Purchase Plant
## Persona: Maria (Low Vision — Deuteranopia)
**Date:** 2026-05-28
**Goal:** purchase-plant
**Site:** greenthumb.shop
**Overall verdict:** ⚠️ Completable with difficulty

---

### Step 1: Navigate to Home → ✅ OK
**What I see:** Large hero image, prominent search bar.
**Observation:** Good contrast on the search bar placeholder text.
**Issues:** None

### Step 2: Search for "Monstera" → ✅ OK
**What I see:** Search results appear quickly.
**Observation:** Product cards have text names, not just images. Helpful.
**Issues:** None

### Step 3: Select plant → ⚠️ Friction
**What I see:** Product cards in a grid.
**Observation:** The "Sale" badge is red on green — I literally cannot see it.
**Issues:**
- 🔴 **Severity: High** — Sale indicator uses red/green color only, invisible to deuteranopia users
- **Recommendation:** Add a text label ("SALE") or icon alongside the color badge

### Step 4: Check stock → 🔴 Blocked
**What I see:** Stock status area
**Observation:** "In Stock" is shown as a green dot with no text label.
         "Out of Stock" is a red dot. I cannot distinguish these.
**Issues:**
- 🔴 **Severity: Critical** — Stock status is color-only (green dot / red dot), 
  completely inaccessible to color blind users
- **Recommendation:** Add text labels: "In Stock ●" / "Out of Stock ●"

### Step 5: Add to cart → ✅ OK
**What I see:** Large "Add to Cart" button with text.
**Observation:** Button has good contrast and clear text. No issues.
**Issues:** None

### Step 6: Checkout form → ⚠️ Friction  
**What I see:** Multi-field form
**Observation:** Error states on form fields use red borders only.
         At my 150% zoom, the form extends beyond viewport width.
**Issues:**
- 🟡 **Severity: Medium** — Form validation errors are red-border-only
- 🟡 **Severity: Medium** — Form doesn't reflow properly at 150% zoom
- **Recommendation:** Add error icons + text messages, test responsive layout at 150%+

---

## Summary

| Severity | Count | Steps Affected |
|----------|-------|---------------|
| 🔴 Critical | 1 | Step 4 (stock status) |
| 🔴 High | 1 | Step 3 (sale badge) |
| 🟡 Medium | 2 | Step 6 (form errors, zoom) |
| 🟢 Low | 0 | — |

**Completion:** Task CAN be completed but user may make wrong stock decision.
**Top fix:** Add text labels to all color-coded status indicators.
```

### Severity Scale

| Level | Icon | Meaning | Action |
|-------|------|---------|--------|
| Critical | 🔴 | Blocks task completion for this persona | Must fix |
| High | 🔴 | Causes wrong decisions or major confusion | Should fix |
| Medium | 🟡 | Causes friction or slows the user down | Plan fix |
| Low | 🟢 | Minor annoyance, cosmetic | Nice to fix |
| OK | ✅ | No issues from this persona's lens | — |

### Running a Journey

```
/site-walkthrough journey greenthumb.shop purchase-plant
```

Generates journal entries for **all personas** defined in `personas.yaml`, producing one file per persona × goal in `journals/`. Each persona walks through every step of the goal flow and records what they'd experience through their specific lens.

To run for a specific persona only:
```
/site-walkthrough journey greenthumb.shop purchase-plant --persona maria-low-vision
```

### Journey Summary Report

After running all personas through a goal, generate a cross-persona summary:

```
/site-walkthrough journey-report greenthumb.shop purchase-plant
```

Produces:

```markdown
# Journey Report: Purchase Plant — greenthumb.shop

## Cross-Persona Issue Matrix

| Step | Maria (Low Vision) | Dave (Senior) | Alex (Screen Reader) | Priya (Slow) | Kai (Power) |
|------|-------------------|---------------|---------------------|--------------|-------------|
| 1. Navigate | ✅ | ✅ | ⚠️ no skip-nav | ⚠️ hero img 2MB | ✅ |
| 2. Search | ✅ | ✅ | ✅ | ✅ | ✅ |
| 3. Select | 🔴 color badge | ⚠️ too many options | 🔴 cards not labeled | ⚠️ lazy load | ✅ |
| 4. Stock | 🔴 color-only | ✅ | 🔴 no aria-label | ✅ | ✅ |
| 5. Add to cart | ✅ | ⚠️ jargon "cart" | ✅ | ⚠️ JS round trip | ✅ |
| 6. Checkout | ⚠️ zoom + errors | 🔴 too many fields | ⚠️ focus order | 🔴 form heavy | ⚠️ no kbd shortcuts |

## Issues by Severity (All Personas)

| Severity | Count | Unique Issues |
|----------|-------|--------------|
| 🔴 Critical | 4 | Stock color-only, card labels, form weight, form fields |
| 🟡 Medium | 6 | ... |
| 🟢 Low | 2 | ... |

## Top 5 Fixes (Impact × Breadth)

1. **Add text labels to color indicators** — fixes 2 critical issues, affects 2 personas
2. **Add ARIA labels to product cards** — fixes 1 critical, affects 1 persona + SEO benefit
3. **Reduce checkout form payload** — fixes 1 critical for slow connections
4. **Add heading structure for screen readers** — fixes navigation for assistive tech
5. **Simplify checkout language** — reduces cognitive load for non-technical users
```

## Issue Tracker

Issues found across journey logs are tracked in `issues.yaml` at the site root. This prevents issues from getting lost between runs and enables before/after comparison.

### issues.yaml

```yaml
issues:
  - id: ISS-001
    found: 2026-05-28
    goal: purchase-plant
    step: check-stock
    severity: critical
    summary: "Stock status uses color-only indicators (green/red dots)"
    personas_affected: [maria-low-vision, alex-screen-reader]
    recommendation: "Add text labels alongside color dots"
    status: open  # open | fixed | wontfix | deferred
    fixed_in: null  # date when fix was deployed
    verified: null  # date when retest confirmed fix

  - id: ISS-002
    found: 2026-05-28
    goal: purchase-plant
    step: select-plant
    severity: high
    summary: "Sale badge is red-on-green, invisible to deuteranopia users"
    personas_affected: [maria-low-vision]
    recommendation: "Add text label 'SALE' or icon alongside color badge"
    status: fixed
    fixed_in: 2026-06-01
    verified: null  # needs retest
```

### Retest & Diff

After fixing issues, re-run journeys and compare:

```
/site-walkthrough retest greenthumb.shop purchase-plant
```

This:
1. Archives current journals to `journals/archive/{date}/`
2. Re-runs all personas through the goal
3. Compares new journals against archived ones
4. Updates `issues.yaml`: marks verified fixes, flags regressions
5. Produces a diff report:

```markdown
# Retest Report: Purchase Plant — 2026-06-05

## Resolved
- ✅ ISS-002: Sale badge now has text label (Maria: Step 3 ⚠️→✅)

## Still Open
- 🔴 ISS-001: Stock status still color-only (Maria: Step 4 still 🔴)

## Regressions
- ⚠️ NEW: Checkout form added CAPTCHA with no audio alternative
  (Alex: Step 6 ✅→🔴, new issue)

## Score Change
- Before: 4 critical, 6 medium, 2 low
- After:  3 critical (+1 new), 5 medium, 2 low
- Net: -1 critical (1 fixed, 1 new regression)
```

## Heatmap Annotation

The generated Mermaid graph can be annotated with journey data to show issue hotspots:

```
/site-walkthrough heatmap greenthumb.shop purchase-plant
```

Overlays persona failure counts onto the task-flow graph:

```mermaid
graph TD
    START[🏠 Navigate to Home] --> FIND[🔍 Search for plant]
    FIND -->|found| SELECT["👆 Select plant<br/>⚠️ 2 personas affected"]
    FIND -->|not found| BROWSE[📂 Browse to Shop]
    BROWSE --> FILTER[🏷️ Filter by category]
    FILTER -->|items found| SELECT
    FILTER -->|no items| FAIL[❌ No items available]
    SELECT --> STOCK["📦 Check stock<br/>🔴 3 personas affected"]
    STOCK -->|in stock| CART[🛒 Add to cart]
    STOCK -->|out of stock| FAIL2[❌ Out of stock]
    CART --> CHECKOUT["📝 Checkout<br/>⚠️ 4 personas affected"]
    CHECKOUT --> DONE[🎉 Order confirmed]

    style SELECT fill:#fff3bf,stroke:#f59f00
    style STOCK fill:#ffe3e3,stroke:#c92a2a
    style CHECKOUT fill:#ffe3e3,stroke:#c92a2a
    style DONE fill:#51cf66,stroke:#2b8a3e
```

Nodes colored by worst severity across all personas: red = critical, yellow = medium, green = clean.

## Workflow

```mermaid
graph LR
    A[Register Site] --> B[Inventory Pages]
    B --> P[Define Personas]
    P --> C[Define Goals]
    C --> D[Generate Graphs]
    D --> E[Export Walkthroughs]
    E --> J[Run Journey Logs]
    J --> R[Journey Report]
    R --> F[Fix & Iterate]
    F -->|site changed| B
    F -->|retest| J
```

| Phase | Action | Input | Output |
|-------|--------|-------|--------|
| 1. Register | Create `site.yaml` | Domain, name, base URL | `.npl/sites/{domain}/site.yaml` |
| 2. Inventory | Create page YAMLs | Site exploration / sitemap | `pages/*.yaml` |
| 3. Personas | Define persona lenses | Audience knowledge | `personas.yaml` |
| 4. Define Goals | Write goal flows | User stories / requirements | `goals/*.yaml` |
| 5. Generate | Produce graphs + scripts | Goal YAMLs + page YAMLs | Mermaid diagrams + walkthrough `.md` |
| 6. Journey | Run persona walkthroughs | Walkthroughs + personas | `journals/{goal}--{persona}.md` |
| 7. Report | Cross-persona summary | All journals for a goal | Issue matrix + prioritized fixes |
| 8. Iterate | Fix issues, retest | Journey report | Updated site → re-run journeys |

## Commands

### Register a Site
```
/site-walkthrough register example.com
```
Creates the directory structure and starter `site.yaml`.

### Inventory a Page
```
/site-walkthrough inventory example.com /shop
```
Fetches the page (if accessible) and generates a `pages/shop.yaml` with detected elements.

### Define a Goal
```
/site-walkthrough goal example.com "purchase an item"
```
Interactive: walks through defining the flow steps, branching, and success criteria.

### Generate Walkthroughs
```
/site-walkthrough generate example.com
```
Reads all goals, cross-references page inventories, produces Mermaid graphs and walkthrough scripts.

### Audit Coverage
```
/site-walkthrough audit example.com
```
Reports which pages are reachable, which have no goals touching them, and which goals reference missing elements.

### Run Journey Logs
```
/site-walkthrough journey example.com purchase-item
```
Walks all personas through the goal, generating observation journals in `journals/`.

```
/site-walkthrough journey example.com purchase-item --persona maria-low-vision
```
Single-persona run.

### Journey Report
```
/site-walkthrough journey-report example.com purchase-item
```
Cross-persona issue matrix with prioritized fix recommendations.

### Retest After Fixes
```
/site-walkthrough retest example.com purchase-item
```
Archives old journals, re-runs all personas, diffs results, updates `issues.yaml`.

### Heatmap
```
/site-walkthrough heatmap example.com purchase-item
```
Annotates the task-flow Mermaid graph with per-step persona failure counts.

### Issue Trend
```
/site-walkthrough trend example.com purchase-item
```
Shows issue count over time from archived journal snapshots — are things getting better?

## Quick Start Guides

### New Site from Scratch
1. `/site-walkthrough register mysite.com` — creates directory structure
2. Explore the site manually or provide a sitemap
3. `/site-walkthrough inventory mysite.com /` — inventory the home page
4. Repeat for key pages
5. `/site-walkthrough goal mysite.com "sign up for newsletter"` — define first goal
6. `/site-walkthrough generate mysite.com` — produce graphs and walkthroughs

### Import from User Stories
1. If you have user stories in `project-management/user-stories/`, provide them
2. The skill maps each story to one or more goal YAMLs
3. Page inventories are inferred from goal steps (with TODOs for manual verification)
4. Generate walkthroughs in batch

### Run Journey Logs for a Site
1. Define personas in `.npl/sites/mysite.com/personas.yaml` (or use the template)
2. `/site-walkthrough journey mysite.com sign-up-flow` — runs all personas through the goal
3. Review journals in `journals/` — each persona's step-by-step observations
4. `/site-walkthrough journey-report mysite.com sign-up-flow` — cross-persona issue matrix
5. Fix the top-priority issues
6. `/site-walkthrough retest mysite.com sign-up-flow` — re-run and diff against previous

### Audit an Existing Site Registry
1. `/site-walkthrough audit mysite.com`
2. Review coverage gaps: unreachable pages, goalless pages, broken element references
3. Update page YAMLs and goal flows
4. Regenerate

## Reference Guide

### When to Read Each Reference

| Task | Read These |
|------|-----------|
| **Understanding the approach** | `task-flow-theory.md` |
| **Writing good page inventories** | `page-inventory-guide.md` |
| **Designing goal flows** | `goal-flow-patterns.md` |
| **Agent execution workflows** | `agent-playbook.claude-code.md` |
| **Defining persona lenses** | `persona-lenses.md` |
| **Retesting and diffing** | `retest-workflow.md` |
| **Full worked example** | `worked-example-ecommerce.md` |

All reference paths are relative to `references/`.

## Related Skills

- **verify** — Execute walkthroughs in a real browser to validate changes work
- **seo-guru** — Audit site discoverability and search engine optimization
- **user-experience-engineer** — Design and evaluate user interfaces and interaction patterns
- **kubernetes-engineer** — Deploy and manage the infrastructure hosting these sites

## Bundled Resources

### References
- [agent-playbook.claude-code.md](references/agent-playbook.claude-code.md) — Agent role definition and execution workflows
- [task-flow-theory.md](references/task-flow-theory.md) — Background on GDTA, cognitive walkthroughs, and task analysis methods
- [page-inventory-guide.md](references/page-inventory-guide.md) — How to write thorough page inventories with element types and selectors
- [goal-flow-patterns.md](references/goal-flow-patterns.md) — Common patterns for branching, loops, auth gates, and error recovery in goal flows
- [persona-lenses.md](references/persona-lenses.md) — How to define persona lenses, built-in lens catalog, writing good observations
- [retest-workflow.md](references/retest-workflow.md) — Before/after comparison, issue lifecycle, regression detection
- [worked-example-ecommerce.md](references/worked-example-ecommerce.md) — Full end-to-end example: registering an ecommerce site, inventorying pages, defining 3 goals, generating walkthroughs

### Assets
- [project-tracker.md](assets/project-tracker.md) — Progress tracking for site walkthrough projects
- [site-yaml-template.yaml](assets/site-yaml-template.yaml) — Starter template for site.yaml
- [page-yaml-template.yaml](assets/page-yaml-template.yaml) — Starter template for page inventories
- [goal-yaml-template.yaml](assets/goal-yaml-template.yaml) — Starter template for goal flows
- [personas-yaml-template.yaml](assets/personas-yaml-template.yaml) — Starter template for persona lenses
- [journal-template.md](assets/journal-template.md) — Template for journey log entries
- [issues-yaml-template.yaml](assets/issues-yaml-template.yaml) — Starter template for issue tracker
