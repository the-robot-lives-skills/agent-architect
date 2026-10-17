---
name: user-experience-engineer
description: >-
  Design and ship usable, accessible UX/UI for web, terminals, and specs. Use for wireframes, mockups,
  design systems, WCAG audits, personas, user stories, logos, landing pages, responsive components,
  prototypes, or design-to-code handoffs.
extended_description: >
  Design and implement production-ready user interfaces from brief through
  implementation across web, terminal, and specification formats. Use this skill
  when the user wants to design a web app, create a landing page, build UI
  components, select a visual style, wireframe an interface, run an accessibility
  audit, generate Next.js or HTML/CSS code from designs, create SVG mockups,
  create SVG logos, prototype with p5.js, design terminal UIs, run a market
  validation sprint, evaluate design quality, generate user personas, write user
  stories, extract screens and components from requirements, or hand off
  specifications to developers — even if they don't say "UX" or "design." Also
  trigger when users mention wireframes, mockups, style guides, design systems,
  conversion optimization, WCAG compliance, responsive design, component
  libraries, design sprints, Figma specs, logos, brand marks, logomarks,
  logotypes, user stories, personas, screen inventories, or landing page
  optimization. For application interfaces specifically, also trigger on: web app
  UI, admin panel, console, dashboard, data table, data grid, filters, empty
  state, loading skeleton, error state, modal vs drawer, toast, command palette,
  keyboard shortcuts, settings page, onboarding flow, app shell, sidebar
  navigation, information density, or "this UI looks generic/amateur — make it
  look designed."
ch-description: >-
  設計並交付實用、無障礙的網頁、終端與規格型 UX/UI。適用於線框稿、視覺稿、設計系統、WCAG 稽核、人物誌、使用者故事、標誌、登陸頁、響應式元件、
  原型或設計轉程式碼交付。
---

# User Experience Engineer

Comprehensive design methodology for building conversion-focused, accessible, and beautiful interfaces. LLM-native and optimized for AI-assisted design at every stage.

> **Inputs:** read `marketing-overview.yaml` at the product repo root if present (schema: [../../business-growth/marketing/references/marketing-overview-schema.md](../../business-growth/marketing/references/marketing-overview-schema.md)) — take audiences, voice, demo, and positioning from it for briefs and copy you implement; don't overwrite marketing-owned fields — propose changes.

## Overview

This skill transforms design briefs into production-ready interfaces through a structured, outcome-focused methodology. It provides:

- **Design philosophy** — First principles and decision frameworks
- **Market validation** — Pre-product testing and positioning
- **Quality assessment** — Objective rubrics, compliance checks, and benchmarks
- **Component library** — Reusable patterns for layouts, components, interactions, responsive, and accessibility
- **Application UI** — App shells, data-dense views, state matrices, forms at scale, dashboards, keyboard affordances, and the elegance playbook
- **Six design systems** — Complete style specifications for different industries and audiences
- **Implementation guides** — Format-specific code generation (Next.js, HTML/CSS, p5.js, TUI, SVG, Figma, landing pages)
- **Design workflows** — Structured methodologies for sprints, iteration, and handoff

## Core Philosophy

**Five Principles:**

1. **Restraint is the default** — Start minimal; add only what earns its place
2. **Convention over innovation** — 90% familiar, 10% novel (when justified)
3. **Accessibility is architecture** — Not an afterthought; baked in from start
4. **Design serves outcomes** — Every decision traces to user/business goal
5. **Grayscale before color** — Validate structure before applying aesthetics

**2026 Design Standards:**
- Minimal UI (intentional, not sparse)
- Bento grids for dashboard layouts
- Intentional friction (respectful, not annoying)
- AI transparency (disclose AI-generated content)
- Motion as communication (not decoration)

> For the full decision framework, identity principles, and quality defaults, see [references/core-philosophy.md](references/core-philosophy.md).

## Design Systems

### Style Selector

| If you need... | Choose | Signals |
|----------------|--------|---------|
| Sophistication & focus | **Minimal Tech** | Intelligence, trust, calm |
| Reliability & security | **Corporate Enterprise** | Expertise, stability, scale |
| Fun & approachability | **Consumer Playful** | Warmth, personality, accessibility |
| Authority & depth | **Editorial** | Craftsmanship, premium, content focus |
| Innovation & disruption | **Bold Expressive** | Creativity, confidence, risk-taking |
| Immersion & atmosphere | **Nocturne** | Focus, expertise, calm intensity |

### Industry Defaults

| Industry | Default Style | Rationale |
|----------|---------------|-----------|
| SaaS/Tech | Minimal Tech | Signals competence |
| Finance/Healthcare | Corporate Enterprise | Trust is paramount |
| E-commerce (lifestyle) | Consumer Playful | Emotional purchase drivers |
| Media/Publishing | Editorial | Content is the product |
| Agency/Creative | Bold Expressive | Demonstrates capability |
| Gaming/Media/Music | Nocturne | Dark-native immersion |
| Monitoring/DevOps | Nocturne | Data on dark canvas |
| Creative Tools | Nocturne | Professional instrument feel |

### Style Mixing Rules

Styles can be combined: one dominates (80%), another accents (20%).

**Compatible:** Minimal Tech + Editorial (content-heavy SaaS), Corporate + Minimal (fintech), Playful + Editorial (lifestyle blogs), Nocturne + Minimal Tech (dark dev tools), Nocturne + Bold Expressive (dark creative portfolios)

**Risky:** Bold Expressive + Corporate (conflicting signals), Playful + Dense Data (cognitive overload), Nocturne + Consumer Playful (dark undermines warmth), Nocturne + Corporate Enterprise (dark undermines institutional trust)

> For detailed color palettes, typography scales, spacing systems, component styling, and do's/don'ts, see the individual style files in [references/styles/](references/styles/).

