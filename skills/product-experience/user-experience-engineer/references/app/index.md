# Web Application UI Design

> Entry point for designing application interfaces — the screens people work in, as distinct from the pages people are marketed to. Start here, then read the file matching the screen you are building.

## Table of Contents

- [1. Application UI Is a Different Discipline](#1-application-ui-is-a-different-discipline)
- [2. The Files](#2-the-files)
- [3. The Application Design Sequence](#3-the-application-design-sequence)
- [4. Screen Archetypes](#4-screen-archetypes)
- [5. The Non-Negotiables](#5-the-non-negotiables)
- [6. Quick Routes](#6-quick-routes)
- [References](#references)

---

## 1. Application UI Is a Different Discipline

Most of this skill's other references optimize for *persuasion* — landing pages, brand systems, conversion. Application UI optimizes for *repeated task completion by someone who already decided to be here*. The instincts invert:

| Dimension | Marketing page | Application UI |
|-----------|----------------|----------------|
| Success metric | Conversion rate | Time-to-task, error rate, sustained use |
| Audience | First-time visitor | Same person, 40 times a week |
| Density | Generous whitespace, big type | High information density, 13-14px body |
| Novelty | Differentiation is an asset | Convention is an asset; novelty is a tax |
| Motion | Delight, scroll reveals | Causality and latency masking only, ≤180ms |
| Color | Brand expression | ~90% neutral, accent reserved for action |
| Hierarchy | One hero message | Content dominant, chrome subordinate (<25% of viewport) |
| States | Loaded, maybe a form error | 12+ states per view, all designed |
| Copy | Persuasive | Instructional, specific, blame-free |

**The single most common failure** when a generated design is "technically fine but looks amateur" is applying marketing instincts to an application screen: centered content, oversized headings, cards around everything, uniform spacing, a gradient, and only the happy path designed.

> The corrective rules, with a ten-minute diagnostic pass: [./elegance-playbook.md](./elegance-playbook.md).

---

## 2. The Files

| File | Covers | Read when |
|------|--------|-----------|
| [elegance-playbook.md](./elegance-playbook.md) | The twenty tells, spacing rhythm, color ratios, product typography, hierarchy, density, microcopy, motion, craft details, diagnostic pass | **Always** — before and after designing any app screen |
| [exemplars.md](./exemplars.md) | Products worth studying, precedent-by-problem index, category conventions, what not to copy | Before designing a new screen type |
| [app-shell.md](./app-shell.md) | Shell archetypes, navigation IA, page headers, URL-as-state, density modes, responsive collapse | Designing the frame around everything |
| [data-display.md](./data-display.md) | Tables, lists, boards, columns, sorting, filtering, search, pagination, selection, bulk actions, virtualization | Any screen showing many records |
| [states.md](./states.md) | Empty, loading, error, permission, offline, stale, long-running; skeletons vs spinners; optimistic UI | Every screen, before the happy path |
| [forms.md](./forms.md) | Form layout, validation timing, input catalog, save models, wizards, destructive actions | Any create/edit surface |
| [overlays.md](./overlays.md) | Modal vs drawer vs popover vs page, layering tokens, toasts, confirmation vs undo | Choosing where something appears |
| [dashboards.md](./dashboards.md) | Dashboard purpose, KPI tiles, chart selection, time ranges, drill-down, per-widget failure | Analytics and monitoring surfaces |
| [onboarding-and-settings.md](./onboarding-and-settings.md) | Activation flows, teach-in-place, checklists; settings scopes and IA, dangerous zones, API keys | First-run and configuration surfaces |
| [keyboard-and-power-users.md](./keyboard-and-power-users.md) | Shortcut model, command palette, selection models, focus management | Any tool with daily users |
| [component-api-design.md](./component-api-design.md) | Layers, prop contracts, composition, variants, headless primitives, component checklist | Building the component layer |
| [search-and-findability.md](./search-and-findability.md) | Global search, faceted search, ranking, zero-results | Users must find things they can't navigate to |
| [notifications.md](./notifications.md) | Channel matrix, inbox, badges, grouping, preferences, transactional email | Anything that has to reach the user |
| [collaboration.md](./collaboration.md) | Presence, comments, mentions, activity feeds, sharing & permissions | Multiplayer or team surfaces |
| [ai-surfaces.md](./ai-surfaces.md) | When not to use chat, streaming, citations, correction & undo, refusal states | Any AI feature inside the product |
| [data-import-export.md](./data-import-export.md) | Import wizard, column mapping, validation preview, partial failure, exports | Bulk data in or out |
| [billing-and-usage.md](./billing-and-usage.md) | Meters, quota progression, upgrade/downgrade, dunning, cancellation | Metered or paid products |
| [i18n-rtl-and-reflow.md](./i18n-rtl-and-reflow.md) | String growth, RTL mirroring, logical properties, 400% zoom reflow | Before shipping — dense UI breaks under all three |
| [print-and-reports.md](./print-and-reports.md) | Print CSS vs PDF, pagination, page furniture, report parameters | Invoices, statements, printable records |
| [render-and-critique.md](./render-and-critique.md) | The feedback loop: render → lint → look → stress → drive | **Before declaring any design done** |
| [cheatsheet.md](./cheatsheet.md) | One page: the rules that prevent 80% of bad app UI | When you need the rules, not the reasoning |
| [resources.md](./resources.md) | Pattern libraries, design systems, headless libraries, books, a11y and color tooling | Looking for prior art or a reference implementation |
| [../eval/rubrics/app-ui-rubric.md](../../eval/rubrics/app-ui-rubric.md) | Weighted application UI scoring + 10-minute triage | Evaluating an app UI, before and after changes |

---

## 3. The Application Design Sequence

```mermaid
flowchart TD
    A[Brief: jobs, actors, objects] --> B[Object & permission model]
    B --> C[Screen inventory + IA]
    C --> D[Shell archetype selection]
    D --> E[Per-screen: state matrix first]
    E --> F[Layout at real density with real data]
    F --> G[Tokens + component layer]
    G --> H[Keyboard & a11y pass]
    H --> I[Render + lint + visual pass + rubric score]
    I -->|< 7.0| E
    I -->|>= 7.0| J[Implementation handoff]
```

| Step | Output | Reference |
|------|--------|-----------|
| 1. Object & permission model | Entity list, relationships, who-can-do-what matrix | [../outputs/product-management-artifacts.md](../outputs/product-management-artifacts.md) |
| 2. Screen inventory + IA | Screen list, navigation tree, URL scheme | [./app-shell.md](./app-shell.md), [../outputs/sitemap.md](../outputs/sitemap.md) |
| 3. Shell selection | One archetype + responsive collapse plan | [./app-shell.md](./app-shell.md) |
| 4. State matrix per screen | Table of states → view → action, written before layout | [./states.md](./states.md) |
| 5. Layout with real data | Wireframe at production density, longest/emptiest/ugliest data | [../wireframes.md](../wireframes.md), [./data-display.md](./data-display.md) |
| 6. Tokens + components | Spacing rhythm, neutral ramp, type scale, component contracts | [../design-tokens.md](../design-tokens.md), [./component-api-design.md](./component-api-design.md) |
| 7. Keyboard & a11y | Shortcut map, focus plan, WCAG 2.2 AA pass | [./keyboard-and-power-users.md](./keyboard-and-power-users.md), [../patterns/accessibility.md](../patterns/accessibility.md) |
| 8. Evaluate | Render → lint → look → stress → drive, then score ≥ 7.0 | [./render-and-critique.md](./render-and-critique.md), [../eval/rubrics/app-ui-rubric.md](../../eval/rubrics/app-ui-rubric.md) |

**Do:** design the state matrix before the layout. It changes the layout.
**Don't:** start from a component library and assemble upward — that produces a screen that is an inventory of components rather than an answer to a task.

---

## 4. Screen Archetypes

Most application screens are one of eight shapes. Identify the shape first; it settles most layout questions.

| Archetype | Job | Key decisions | Primary reference |
|-----------|-----|---------------|-------------------|
| **Index / list** | Find and act on records | View type, filters, sort, selection, pagination | [./data-display.md](./data-display.md) |
| **Master-detail** | Triage a queue | Split-pane vs drawer vs navigate; keyboard traversal | [./data-display.md](./data-display.md), [./overlays.md](./overlays.md) |
| **Record detail** | Understand and edit one object | Header anatomy, metadata layout, activity, related objects | [./app-shell.md](./app-shell.md), [./forms.md](./forms.md) |
| **Create / edit** | Produce a valid object | Single page vs wizard, save model, validation timing | [./forms.md](./forms.md) |
| **Dashboard** | Monitor or explore | Purpose, KPI set, time range, drill-down | [./dashboards.md](./dashboards.md) |
| **Settings** | Configure | Scope (account/org/project/personal), navigation shape, defaults | [./onboarding-and-settings.md](./onboarding-and-settings.md) |
| **First-run / empty** | Reach first value | Seed data vs guided setup vs teach-in-place | [./onboarding-and-settings.md](./onboarding-and-settings.md), [./states.md](./states.md) |
| **Stream / log** | Watch events | Streaming, follow-tail, search-in-stream, terminal state | [./states.md](./states.md), [./data-display.md](./data-display.md) |

---

## 5. The Non-Negotiables

Ship gates for any application UI. Each is checkable in under a minute.

- [ ] Every view has designed empty, loading, error, and permission-denied states
- [ ] Loading is a skeleton matching the final layout, not a centered spinner
- [ ] Exactly one primary action per view
- [ ] All view state (filters, sort, tab, open panel, page) is encoded in the URL
- [ ] Spacing resolves to ≤7 token values; group gaps are ≥2× intra-group gaps
- [ ] Accent color appears ≤5 times per screen; semantic colors used only semantically
- [ ] Body text ≥4.5:1, UI borders/icons ≥3:1, in both light and dark
- [ ] The top three tasks are completable keyboard-only, with a visible focus ring throughout
- [ ] Destructive actions are undoable, or confirmed with the object named and the consequence stated
- [ ] Tested with 0 rows, 1 row, 10,000 rows, and 200-character strings
- [ ] Chrome consumes <25% of the viewport at 1440×900
- [ ] `prefers-reduced-motion` honored; no animation over 180ms on a frequent action
- [ ] Rendered and **looked at** in both themes at 1440/768/375 ([./render-and-critique.md](./render-and-critique.md))
- [ ] `node scripts/design-lint-cli.mjs <url>` reports 0 failures
- [ ] Stressed with hostile fixtures (`assets/hostile-fixtures/`) at 0/1/250 rows
- [ ] Survives 400% zoom and +40% string growth ([./i18n-rtl-and-reflow.md](./i18n-rtl-and-reflow.md))
- [ ] Rubric score ≥ 7.0 ([../eval/rubrics/app-ui-rubric.md](../../eval/rubrics/app-ui-rubric.md))

---

## 6. Quick Routes

**"Design me an admin panel / console / dashboard app"**
→ [./exemplars.md §3](./exemplars.md#3-precedent-by-problem) for precedent → [./app-shell.md](./app-shell.md) for the shell → [§4](#4-screen-archetypes) per screen → [./states.md](./states.md) → [./elegance-playbook.md §13](./elegance-playbook.md#13-the-diagnostic-pass).

**"This UI looks generic / amateur, fix it"**
→ [./elegance-playbook.md §2](./elegance-playbook.md#2-the-twenty-tells) (the twenty tells) → §3 spacing → §7 hierarchy → score with [../eval/rubrics/app-ui-rubric.md](../../eval/rubrics/app-ui-rubric.md).

**"Design a table/list screen"**
→ [./data-display.md](./data-display.md) → [./states.md](./states.md) → [./keyboard-and-power-users.md](./keyboard-and-power-users.md) for selection and bulk actions.

**"Design a form/wizard"**
→ [./forms.md](./forms.md) → [./states.md](./states.md) §saving → [./overlays.md](./overlays.md) if it lives in a modal or drawer.

**"Add AI to this product"**
→ [./ai-surfaces.md §1](./ai-surfaces.md) first — the decision table for when *not* to use chat — then the surface archetypes.

**"Review an existing app UI"**
→ `node scripts/design-lint-cli.mjs <url>` → [../eval/rubrics/app-ui-rubric.md](../../eval/rubrics/app-ui-rubric.md) 10-minute triage → [./render-and-critique.md](./render-and-critique.md) visual pass → [../eval/rubrics/accessibility-audit.md](../../eval/rubrics/accessibility-audit.md).

**"Build the component library"**
→ [./component-api-design.md](./component-api-design.md) → [../design-tokens.md](../design-tokens.md) → [../outputs/engine-styleguide.md](../outputs/engine-styleguide.md).

---

## References

- [./cheatsheet.md](./cheatsheet.md) — One-page condensation of this whole series
- [./render-and-critique.md](./render-and-critique.md) — The render → lint → look → stress → drive loop
- [../worked-example-ops-console.md](../worked-example-ops-console.md) — End-to-end application design walkthrough
- [../../scripts/README.md](../../scripts/README.md) — The design linter and how to run it
- [../../assets/app-starter/](../../assets/app-starter/) — Token layer and six components implementing these rules
- [../../assets/hostile-fixtures/](../../assets/hostile-fixtures/) — Data designed to break layouts
- [../core-philosophy.md](../core-philosophy.md) — Design philosophy and decision framework
- [../design-tokens.md](../design-tokens.md) — Token layering and naming
- [../visual-design-principles.md](../visual-design-principles.md) — Perceptual theory
- [../patterns/](../patterns/) — Layout, component, interaction, responsive, accessibility patterns
- [../eval/rubrics/app-ui-rubric.md](../../eval/rubrics/app-ui-rubric.md) — Application UI scoring rubric
- [../outputs/nextjs.md](../outputs/nextjs.md) — Implementing the design in Next.js

---
*Version: 0.1.0*
