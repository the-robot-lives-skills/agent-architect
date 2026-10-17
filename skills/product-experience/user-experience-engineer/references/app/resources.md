# Application UI Resources

> Curated external references for designing web application UI — patterns, systems, components, books, and tooling, annotated for when each one earns its place.

## Table of Contents

- [1. Pattern Libraries & Galleries](#1-pattern-libraries--galleries)
- [2. Design Systems Worth Reading as Source Material](#2-design-systems-worth-reading-as-source-material)
- [3. Headless / Component Libraries](#3-headless--component-libraries)
- [4. Books & Essays](#4-books--essays)
- [5. Accessibility](#5-accessibility)
- [6. Type & Color Tooling](#6-type--color-tooling)
- [7. Data Viz](#7-data-viz)
- [8. Motion](#8-motion)
- [9. Inspiration (Handle With Care)](#9-inspiration-handle-with-care)
- [10. How to Use These](#10-how-to-use-these)
- [References](#references)

---

## 1. Pattern Libraries & Galleries

Real, shipped screens — the fastest way to see how a pattern actually resolves under real content, not a mockup's best case.

| Resource | What it is | Best for | URL |
|----------|------------|----------|-----|
| Mobbin | Searchable library of real mobile + web app screenshots, organized by flow (onboarding, checkout, settings…) | Seeing how 50 real products solved the same screen | https://mobbin.com |
| Page Flows | Recorded user flows (video) through real product signup/checkout/onboarding sequences | Understanding multi-step flow sequencing, not just single screens | https://pageflows.com |
| UI Sources | Curated screenshots of SaaS/app UI patterns by category | Quick pattern lookup for a specific component type | https://www.uisources.com |
| Nielsen Norman Group | Research-backed UX articles, usability studies, heuristic writeups | Grounding a decision in actual usability research, not taste | https://www.nngroup.com |
| UI Patterns | Catalog of interaction design patterns with rationale | Naming a pattern and understanding its tradeoffs before building it | https://ui-patterns.com |
| Checklist Design | Curated screenshots organized by UI element/interaction type | Cross-referencing many implementations of one component (e.g. empty states) | https://www.checklist.design |
| Land-book | Landing page gallery, filterable by industry/style | Marketing-adjacent surfaces (pricing, onboarding splash) — not core app UI | https://land-book.com |
| SaaSFrame | SaaS product screenshots organized by page type (dashboard, settings, pricing) | Product-specific (not marketing) screen references | https://www.saasframe.io |
| Godly | Curated gallery of exceptional web design and interactions | Craft-level visual/motion inspiration | https://godly.website |
| Refactoring UI (site) | Companion site to the book; before/after UI transformations | Concrete "ugly → good" corrections you can apply directly | https://www.refactoringui.com |

**Do:** pull 3-5 real examples of the exact screen type you're building before starting.
**Don't:** copy a single example verbatim — cross-reference several to find the actual convention versus one team's quirk.

---

## 2. Design Systems Worth Reading as Source Material

Every one of these has already solved token architecture, component states, and accessibility for classes of problems you're about to reinvent. Read the "foundations" and "usage guidance" pages, not just the component gallery.

| System | Maintainer | Uniquely good at | URL |
|--------|-----------|-------------------|-----|
| Material 3 | Google | Motion system, dynamic color theory, adaptive layout across screen sizes | https://m3.material.io |
| Apple HIG | Apple | Platform-native interaction conventions, restraint, gesture/affordance clarity | https://developer.apple.com/design/human-interface-guidelines |
| IBM Carbon | IBM | Data-dense enterprise UI — grids, complex tables, expressive data viz tokens | https://carbondesignsystem.com |
| Shopify Polaris | Shopify | Admin/commerce UI — merchant dashboards, resource lists, bulk actions | https://polaris.shopify.com |
| Atlassian Design System | Atlassian | Collaborative/PM tooling patterns — comments, mentions, permission states | https://atlassian.design |
| Microsoft Fluent 2 | Microsoft | Cross-platform (web/desktop/mixed reality) consistency, acrylic/depth language | https://fluent2.microsoft.design |
| GitHub Primer | GitHub | Developer tooling — code-adjacent UI, diffs, dense metadata, keyboard-first flows | https://primer.style |
| Adobe Spectrum | Adobe | Creative/pro tooling — dense toolbars, color pickers, precision controls | https://spectrum.adobe.com |
| Uber Base Web | Uber | Operational/logistics dashboards, high-density real-time data | https://baseweb.design |
| Salesforce Lightning | Salesforce | CRM-scale record UI — related lists, detail/edit layouts, path components | https://www.lightningdesignsystem.com |
| Nord Design System | Deutsche Bahn / Nord | Rigorous accessibility-first component specs, plain-language guidance | https://nordhealth.design |
| Pinterest Gestalt | Pinterest | Content-grid/visual-discovery UI, well-documented a11y per component | https://gestalt.pinterest.systems |
| Backstage | Spotify (CNCF) | Developer-portal/plugin-surface patterns, entity catalogs | https://backstage.io/docs/design/introduction |

**Do:** read the "when to use / when not to use" guidance for a component before styling your own — most systems document the failure modes already.
**Don't:** mix visual language from two systems (e.g. Carbon's density conventions with Polaris's card language) without reconciling them into one internal system.

---

## 3. Headless / Component Libraries

Unstyled, accessible-by-default primitives. Use these for behavior (focus management, keyboard nav, ARIA wiring) and apply your own visual system on top.

| Library | What it is | Best for | URL |
|---------|------------|----------|-----|
| Radix UI | Unstyled, accessible React primitives (dialog, dropdown, popover, etc.) | Foundation for a custom design system's interactive components | https://www.radix-ui.com |
| Base UI | Unstyled React components from the Radix/MUI teams | Same niche as Radix; newer, actively converging with it | https://base-ui.com |
| React Aria | Adobe's low-level hooks for accessible interactions | Maximum control over markup while keeping full ARIA/keyboard correctness | https://react-spectrum.adobe.com/react-aria |
| Ark UI | Framework-agnostic headless components (React, Vue, Solid) | Multi-framework teams needing one behavior layer | https://ark-ui.com |
| Headless UI | Unstyled accessible components from the Tailwind team | Lightweight Tailwind-paired projects, smaller surface than Radix | https://headlessui.com |
| shadcn/ui | Copy-paste component source built on Radix + Tailwind | Starting point you own and modify, not an installed dependency | https://ui.shadcn.com |
| TanStack Table | Headless data-table logic (sorting, filtering, pagination, grouping) | Any non-trivial data table — build the markup, borrow the logic | https://tanstack.com/table |
| TanStack Virtual | Headless list/grid virtualization | Long lists/tables that must stay performant | https://tanstack.com/virtual |
| TanStack Query | Async state/caching for server data | Loading/error/stale-data state management, not UI itself | https://tanstack.com/query |
| cmdk | Command palette (⌘K) primitive | Fast keyboard-driven navigation/search overlays | https://cmdk.paco.me |
| Vaul | Drawer component for React, mobile-first | Bottom-sheet/drawer patterns with correct touch physics | https://vaul.emilkowal.ski |
| Sonner | Toast notification library | Stacked, accessible toast/snackbar feedback | https://sonner.emilkowal.ski |
| Floating UI | Positioning engine for tooltips, popovers, dropdowns | Correct anchor positioning, collision detection, flipping | https://floating-ui.com |
| Framer Motion | Animation library for React | Declarative transitions/gestures that respect layout | https://www.framer.com/motion |

**Do:** start interactive components from a headless primitive; you inherit correct focus trapping and ARIA roles for free.
**Don't:** hand-roll a modal, combobox, or menu from scratch — these are exactly the components with the most accessibility footguns.

---

## 4. Books & Essays

| Title | Author | Best for | Note |
|-------|--------|----------|------|
| Refactoring UI | Adam Wathan & Steve Schoger | Concrete, mechanical fixes for generic-looking UI | Pairs directly with [../app/elegance-playbook.md](../app/elegance-playbook.md) |
| Designing Interfaces | Jenifer Tidwell | A pattern-language reference across nearly every UI problem | Good as a lookup table, not a cover-to-cover read |
| About Face | Alan Cooper, Robert Reimann, David Cronin | Interaction design fundamentals, goal-directed design | The "why" behind IA and flow decisions |
| Don't Make Me Think | Steve Krug | Usability, self-evidence, navigation clarity | Short; a good pre-review gut check |
| The Design of Everyday Things | Don Norman | Affordances, signifiers, mapping, error tolerance | Foundational — explains *why* the tells in the elegance playbook feel wrong |
| Forms That Work | Caroline Jarrett & Gerry Gaffney | Form design, question design, validation flow | Definitive reference for [../app/forms.md](../app/forms.md) topics |
| Information Dashboard Design | Stephen Few | Dashboard layout, data density, avoiding chart junk | Pairs with [../app/data-display.md](../app/data-display.md) |
| Show Me the Numbers | Stephen Few | Chart-type selection, table design for data communication | Complements Information Dashboard Design |
| Practical UI | Adham Dannaway | Applied, screenshot-heavy component and layout guidance | Fast visual reference, similar register to Refactoring UI |
| Laws of UX | Jon Yablonski | Named cognitive/perceptual principles (Fitts's Law, Hick's Law, etc.) | Good shorthand vocabulary for design rationale |
| Inclusive Components | Heydon Pickering | Accessible component patterns built from first principles | Deep-dive companion to WAI-ARIA APG |
| Every Layout | Heydon Pickering & Andy Bell | Algorithmic, resilient CSS layout patterns | Antidote to fragile pixel-positioned layouts |

**Do:** treat Refactoring UI and Every Layout as the two highest-ROI reads for someone building app UI today.
**Don't:** skip the older books (Norman, Cooper, Krug) as "outdated" — the perceptual and cognitive claims haven't changed.

---

## 5. Accessibility

| Resource | What it is | Best for | URL |
|----------|------------|----------|-----|
| WCAG 2.2 Quick Reference | Filterable, official WCAG success-criteria list | Looking up the exact criterion number/level for an audit finding | https://www.w3.org/WAI/WCAG22/quickref |
| WAI-ARIA Authoring Practices (APG) | Reference patterns + example implementations for ARIA widgets | The canonical answer for "how should this component's keyboard/ARIA work" | https://www.w3.org/WAI/ARIA/apg |
| The A11y Project | Community-maintained accessibility checklist and articles | Practical, non-legalistic accessibility guidance | https://www.a11yproject.com |
| WebAIM Contrast Checker | Contrast-ratio calculator against WCAG thresholds | Verifying text/background contrast pairs quickly | https://webaim.org/resources/contrastchecker |
| axe DevTools | Automated accessibility scanner (browser extension) | Catching a large class of a11y defects before manual review | https://www.deque.com/axe/devtools |
| Lighthouse | Built-in Chrome DevTools audit (perf, a11y, SEO, best practices) | Fast baseline audit during development | https://developer.chrome.com/docs/lighthouse |
| Pa11y | CLI/CI accessibility testing tool | Automating a11y checks in a pipeline | https://pa11y.org |

> See also: [../eval/rubrics/accessibility-audit.md](../../eval/rubrics/accessibility-audit.md) for the audit procedure itself.

---

## 6. Type & Color Tooling

| Tool | What it is | Best for | URL |
|------|------------|----------|-----|
| Utopia | Fluid type/space scale calculator (CSS `clamp()` generator) | Responsive type scales without breakpoint-jump | https://utopia.fyi |
| Type Scale | Simple modular type-scale generator | Quick classical type-ratio scales | https://typescale.com |
| Modern Font Stacks | System-font stack reference by typeface category | Zero-dependency, fast-loading font stacks | https://modernfontstacks.com |
| Radix Colors | Accessible, purpose-built color scale system (12-step per hue) | A ready-made, contrast-checked neutral + accent ramp | https://www.radix-ui.com/colors |
| Open Props | CSS custom-property design tokens (color, space, shadow, easing) | Bootstrapping a token set instead of hand-picking values | https://open-props.style |
| Tailwind color palette | Tailwind's default color scale reference | Baseline neutral/accent values to tint away from | https://tailwindcss.com/docs/colors |
| Adobe Leonardo | Contrast-based, perceptually-driven color scale generator | Building an accessible color ramp from a target contrast, not just hue/lightness guessing | https://leonardocolor.io |
| oklch.com | OKLCH color picker/converter | Picking perceptually-uniform colors for the neutral ramp | https://oklch.com |
| APCA Contrast Calculator | Next-gen perceptual contrast model (WCAG 3 candidate) | Checking contrast beyond the WCAG 2.x ratio model | https://apcacontrast.com |

---

## 7. Data Viz

| Resource | What it is | Best for | URL |
|----------|------------|----------|-----|
| Datawrapper blog | Practical chart-design articles from a charting tool vendor | Concrete "which chart type, and why" guidance | https://www.datawrapper.de/blog |
| FT Visual Vocabulary | Chart-type selection poster from the Financial Times | Fast lookup: "what chart communicates this relationship" | https://ft-interactive.github.io/visual-vocabulary |
| Observable Plot | Declarative charting library (grammar-of-graphics style) | Building custom charts without D3's full ceremony | https://observablehq.com/plot |
| Vega-Lite | Declarative visualization grammar (JSON spec → chart) | Programmatic, data-driven chart generation | https://vega.github.io/vega-lite |
| Visualization Analysis & Design (Munzner) | Academic-grade textbook on vis design principles | Rigorous grounding for dashboard/data-viz decisions | https://www.cs.ubc.ca/~tmm/vadbook |

---

## 8. Motion

| Resource | What it is | Best for | URL |
|----------|------------|----------|-----|
| Material Motion | Google's motion-design specification (easing, duration, choreography) | Duration/easing values with documented rationale | https://m3.material.io/styles/motion/overview |
| Framer Motion docs | Full API + guide for the Framer Motion library | Implementation reference alongside the library itself | https://www.framer.com/motion |
| Animation Principles for the Web (Val Head) | Talk/writing on applying classical animation principles to UI | Understanding *why* an easing curve or duration choice reads as right | https://valhead.com |

---

## 9. Inspiration (Handle With Care)

**Warning:** Dribbble-style galleries (Dribbble, Behance, and similar) showcase *concept* shots — static frames optimized for likes, not working software. They routinely omit states (empty, error, loading), ignore real content lengths, use fake data, and skip accessibility entirely. Treat them as a source of **craft details only** — color pairing, an icon treatment, a card texture — never as a reference for structure, flow, or completeness.

| Resource | What it is | Use it for | URL |
|----------|------------|-------------|-----|
| Dribbble | Concept-shot design gallery | Isolated visual/craft details, never full-screen structure | https://dribbble.com |
| Behance | Portfolio/case-study gallery, often deeper than Dribbble shots | Case studies with process explanation — read the write-up, not just the mockup | https://www.behance.net |

**Do:** extract one specific detail (a gradient, a spacing choice, a micro-interaction idea) and validate it against real content before using it.
**Don't:** treat a Dribbble shot as evidence a layout works — it has never been tested with a 40-character label or a 0-row table.

---

## 10. How to Use These

1. **Study three exemplar apps in the same category before designing.** If you're building a billing screen, look at three real billing screens (Stripe, a Mobbin billing-flow collection, a competitor) before drawing anything. Category-specific convention beats general taste.
2. **Steal structure, not skin.** Copy the information architecture, the field grouping, the empty/error state handling — not the exact color or font. Skin without structure produces the same generic-LLM-output problem this skill exists to fix.
3. **Prefer a solved problem over an invented one.** If Carbon, Polaris, or Primer has already published guidance for the exact component you need (a data table, a settings page, a permission picker), use their solution as the starting point. Reinventing a data-table sort/filter interaction that IBM has already user-tested is wasted effort.
4. **Cross-reference before trusting a single source.** One example can be a team's idiosyncrasy. Three examples agreeing is a convention.

---

## References

- [./elegance-playbook.md](./elegance-playbook.md) — Applied corrections for generic-reading UI
- [./app-shell.md](./app-shell.md) — Shell archetypes, navigation IA, density modes
- [./data-display.md](./data-display.md) — Tables, filters, search, density, virtualization
- [./states.md](./states.md) — State matrix and skeleton/spinner rules
- [./forms.md](./forms.md) — Form layout, validation timing, save models
- [./exemplars.md](./exemplars.md) — Applications worth studying and what to steal from each
- [../design-tokens.md](../design-tokens.md) — Token layering and naming
- [../eval/rubrics/app-ui-rubric.md](../../eval/rubrics/app-ui-rubric.md) — Weighted application UI scoring
- [../eval/rubrics/accessibility-audit.md](../../eval/rubrics/accessibility-audit.md) — Accessibility audit procedure

---
*Version: 0.1.0*