## Styleguide Engine & `@noizu/styleguide` Package

The styleguide-engine is the **primary rendering target** for all style guides. It generates interactive HTML design systems from YAML configuration — an agent writes ~12 seed values and the engine produces 300+ CSS custom properties, 22 component generators, and a full themed style guide.

### The YAML-First Workflow

```
12 seed values (5 colors, 4 semantics, 1 font family, 1 radius)
  → 300+ CSS custom properties (gray ramp, spacing scale, component tokens)
    → 22 CSS generators (cards, buttons, forms, indicators, shells, typography, ...)
      → complete themed style guide (interactive HTML with live component previews)
```

**What an agent writes** — 4 YAML files, ~30 lines total:

| File | Contents | Required? |
|------|----------|-----------|
| `assets/theme-template/style-guide.meta.yaml` | name, slug, title, description | **Yes** |
| `assets/theme-template/style-guide.vars.yaml` | ~12 seed tokens (colors, fonts, radius) | **Yes** |
| `assets/theme-template/branding.yaml` | Brand identity (intent, audience, tone, keywords) | **Yes** |
| `assets/theme-template/style-guide.color-modes.yaml` | Distinct light/dark surface/text/border tokens | **Yes** |

**What the engine derives** — everything else: full gray ramp, spacing scale, font size scale, component tokens, dark mode, responsive breakpoints, scoped CSS for 22 component types.

> `assets/theme-template/` ships the required 4 plus extended facet variants (`color-palette`, `css-snippets`, `page-layouts`, `semantic-classes`, `shell-layouts`, `spacing`, `typography`) — copy only what you need; the rest inherit from the base theme.

> For the complete YAML schema, section-to-file mapping, and worked examples, see [references/outputs/engine-styleguide.md](references/outputs/engine-styleguide.md).
> For end-to-end setup (two workflows, checklist, pitfalls), see [references/outputs/styleguide-setup-guide.md](references/outputs/styleguide-setup-guide.md).
> For fine-tuning treatises into engine theme YAML, see **theme-designer**.

### Package: `@noizu/styleguide`

Published to Verdaccio (`npm.noizu.com`). Provides React components, CSS generation, and the interactive viewer, exposed via grouped subpath imports (`./primitives`, `./showcases`, `./layout`, `./providers`, `./viewers`, `./demos`, `./sections`, `./css-gen`, `./types`) for tree-shaking. Backward-compatible catch-alls (`./components`, `./viewer`) still work but pull in everything — prefer the grouped imports.

> For the full component reference — every subpath, export, and type listed — see [references/outputs/engine-styleguide.md](references/outputs/engine-styleguide.md) §10.

### CLI: `styleguide-serve` (preferred way to render a style guide)

**Default to the npx launcher.** It needs no cloned engine and no scaffolded app — point it at a theme directory and it caches a viewer, symlinks your themes, generates CSS, and starts the dev server:

```bash
# Via npx (no install required — pulls the latest published package)
npx @noizu/styleguide serve ./design/theme/

# Custom port; --clean rebuilds a stale viewer cache (e.g. after a package upgrade)
npx @noizu/styleguide serve ./design/theme/ --port 3001 --clean
```

The theme directory must contain `theme-*` subdirectories, each with `assets/theme-template/style-guide.meta.yaml`. First run installs dependencies (~20s); subsequent runs start in ~3s. Prefer this over `./serve-project.sh {domain}` (which requires the cloned engine) and over scaffolding a full app — use those only when the style guide must live inside a project's own Next.js frontend.

#### Improperly set up themes are the most common failure — guard against it

1. **Don't hand-author the base theme.** The launcher copies the canonical, complete `theme-style-guide` (the correct base, shipped in the package) into your config dir automatically. Each custom theme sets `base-theme: "theme-style-guide"` and overrides **only the facets that differ** — everything else inherits. A hand-rolled/partial base is the #1 cause of broken renders (no centered content, missing sections, generic styling). To inspect the canonical base, copy it from `node_modules/@noizu/styleguide/dist/engine-src/config/theme-style-guide/`.
2. **Fill the required fields, or it won't render:** `name` + `slug` in `assets/theme-template/style-guide.meta.yaml` (slug must match the dir suffix), and a non-empty `vars.groups` in `assets/theme-template/style-guide.vars.yaml`. Strongly recommended: `assets/theme-template/branding.yaml`, `color-modes` (light + dark), `semantic-classes`, `page-layouts` (these inherit from base if omitted but should be set for production).
3. **Read the validation output.** Both CSS generation (console) and the running viewer (a static **alert card** at the top of the page) report problems as `✗ [slug] section: msg` (red = error, breaks rendering) and `⚠ [slug] section: msg` (amber = warning, degrades it). Treat them as a punch list: resolve every `✗`, then every `⚠`. The most common warning is a css/jsx snippet whose `target-section` isn't defined in `page-sections` — add the section id or fix the snippet.

See [references/outputs/styleguide-setup-guide.md](references/outputs/styleguide-setup-guide.md) §2 for the full launcher workflow, required-fields table, and warning reference.

## Component & Pattern Library

| Category | File | Contents |
|----------|------|----------|
| **Layout** | `references/patterns/layout.md` | Bento grid, single column, sidebar+main, section stack, scroll snap |
| **Components** | `references/patterns/components.md` | Buttons, forms, cards, navigation, modals, feedback, data display |
| **Interaction** | `references/patterns/interaction.md` | Micro-interactions (50-100ms), hover (100-150ms), transitions (150-300ms) |
| **Responsive** | `references/patterns/responsive.md` | Fluid typography (`clamp()`), container queries, mobile nav, touch targets |
| **Accessibility** | `references/patterns/accessibility.md` | Visual contrast, keyboard nav, ARIA, screen readers, cognitive, motion |

Patterns are starting points — customize within constraints (colors yes, maintain contrast; spacing ±20%; respect reduced-motion).

> For detailed pattern specifications, see [references/patterns/](references/patterns/).

## Web Application UI

Application interfaces are a different discipline from marketing pages: the user already decided to be here, arrives 40 times a week, and is judged on task completion rather than conversion. Marketing instincts — centered content, oversized type, cards around everything, uniform spacing, only the happy path — are the most common cause of an app screen that is technically correct but reads as amateur.

| Need | File |
|------|------|
| **Start here / the sequence** | `references/app/index.md` |
| **"Make it look designed"** — 20 tells, spacing rhythm, color ratios, hierarchy, craft details, 10-min diagnostic pass | `references/app/elegance-playbook.md` |
| Precedent: what to study and what to steal | `references/app/exemplars.md` |
| Shell, navigation IA, page headers, URL-as-state, density | `references/app/app-shell.md` |
| Tables, filters, search, selection, bulk actions, virtualization | `references/app/data-display.md` |
| Empty / loading / error / permission / offline states | `references/app/states.md` |
| Forms at scale, validation timing, save models, wizards | `references/app/forms.md` |
| Modal vs drawer vs popover, layering, toasts, undo | `references/app/overlays.md` |
| KPI tiles, chart selection, time ranges, drill-down | `references/app/dashboards.md` |
| Activation flows, settings scopes and IA | `references/app/onboarding-and-settings.md` |
| Shortcuts, command palette, selection, focus management | `references/app/keyboard-and-power-users.md` |
| Component contracts, composition, headless primitives | `references/app/component-api-design.md` |
| Global search, faceted search, zero-results | `references/app/search-and-findability.md` |
| Notification architecture: inbox, badges, channels, email | `references/app/notifications.md` |
| Presence, comments, mentions, sharing & permissions | `references/app/collaboration.md` |
| **AI features in-product** — when *not* to use chat, streaming, citations, undo | `references/app/ai-surfaces.md` |
| Bulk import/export, column mapping, partial failure | `references/app/data-import-export.md` |
| Usage meters, quota states, upgrade/dunning/cancellation | `references/app/billing-and-usage.md` |
| String growth, RTL, 400% zoom reflow | `references/app/i18n-rtl-and-reflow.md` |
| Print CSS, PDF reports, pagination | `references/app/print-and-reports.md` |
| **The feedback loop** — render → lint → look → stress → drive | `references/app/render-and-critique.md` |
| One-page rule summary | `references/app/cheatsheet.md` |
| Pattern libraries, design systems, books, tooling | `references/app/resources.md` |

**Design order that produces elegant app UI:** object & permission model → screen inventory & IA → shell archetype → **state matrix before layout** → layout at real density with real data → tokens & components → keyboard/a11y pass → diagnostic pass + rubric.

**A design is not reviewed until it has been rendered and looked at.** Source review catches logic errors and nothing about appearance. Run `scripts/design-lint.js` for the mechanical rules (spacing regularity, contrast, type scale, chrome ratio, motion, target size, accessible names) and the visual pass for everything above that line.

```bash
node scripts/design-lint-cli.mjs http://localhost:3000/screen --themes light,dark --shot .design-out/
```

> Start here for rules without reasoning: [references/app/cheatsheet.md](references/app/cheatsheet.md) (one page).
> Entry point and full sequence: [references/app/index.md](references/app/index.md).
> The feedback loop: [references/app/render-and-critique.md](references/app/render-and-critique.md).
> End-to-end walkthrough (deployment console, including what the first draft got wrong): [references/worked-example-ops-console.md](references/worked-example-ops-console.md).

## Quality Baselines

Non-negotiable minimums for production work:

| Category | Metric | Minimum | Target |
|----------|--------|---------|--------|
| **Accessibility** | Axe violations | 0 critical/serious | 0 all |
| | WCAG level | 2.2 AA | 2.2 AA |
| | Color contrast | 4.5:1 body, 3:1 UI | — |
| **Performance** | Lighthouse | 75 | 90+ |
| | LCP | < 2.5s | < 1.5s |
| | INP | < 200ms | < 100ms |
| | CLS | < 0.1 | < 0.05 |
| **Design** | Rubric score | 7/10 | 8.5/10 |
| | App UI rubric (`eval/rubrics/app-ui-rubric.md`) | 7/10 | 8.5/10 |
| | Heuristic score | 70% | 85% |
| **Conversion** | Landing page | > 2% | > 5% |
| | Ad CTR | > 1% display, > 3% search | — |

### Evaluation Timing

| Phase | Evaluation | Reference |
|-------|------------|-----------|
| Wireframes | Heuristic review | `eval/rubrics/heuristics.md` |
| Visual design | Design rubric | `eval/rubrics/rubrics.md` |
| Application screens | App UI rubric + diagnostic pass | `eval/rubrics/app-ui-rubric.md`, `references/app/elegance-playbook.md` |
| Implementation | Automated checks | `eval/rubrics/automated-checks.md` |
| Pre-launch | Full audit | All eval files |
| Post-launch | Conversion analysis | `eval/rubrics/conversion-benchmarks.md` |

> For detailed evaluation procedures, see [eval/](eval/).

## Output Spectrum

Design progresses from low to high fidelity:

```
Brief → ASCII Wireframes → PlantUML Salt → Grayscale SVG → Color Mockups
  ↓
Planning artifacts (md stage):
  ├── Product management artifacts (personas, user stories, screens, components)
  └── Sitemap markdown (information architecture)
  ↓
Format-specific implementations:
  ├── Full-stack scaffold (Elixir + Next.js + nginx via init-proj-scaffold)
  ├── Next.js/React (interactive web)
  ├── HTML/CSS (static/simple)
  ├── Engine style guide (interactive, multi-theme via styleguide-engine)
  ├── Theme treatise (design-theory doc consumed by theme-designer)
  ├── Landing page (conversion-focused)
  ├── p5.js (interactive prototype)
  ├── Textual TUI (terminal app)
  ├── SVG mockups (visual direction)
  ├── SVG logos (brand identity)
  └── Figma spec (external handoff)
```

### Format Selection

| Need | Format | Reference |
|------|--------|-----------|
| Full-stack project (backend + frontend + infra) | Project Scaffold | `references/outputs/project-scaffold.md` |
| Personas, stories, screens, components | Product Mgmt Artifacts | `references/outputs/product-management-artifacts.md` |
| Information architecture | Sitemap Markdown | `references/outputs/sitemap.md` |
| Production web app | Next.js | `references/outputs/nextjs.md` |
| Marketing/conversion page | Landing Pages | `references/outputs/landing-pages.md` |
| Visual style guide | Engine Style Guide | `references/outputs/engine-styleguide.md` |
| Style guide setup (end-to-end) | Setup Guide | `references/outputs/styleguide-setup-guide.md` |
| Theme design rationale (pre-YAML) | Theme Treatise | `references/outputs/theme-treatise.md` |
| Visual direction | SVG Mockups | `references/outputs/svg-mockups.md` |
| Brand identity / logos | SVG Logos | `references/outputs/svg-logos.md` |
| Interaction testing | p5.js | `references/outputs/p5js.md` |
| CLI/terminal tool | Textual TUI | `references/outputs/textual-tui.md` |
| External handoff | Figma Spec | `references/outputs/figma-spec.md` |
| Static/simple site | HTML/CSS | `references/outputs/html-css.md` |
| Brand/OG/hero/screen image generation | .media.prompt | `references/outputs/media-prompts.md` |

> For wireframe format details (ASCII, PlantUML Salt, Wireweave DSL, Mermaid), see [references/wireframes.md](references/wireframes.md).
> For implementation guides, see [references/outputs/](references/outputs/).

## Key Workflows

### 1. New Design Project (5-10 days)

```
Brief → Interpret → Personas & Stories → Screens & Components →
Select Style → SITEMAP.md → Wireframe → Grayscale Mockup →
Add Color → Pattern Application → Quality Eval → Generate Output → Handoff
```

Product management artifacts (personas, user stories, screens, components) are generated after brief interpretation and before style selection. They define WHAT the product does and WHO it serves — the sitemap and wireframes then define HOW it looks.

See `references/outputs/product-management-artifacts.md` for the full three-phase pipeline.

Start: `references/process/brief-interpretation.md` → Full sprint: `references/process/design-sprint.md`

### 1b. Web Application UI (3-7 days)

```
Object & permission model → Screen inventory + IA → Shell archetype →
State matrix per screen → Layout at real density with real data →
Tokens + component contracts → Keyboard & a11y pass → Diagnostic pass + rubric
```

| Phase | Output | Reference |
|-------|--------|-----------|
| Model | Entities, relationships, who-can-do-what | `references/outputs/product-management-artifacts.md` |
| IA | Screen list, nav tree, URL scheme | `references/app/app-shell.md`, `references/outputs/sitemap.md` |
| Shell | One archetype + responsive collapse plan | `references/app/app-shell.md` |
| States | State matrix per screen, written *before* layout | `references/app/states.md` |
| Layout | Wireframes at production density with ugly real data | `references/app/data-display.md`, `references/wireframes.md` |
| System | Spacing rhythm, tinted neutral ramp, type scale, component contracts | `references/app/elegance-playbook.md`, `references/app/component-api-design.md` |
| Keyboard | Shortcut map, focus plan, WCAG 2.2 AA | `references/app/keyboard-and-power-users.md` |
| Gate | Render → lint → visual pass → stress → keyboard drive → rubric ≥ 7.0 | `references/app/render-and-critique.md`, `eval/rubrics/app-ui-rubric.md` |

### 2. Product Management Artifacts (2-4 hours)

```
Read project → Normalize dirs → Generate Personas (5-10) →
Generate User Stories (100) → Extract Screens → Extract Components → Validate
```

Start: `references/outputs/product-management-artifacts.md`

### 3. Market Validation Sprint (5 weeks)

```
Pitch → Personas → Positioning → Landing Page → Ad Creative →
Traffic Experiment → Measurement → Decision: Build/Pivot/Kill
```

Start: `references/marketing-validation.md` → Landing page: `references/outputs/landing-pages.md`

### 4. Accessibility Audit (5-10 hours)

```
Automated Checks → Manual Keyboard Nav → Screen Reader Test →
Pattern Review → Documentation → Fixes → Re-test
```

Start: `eval/rubrics/accessibility-audit.md` → Patterns: `references/patterns/accessibility.md`

### 5. Component Design (2-4 hours per component)

```
Need Identification → Pattern Selection → Style Application →
Accessibility Review → Responsive Adaptation → Documentation
```

Start: `references/patterns/components.md` → Style: `styles/<chosen>.md`

### 6. New Project Scaffold (5 minutes)

```
init-proj-scaffold <project_dir> <slug> <elixir_module>
  → Extracts start-app template to projects/<project_dir>/app/
  → Hydrates Elixir modules, OTP app, Dockerfile, package.json
  → Registers DB user + databases in Postgres and Redis ACL
  → cd projects/<project_dir>/app && make init && make build && make run
```

Start: `references/outputs/project-scaffold.md`

### 7. Style Guide Construction (2-4 hours)

> **Rendering target:** The styleguide-engine is the primary output for all style guides. Write ~12 YAML seed values → engine generates 300+ CSS properties → full interactive style guide. See `references/outputs/engine-styleguide.md` for integration details.

```
Brief → Style Selection → Color Derivation → Typography →
Spacing/Grid → Components → Interaction → Assets → Validation
  ↓
Convert to engine YAML → styleguide-serve (or ./serve-project.sh) → interactive style guide
```

Start: `references/process/style-guide-construction.md` → Examples: `styles/examples/`
Theme treatise (design rationale, written before YAML extraction): `references/outputs/theme-treatise.md`
Engine output: `references/outputs/engine-styleguide.md` (YAML extraction, theme templates, dev server)
Quick preview: `npx @noizu/styleguide serve ./design/theme/`

### Process Selection

| Goal | Process | Duration |
|------|---------|----------|
| Unclear requirements | Brief Interpretation | 1-2 hours |
| Test idea viability | Validation Sprint | 1-5 weeks |
| Design a product | Design Sprint | 2-4 weeks |
| Incorporate feedback | Iteration Protocol | Per cycle |
| Phase transition | Quality Gates | 30 min |
| Build a style guide | Style Guide Construction | 2-4 hours |
| Ready for dev | Handoff | 1-2 days |

> For detailed process methodologies, see [references/process/](references/process/).
> For market validation methodology, see [references/marketing-validation.md](references/marketing-validation.md).

## Visual Direction Mockups

Before committing to a visual style for a new page, site, or brand surface, run the shared mockup-direction workflow (`../../../shared/mockup-direction-workflow.md`): plan 3–5 style directions → prepare `.media.prompt` prompts (nano banana / `gemini-2.5-flash-image` preferred) → **hard gate: user approves plan + prompts** → generate → agent critique + user feedback loop → proceed only with the user-selected direction. Tool detection: `generate-media-prompt` CLI first, npl-mcp media tool when live, inline SVG/HTML fallback with disclosed downgrade.

- **Mockup artifacts:** landing/product-page style boards, hero concepts
- **Gate trigger:** new page/site/brand surface
- **Lock-in output:** design tokens + design-brief style section derived from the chosen direction
- **Bypass:** only on explicit "skip mockups" from the user — note it in the project tracker

## Quick Start Guides

### Scaffolding a New Project
1. Run `init-proj-scaffold <domain> <slug> <ElixirModule>`
2. `cd projects/<domain>/app && make init`
3. Generate product management artifacts: personas → stories → screens → components (see [references/outputs/product-management-artifacts.md](references/outputs/product-management-artifacts.md))
4. Set up themes in `frontend/src/config/` → `make regen`
5. Preview with `npx @noizu/styleguide serve ./design/theme/` (preferred; or `./serve-project.sh <domain>` if the engine is cloned)
6. `make build && make run` for full Docker stack
7. See [references/outputs/project-scaffold.md](references/outputs/project-scaffold.md) for full details (includes agent runbook)

### Designing a SaaS Product
1. Read [core-philosophy.md](references/core-philosophy.md) (philosophy)
2. [styles/minimal-tech.md](references/styles/minimal-tech.md) (SaaS default)
3. [references/process/brief-interpretation.md](references/process/brief-interpretation.md) (requirements)
4. [references/outputs/sitemap.md](references/outputs/sitemap.md) (define information architecture)
5. [references/patterns/](references/patterns/) (build components)
6. [references/outputs/nextjs.md](references/outputs/nextjs.md) (generate code)
7. [eval/rubrics/rubrics.md](eval/rubrics/rubrics.md) (quality check)

### Designing a Web Application UI
1. Read [app/index.md](references/app/index.md) for the sequence and screen archetypes
2. Find precedent in [app/exemplars.md](references/app/exemplars.md) §3 — two or three products that solved the same *structural* problem
3. Pick a shell in [app/app-shell.md](references/app/app-shell.md)
4. Write the state matrix per screen ([app/states.md](references/app/states.md)) **before** drawing layout
5. Design each screen with its archetype file (data-display / forms / dashboards / onboarding-and-settings)
6. Apply [app/elegance-playbook.md](references/app/elegance-playbook.md) §3-§8 (spacing, color, type, hierarchy, density)
7. Keyboard + a11y pass ([app/keyboard-and-power-users.md](references/app/keyboard-and-power-users.md))
8. Copy the token layer and components from [assets/app-starter/](assets/app-starter/) rather than re-deriving them
9. Render it, lint it, look at it ([app/render-and-critique.md](references/app/render-and-critique.md)); stress with [assets/hostile-fixtures/](assets/hostile-fixtures/)
10. Score with [eval/rubrics/app-ui-rubric.md](eval/rubrics/app-ui-rubric.md) — iterate to 7.0+

### Fixing a UI That Looks Generic
1. Run the twenty tells: [app/elegance-playbook.md](references/app/elegance-playbook.md) §2 — each row is a checkable defect
2. Fix spacing first (§3) — the highest-leverage change; make inter-group gaps ≥2× intra-group
3. Fix color ratios (§4) — 90/7/3 neutral/muted/accent, tint the neutral ramp
4. Fix hierarchy (§7) — one primary action, chrome under 25% of viewport
5. Fill in the missing states ([app/states.md](references/app/states.md)) — usually the largest gap
6. Re-render and re-lint (`node scripts/design-lint-cli.mjs <url>`), then look at it again
7. Re-score with [eval/rubrics/app-ui-rubric.md](eval/rubrics/app-ui-rubric.md)

### Validating a Product Idea
1. Read [marketing-validation.md](references/marketing-validation.md)
2. Generate personas and positioning
3. Create landing page via [references/outputs/landing-pages.md](references/outputs/landing-pages.md)
4. Run traffic test and measure
5. Check against [eval/rubrics/conversion-benchmarks.md](eval/rubrics/conversion-benchmarks.md)

### Improving Accessibility
1. Run [eval/rubrics/accessibility-audit.md](eval/rubrics/accessibility-audit.md)
2. Automated checks via [eval/rubrics/automated-checks.md](eval/rubrics/automated-checks.md)
3. Reference [references/patterns/accessibility.md](references/patterns/accessibility.md)
4. Fix violations and re-test

### Building a Style Guide
1. Complete [references/process/brief-interpretation.md](references/process/brief-interpretation.md)
2. Select style from Style Selector table above
3. Follow [references/process/style-guide-construction.md](references/process/style-guide-construction.md)
4. Reference [styles/examples/](references/styles/examples/) for worked examples
5. Validate against [eval/rubrics/rubrics.md](eval/rubrics/rubrics.md)
6. Convert to engine YAML via [references/outputs/engine-styleguide.md](references/outputs/engine-styleguide.md) (only 4 YAML files needed — engine derives the rest)
7. Set up the engine: [references/outputs/styleguide-setup-guide.md](references/outputs/styleguide-setup-guide.md) (end-to-end setup, two workflows, codefre.sh reference)
8. Preview: `npx @noizu/styleguide serve ./design/theme/` or `./serve-project.sh {project-name}`

### Creating a Logo
1. Read [references/outputs/svg-logos.md](references/outputs/svg-logos.md) (logo types, principles, templates)
2. Select style from Style Selector table above (drives logo aesthetic)
3. Choose logo type: logomark, logotype, combo mark, monogram, or emblem
4. Build on construction grid, apply optical corrections
5. Produce all required variants (color, reversed, mono, favicon)
6. Convert text to paths for production delivery
7. Document usage rules (clear space, minimum sizes, don'ts)

### Building a Component Library
1. Reference [references/patterns/](references/patterns/) for each component
2. Apply chosen [styles/](references/styles/) system
3. Generate in target format via [references/outputs/](references/outputs/)
4. Evaluate via [eval/rubrics/rubrics.md](eval/rubrics/rubrics.md)

## Reference Guide

### When to Read Each Reference

| Task | Read These |
|------|-----------|
| **Scaffolding a new project** | `references/outputs/project-scaffold.md` |
| **Generating personas, stories, screens** | `references/outputs/product-management-artifacts.md` |
| **Starting any project** | `references/core-philosophy.md` |
| **Choosing visual direction** | `styles/<industry-default>.md` |
| **Understanding typography** | `references/typography.md` |
| **Understanding visual design principles** | `references/visual-design-principles.md` |
| **Wireframing** | `references/wireframes.md` |
| **Market validation** | `references/marketing-validation.md` + `references/outputs/landing-pages.md` |
| **Building layouts** | `references/patterns/layout.md` |
| **Building components** | `references/patterns/components.md` + `references/patterns/interaction.md` |
| **Designing a web application UI** | `references/app/index.md` → `references/app/elegance-playbook.md` → archetype file |
| **UI looks generic / amateur** | `references/app/elegance-playbook.md` §2 + §13 |
| **Data tables, filters, search** | `references/app/data-display.md` |
| **Empty / loading / error states** | `references/app/states.md` |
| **App forms, wizards, destructive actions** | `references/app/forms.md` |
| **Modal vs drawer vs page** | `references/app/overlays.md` |
| **App shell & navigation** | `references/app/app-shell.md` |
| **Dashboards & analytics UI** | `references/app/dashboards.md` |
| **Onboarding & settings IA** | `references/app/onboarding-and-settings.md` |
| **Shortcuts & command palette** | `references/app/keyboard-and-power-users.md` |
| **Component API contracts** | `references/app/component-api-design.md` |
| **Finding prior art / exemplar apps** | `references/app/exemplars.md` + `references/app/resources.md` |
| **Scoring an application UI** | `eval/rubrics/app-ui-rubric.md` |
| **Ensuring accessibility** | `references/patterns/accessibility.md` + `eval/rubrics/accessibility-audit.md` |
| **Responsive design** | `references/patterns/responsive.md` |
| **Quality evaluation** | `eval/rubrics/rubrics.md` + `eval/rubrics/heuristics.md` |
| **Performance tuning** | `eval/rubrics/performance-budget.md` + `eval/rubrics/automated-checks.md` |
| **Conversion optimization** | `eval/rubrics/conversion-benchmarks.md` + `references/marketing-validation.md` |
| **Planning site architecture** | `references/outputs/sitemap.md` |
| **Generating web code** | `references/outputs/nextjs.md` or `references/outputs/html-css.md` |
| **Terminal UI** | `references/outputs/textual-tui.md` |
| **Interactive prototype** | `references/outputs/p5js.md` |
| **Visual mockups** | `references/outputs/svg-mockups.md` |
| **Creating logos** | `references/outputs/svg-logos.md` + `styles/<chosen>.md` |
| **Design handoff** | `references/outputs/figma-spec.md` + `references/process/handoff.md` |
| **Running a design sprint** | `references/process/design-sprint.md` + `references/process/quality-gates.md` |
| **Building a style guide** | `references/process/style-guide-construction.md` + `styles/examples/` |
| **Engine style guide** | `references/outputs/engine-styleguide.md` |
| **Authoring a theme treatise** | `references/outputs/theme-treatise.md` |
| **Engine setup (end-to-end)** | `references/outputs/styleguide-setup-guide.md` |
| **Package imports & component API** | `references/outputs/engine-styleguide.md` §10 |
| **Feedback iteration** | `references/process/iteration.md` |
| **Generating brand/OG/hero/screen art** | `references/outputs/media-prompts.md` |
| **Planning visual style directions** | `../../../shared/mockup-direction-workflow.md` |

All reference paths are relative to `references/`.

## Related Skills

- **conversion-engineer** — Coordinate multi-stream income portfolio using UX deliverables
- **market-intelligence** — Identify and validate niches before designing
- **monetization-strategy** — Choose income stream before building
- **ai-templates** — Build AI-powered digital products with UX-optimized landing pages
- **content-publishing** — Build authority through content with consistent visual identity
- **print-on-demand** — Design merchandise with brand-consistent visual systems
- **media-generator** — Author .media.prompt files + run generate-media-prompt to render direction mockups and brand/OG/hero art

## Bundled Resources

### Root
- [INTRODUCTION.md](references/INTRODUCTION.md) — Consumer I/O contract: inputs, outputs, conventions, reading order (read before this file)

### References

**Foundation** (read first for any project):
- [core-philosophy.md](references/core-philosophy.md) — Design philosophy, identity, decision framework, quality defaults
- [wireframes.md](references/wireframes.md) — Text-based wireframe formats: ASCII, PlantUML Salt, Wireweave DSL, Mermaid
- [marketing-validation.md](references/marketing-validation.md) — Market validation methodology: personas, positioning, landing pages, ad creative, conversion measurement
- [typography.md](references/typography.md) — Typography fundamentals: anatomy, classification, spacing, scale, pairing, performance, accessibility
- [worked-example-ops-console.md](references/worked-example-ops-console.md) — End-to-end application design: brief → IA → shell → state matrix → three screens → tokens → keyboard/a11y → diagnostic pass, including what the first draft got wrong
- [visual-design-principles.md](references/visual-design-principles.md) — Seven foundations of visual design: Gestalt perception, elemental form, spatial structure, attentional hierarchy, communicative meaning, interactive affordance, systemic coherence

**Evaluation** (`eval/`):
- [rubrics.md](eval/rubrics/rubrics.md) — Design quality scoring criteria (visual, interaction, copywriting, accessibility)
- [heuristics.md](eval/rubrics/heuristics.md) — Nielsen's 10 usability heuristics with evaluation process
- [automated-checks.md](eval/rubrics/automated-checks.md) — Axe, Lighthouse, ESLint configurations and automation
- [accessibility-audit.md](eval/rubrics/accessibility-audit.md) — WCAG 2.2 compliance testing procedures
- [performance-budget.md](eval/rubrics/performance-budget.md) — Core Web Vitals targets and monitoring
- [conversion-benchmarks.md](eval/rubrics/conversion-benchmarks.md) — Industry conversion standards and benchmarks
- [app-ui-rubric.md](eval/rubrics/app-ui-rubric.md) — Weighted scoring rubric for web application UI, plus a 10-minute triage pass

**Process** (`references/process/`):
- [brief-interpretation.md](references/process/brief-interpretation.md) — Extract requirements, identify constraints, surface tensions
- [design-sprint.md](references/process/design-sprint.md) — 5-day rapid design methodology (discovery → design → specification → handoff)
- [validation-sprint.md](references/process/validation-sprint.md) — 5-week market validation (personas → positioning → landing page → traffic test)
- [iteration.md](references/process/iteration.md) — Feedback collection, triage, implementation, and verification cycles
- [quality-gates.md](references/process/quality-gates.md) — Phase transition checkpoints and approval criteria
- [handoff.md](references/process/handoff.md) — Developer handoff specifications and design-to-code protocols
- [style-guide-construction.md](references/process/style-guide-construction.md) — Step-by-step construction from style specs, including 80/20 mixing mechanics

**Patterns** (`references/patterns/`):
- [layout.md](references/patterns/layout.md) — Grid systems (8px, bento), page structures (sidebar, single-column, section stack)
- [components.md](references/patterns/components.md) — UI components (buttons, forms, cards, navigation, modals, feedback, data)
- [interaction.md](references/patterns/interaction.md) — Motion patterns, transitions, loading states, scroll animations
- [responsive.md](references/patterns/responsive.md) — Fluid typography, container queries, mobile navigation, touch optimization
- [accessibility.md](references/patterns/accessibility.md) — Visual, keyboard, screen reader, cognitive, and motion accessibility patterns

**Application UI** (`references/app/`):
- [index.md](references/app/index.md) — Entry point: how app UI differs from marketing UI, the design sequence, screen archetypes, non-negotiables
- [elegance-playbook.md](references/app/elegance-playbook.md) — The twenty tells, spacing rhythm, color ratios, product typography, hierarchy, density, microcopy, motion, craft details, 10-minute diagnostic pass
- [exemplars.md](references/app/exemplars.md) — Applications worth studying, precedent-by-problem index, category conventions, what not to copy
- [app-shell.md](references/app/app-shell.md) — Shell archetypes, navigation IA, page headers, URL-as-state, density modes, responsive collapse
- [data-display.md](references/app/data-display.md) — Tables, lists, boards, columns, sorting, filtering, search, pagination, selection, bulk actions, virtualization
- [states.md](references/app/states.md) — The state matrix: empty, loading, error, permission, offline, stale, long-running; skeletons vs spinners; optimistic UI
- [forms.md](references/app/forms.md) — Form layout, validation timing, input catalog, save models, wizards, destructive actions
- [overlays.md](references/app/overlays.md) — Modal vs drawer vs popover vs page, layering tokens, toasts, confirmation vs undo
- [dashboards.md](references/app/dashboards.md) — Dashboard purpose, KPI tiles, chart selection, time ranges, drill-down, per-widget failure
- [onboarding-and-settings.md](references/app/onboarding-and-settings.md) — Activation flows, teach-in-place, checklists; settings scopes, dangerous zones, API keys
- [keyboard-and-power-users.md](references/app/keyboard-and-power-users.md) — Shortcut model, command palette, selection models, focus management
- [component-api-design.md](references/app/component-api-design.md) — Layers, prop contracts, composition, variants, headless primitives, component checklist
- [search-and-findability.md](references/app/search-and-findability.md) — Global search, faceted search, ranking, zero-results design
- [notifications.md](references/app/notifications.md) — Channel matrix, inbox, badge counts, grouping, preferences, transactional email
- [collaboration.md](references/app/collaboration.md) — Presence, comments, mentions, activity feeds, sharing and permission UI
- [ai-surfaces.md](references/app/ai-surfaces.md) — When not to use chat, surface archetypes, streaming, citations, correction and undo, refusal states
- [data-import-export.md](references/app/data-import-export.md) — Import pipeline, column mapping, validation preview, partial failure, export design
- [billing-and-usage.md](references/app/billing-and-usage.md) — Usage meters, quota progression, upgrade/downgrade, dunning, cancellation
- [i18n-rtl-and-reflow.md](references/app/i18n-rtl-and-reflow.md) — String growth, ICU plurals, RTL mirroring, logical properties, WCAG zoom and reflow
- [print-and-reports.md](references/app/print-and-reports.md) — Print CSS vs PDF, pagination control, page furniture, report parameters
- [render-and-critique.md](references/app/render-and-critique.md) — The feedback loop: render, lint, look, stress, drive; reading a screenshot well
- [cheatsheet.md](references/app/cheatsheet.md) — One-page condensation of the whole application track
- [resources.md](references/app/resources.md) — Pattern libraries, design systems, headless libraries, books, a11y and color tooling

**Styles** (`references/styles/`):
- [minimal-tech.md](references/styles/minimal-tech.md) — Barely-there UI: monochrome + accent, SaaS/AI/fintech default
- [corporate-enterprise.md](references/styles/corporate-enterprise.md) — Trust-forward: blue palettes, serif headings, finance/healthcare
- [consumer-playful.md](references/styles/consumer-playful.md) — Friendly: rounded, vibrant colors, bento grids, micro-animations
- [editorial.md](references/styles/editorial.md) — Typography-first: serifs, generous margins, content-focused
- [bold-expressive.md](references/styles/bold-expressive.md) — Anti-design: rule-breaking, high contrast, experimental
- [examples/](references/styles/examples/) — 10 worked style guide examples for "Ipso The Lorem, Inc." (pure and mixed styles)

**Output Formats** (`references/outputs/`):
- [project-scaffold.md](references/outputs/project-scaffold.md) — Full-stack project setup: `init-proj-scaffold` usage, template hydration, DB/Redis registration, post-scaffold backend + frontend + design system setup
- [product-management-artifacts.md](references/outputs/product-management-artifacts.md) — Three-phase pipeline: personas & user stories → screen extraction → component library; generates `project-management/` tree as design input
- [sitemap.md](references/outputs/sitemap.md) — Sitemap markdown: information architecture as a design artifact, translates to starter app's `/sitemap/page.tsx`
- [nextjs.md](references/outputs/nextjs.md) — Next.js App Router patterns, components, forms, deployment
- [html-css.md](references/outputs/html-css.md) — Vanilla HTML/CSS, design tokens, utility classes, responsive patterns
- [engine-styleguide.md](references/outputs/engine-styleguide.md) — Styleguide engine integration: YAML extraction from markdown, theme templates, symlink convention, dev server
- [styleguide-setup-guide.md](references/outputs/styleguide-setup-guide.md) — End-to-end setup: two workflows (engine viewer vs project-local), codefre.sh reference implementation, setup checklist, common pitfalls
- [theme-treatise.md](references/outputs/theme-treatise.md) — Theme treatise specification: design-theory document per theme (10-section contract), worked example, quality checklist; consumed by theme-designer for YAML fine-tuning
- [landing-pages.md](references/outputs/landing-pages.md) — Conversion-focused templates, A/B testing, analytics integration
- [p5js.md](references/outputs/p5js.md) — Interactive prototyping, animations, gesture handling
- [textual-tui.md](references/outputs/textual-tui.md) — Python TUI components, forms, themes, terminal patterns
- [svg-mockups.md](references/outputs/svg-mockups.md) — SVG mockup templates, annotation system, grayscale-to-hi-fi workflow
- [svg-logos.md](references/outputs/svg-logos.md) — SVG logo creation: logomarks, logotypes, combo marks, monograms, emblems, construction geometry, required variants, style integration
- [figma-spec.md](references/outputs/figma-spec.md) — Design handoff specifications, component docs, export strategy
- [media-prompts.md](references/outputs/media-prompts.md) — .media.prompt file convention for brand/OG/hero/screen asset generation

**Shared:**
- [mockup-direction-workflow.md](../../../shared/mockup-direction-workflow.md) — Cross-skill visual direction mockup loop (plan → gate → generate → lock-in)

### Assets
- [design-brief-worksheet.md](assets/design-brief-worksheet.md) — Fillable worksheet for capturing design requirements, constraints, and success criteria
- [project-tracker.md](assets/project-tracker.md) — Project tracking template for monitoring design progress, deliverables, and quality scores
- [theme-treatise-template.md](assets/theme-treatise-template.md) — Fillable 10-section skeleton for authoring a theme treatise
- [app-starter/](assets/app-starter/) — Copy-in application baseline: `assets/app-starter/tokens.css` (tinted neutral ramp, 4-tier spacing, density modes, z-index and motion scales, light+dark) plus `PageHeader`, `DataTable`, `FilterBar`, `EmptyState`, `ConfirmDialog`, `StatusDot`, `AppShell` — the required-prop contracts make an undesigned empty state or a bare "Are you sure?" impossible to ship
- [hostile-fixtures/](assets/hostile-fixtures/) — Data designed to break layouts: 200-character names, CJK, RTL, nulls, empty strings, 12-digit numbers, unbroken tokens, at 0/1/3/250 rows

### Scripts
- [design-lint.js](scripts/design-lint.js) — Browser-context linter for the mechanical rules in the elegance playbook; runs in DevTools, via Chrome MCP, or headless. No dependencies
- [design-lint-cli.mjs](scripts/design-lint-cli.mjs) — Headless runner across viewports and themes with optional screenshots; exit code = failing checks, so it gates CI
- [README.md](scripts/README.md) — Usage, options, thresholds, and what the linter cannot check
