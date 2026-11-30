---
name: lit-dev
description: >-
  Build and harden Lit 3 web components and design systems: reactive state, Shadow DOM,
  SSR, testing, packaging, framework integration, and Lit 2 migration. Use for
  LitElement, lit-html, decorators, directives, signals, contexts, tasks, or custom elements.
  For Noizu portfolio work, also covers the tobor-kit component toolkit (@noizu/tobor-kit),
  docs/CONVENTIONS.md family layout (configurator, backend examples, Cypress stubs),
  CDN island deployment to cdn.derobot.is, and BDD-style Cypress verification of lit islands.
extended_description: >
  Design and implement production-ready Lit v3 web components, from single elements
  through full design systems. Use this skill when the user wants to build a web
  component with Lit, create a custom element, design a component library, implement
  reactive properties, use Shadow DOM, add context or signals, set up Lit SSR, test
  web components, publish a component package, integrate Lit with React or Angular,
  migrate from Lit 2 to Lit 3, or architect a design system with Lit — even if they
  don't say "Lit" or "web component." Also trigger when users mention LitElement,
  lit-html, @customElement, reactive properties, Shadow DOM styling, :host selector,
  css tagged template, html tagged template, @property decorator, @state decorator,
  Constructable Stylesheets, Custom Elements, @lit/context, @lit/task, @lit-labs/signals,
  @lit-labs/ssr, lit/directives, or web component design patterns. For Noizu work, also
  trigger on: tobor-kit, @noizu/tobor-kit, cdn.derobot.is, lit islands, import map,
  noizu-* islands (noizu-waitlist, noizu-cookie-consent, noizu-faq, …), publish-cdn.sh,
  or Cypress/BDD testing of lit components.
ch-description: >-
  用 Lit 3 建置並強化 Web Components 與設計系統，涵蓋反應式狀態、Shadow DOM、SSR、測試、
  封裝、框架整合及 Lit 2 遷移。適用於 LitElement、lit-html、裝飾器、指令、signals、context、
  tasks 或自訂元素。
---

# Lit Web Component Designer

Design methodology and comprehensive API reference for building production-ready web components with Lit v3. Covers single elements through full design systems, with deep reference documentation sourced from lit.dev post-training.

## Overview

This skill transforms component requirements into production-ready Lit v3 web components through a structured, standards-first methodology. It provides:

- **Complete Lit v3 API reference** — Core API, decorators, lifecycle, reactive properties, templates, directives, styles, events, Shadow DOM, context, tasks, signals
- **Component design patterns** — Composition, mixins, reactive controllers, slot-based architecture
- **Design system architecture** — Token systems, theme switching, component libraries with CSS custom properties
- **Testing and publishing** — Web Test Runner setup, production builds, npm package publishing
- **Framework integration** — React wrappers via @lit/react, Angular compatibility
- **Migration guidance** — Lit 2 to Lit 3 upgrade path with breaking change inventory
- **Noizu portfolio integration** — tobor-kit toolkit conventions, CDN island deployment, BDD-style Cypress verification

## Core Philosophy

**Five Principles:**

1. **Standards-first** — Web components are a web standard; Lit adds minimal abstraction over Custom Elements, Shadow DOM, and HTML templates
2. **Small surface area** — Lit is ~5 KB; components should be similarly lean — no framework-scale abstractions in component code
3. **Properties down, events up** — Data flows down via properties, changes propagate up via CustomEvents — never reach up or across
4. **Encapsulation by default** — Shadow DOM provides style and DOM encapsulation; break it only with explicit intent (CSS custom properties, slots)
5. **Reactive minimalism** — Declare what's reactive, let Lit batch and schedule updates — don't manage render timing manually

## When to Use This Skill

- **Building a single web component** — From `@customElement` through Shadow DOM, styles, events, and testing
- **Designing a component library** — Architecture for a multi-component system with shared tokens and styles
- **Implementing reactive data patterns** — Context protocol, async tasks, signals integration
- **Migrating from Lit 2 to Lit 3** — Breaking changes, decorator migration, SSR hydration changes
- **Integrating Lit into React/Angular** — Wrapper generation, event mapping, property binding
- **Publishing components to npm** — Package.json config, build pipeline, what NOT to bundle
- **Setting up component testing** — Web Test Runner, browser-based testing, shadow DOM queries
- **Understanding Lit internals** — Lifecycle, update batching, Constructable Stylesheets, template parsing
- **Noizu toolkit work (tobor-kit)** — Where shared components go, family layout, configurator entries, registry/catalog, React wrappers, npm + CDN distribution
- **Laying out a tobor-kit Lit family** — `docs/CONVENTIONS.md` is mandatory reading before creating or changing a component
- **Deploying islands to the Noizu CDN** — publish-cdn.sh runbook, vendor bundles, import maps, CORS/purge gotchas
- **BDD/Cypress testing of lit islands** — Per-family `test/` stubs, mount-proof assertions, error-state absence checks, CI smoke wiring

> For landing pages showcasing a component library, see the **user-experience-engineer** skill — its `references/outputs/landing-pages.md` covers landing-page patterns.
> For SEO optimization of component documentation sites, see the **seo-guru** skill — its `kb/01-ai-seo-complete-guide.md` covers AI-era SEO.
> For packaging components as sellable digital products, see the **ai-templates** skill.
> For test-strategy depth beyond the Noizu BDD conventions (fixtures, flakiness, suites), see the **sdet-engineer** skill.

## Lit v3 at a Glance

### What's New in Lit 3

| Feature | Details |
|---------|---------|
| **Standard TC39 Decorators** | Stage 3 decorators with `accessor` keyword alongside experimental decorators |
| **ES2021 output** | Published as ES2021 (was ES2019) — Webpack 4 needs Babel plugins |
| **Signals integration** | `@lit-labs/signals` — TC39 Signals Proposal support via `SignalWatcher` mixin |
| **Full Lit 2 interop** | Lit 2 and 3 components coexist — templates, base classes, directives cross-compatible |
| **Minimal breaking changes** | `UpdatingElement` removed, decorator imports changed, SSR hydration module moved |

### Package Map

| Package | Purpose | Status |
|---------|---------|--------|
| `lit` | Core: LitElement, html, css, decorators | Stable |
| `@lit/context` | Context protocol (provide/consume across shadow boundaries) | Stable |
| `@lit/task` | Async task management with status rendering | Stable |
| `@lit/react` | React wrapper generation for Lit components | Stable |
| `@lit/localize` | Localization with runtime or transform modes | Stable |
| `@lit-labs/signals` | TC39 Signals integration | Labs |
| `@lit-labs/ssr` | Server-side rendering | Labs |
| `@lit-labs/ssr-client` | Client-side hydration | Labs |

## Component Anatomy

Every Lit component follows the same structure:

```typescript
import {LitElement, html, css} from 'lit';
import {customElement, property, state} from 'lit/decorators.js';

@customElement('my-component')
export class MyComponent extends LitElement {
  // 1. Styles — static, shared via Constructable Stylesheets
  static styles = css`
    :host { display: block; }
  `;

  // 2. Reactive properties — public API
  @property({type: String}) label = '';
  @property({type: Boolean, reflect: true}) disabled = false;

  // 3. Internal state — triggers re-render but not public
  @state() private _count = 0;

  // 4. Lifecycle — setup/teardown
  connectedCallback() {
    super.connectedCallback();
  }

  // 5. Render — declarative template
  render() {
    return html`
      <button ?disabled=${this.disabled} @click=${this._onClick}>
        ${this.label} (${this._count})
      </button>
    `;
  }

  // 6. Event handlers — private methods
  private _onClick() {
    this._count++;
    this.dispatchEvent(new CustomEvent('count-changed', {
      detail: {count: this._count},
      bubbles: true,
      composed: true,
    }));
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'my-component': MyComponent;
  }
}
```

## Design Workflow

### Phase 0: Noizu toolkit families (mandatory when the work is in tobor-kit)

Before scaffolding or editing a component under `Portfolio/Libs/tobor-kit/web/src/components/`:

1. **Read** `Portfolio/Libs/tobor-kit/docs/CONVENTIONS.md` in full. That file is the source of truth for family layout. The existing tree is a starting point; the spec wins on conflict.
2. Follow the checklist in CONVENTIONS.md §9 (configurator entry, `docs/configuration.md`, `docs/backend-requirements.md`, seven-language `examples/`, per-family `test/` Cypress stubs, registry + exports).
3. Do **not** invent a parallel catalog YAML in the kit repo. Host catalogs (e.g. `infra.noizu.com/data/lit-components.yaml`) derive from `configurator.ts` + `web/registry.yaml`.

This skill does not duplicate that tree. If CONVENTIONS.md and this skill disagree on kit layout, CONVENTIONS.md wins.

### Phase 1: Component Specification

| Activity | Output |
|----------|--------|
| Define component API (properties, events, slots, CSS custom properties) | API surface document |
| Choose composition strategy (inheritance, mixins, controllers, slots) | Architecture decision |
| Identify shared dependencies (contexts, controllers, style tokens) | Dependency map |

### Phase 2: Implementation

| Activity | Reference |
|----------|-----------|
| Scaffold component class | [component-scaffold-template.md](assets/component-scaffold-template.md) |
| Implement reactive properties | [lit-v3-reactive-properties.md](references/lit-v3-reactive-properties.md) |
| Build template with directives | [lit-v3-templates-directives.md](references/lit-v3-templates-directives.md) |
| Add styles with theming support | [lit-v3-styles.md](references/lit-v3-styles.md) |
| Wire lifecycle hooks | [lit-v3-lifecycle.md](references/lit-v3-lifecycle.md) |

### Phase 3: Integration

| Activity | Reference |
|----------|-----------|
| Add context providers/consumers | [lit-v3-context-tasks-signals.md](references/lit-v3-context-tasks-signals.md) |
| Implement composition patterns | [lit-v3-composition-patterns.md](references/lit-v3-composition-patterns.md) |
| Create React/Angular wrappers | [lit-v3-framework-integration.md](references/lit-v3-framework-integration.md) |

### Phase 4: Quality

| Activity | Reference |
|----------|-----------|
| Write browser-based tests | [lit-v3-testing-publishing.md](references/lit-v3-testing-publishing.md) |
| Configure production build | [lit-v3-testing-publishing.md](references/lit-v3-testing-publishing.md) |
| Publish to npm | [lit-v3-testing-publishing.md](references/lit-v3-testing-publishing.md) |

## Quick Reference: Expression Syntax

| Type | Syntax | Example |
|------|--------|---------|
| Child | `${expr}` | `html`\``<p>${this.name}</p>`\`` |
| Attribute | `attr=${expr}` | `html`\``<div class=${cls}></div>`\`` |
| Boolean | `?attr=${expr}` | `html`\``<div ?hidden=${!show}></div>`\`` |
| Property | `.prop=${expr}` | `html`\``<input .value=${val}>`\`` |
| Event | `@event=${handler}` | `html`\``<button @click=${this.go}>Go</button>`\`` |
| Element | `${directive()}` | `html`\``<div ${ref(myRef)}></div>`\`` |

## Quick Reference: Directives

| Directive | Category | Import |
|-----------|----------|--------|
| `classMap` | Styling | `lit/directives/class-map.js` |
| `styleMap` | Styling | `lit/directives/style-map.js` |
| `when` | Conditional | `lit/directives/when.js` |
| `choose` | Conditional | `lit/directives/choose.js` |
| `map` | List | `lit/directives/map.js` |
| `repeat` | List | `lit/directives/repeat.js` |
| `join` | List | `lit/directives/join.js` |
| `range` | List | `lit/directives/range.js` |
| `ifDefined` | Attribute | `lit/directives/if-defined.js` |
| `cache` | Performance | `lit/directives/cache.js` |
| `keyed` | Performance | `lit/directives/keyed.js` |
| `guard` | Performance | `lit/directives/guard.js` |
| `live` | Sync | `lit/directives/live.js` |
| `ref` | DOM | `lit/directives/ref.js` |
| `until` | Async | `lit/directives/until.js` |
| `asyncAppend` | Async | `lit/directives/async-append.js` |
| `asyncReplace` | Async | `lit/directives/async-replace.js` |
| `unsafeHTML` | Unsafe | `lit/directives/unsafe-html.js` |
| `unsafeSVG` | Unsafe | `lit/directives/unsafe-svg.js` |
| `templateContent` | HTML | `lit/directives/template-content.js` |

## Quick Reference: Lifecycle

```
Property change / requestUpdate()
  → shouldUpdate(changedProperties)
    → willUpdate(changedProperties)     ← runs in SSR
      → update(changedProperties)
        → render()                      ← runs in SSR
      → firstUpdated(changedProperties) ← first time only
      → updated(changedProperties)
        → updateComplete resolves
```

## Quick Reference: Decorator Summary

| Decorator | Purpose |
|-----------|---------|
| `@customElement('tag')` | Register custom element |
| `@property(opts?)` | Public reactive property with attribute sync |
| `@state()` | Internal reactive state (no attribute) |
| `@query(sel, cache?)` | querySelector on renderRoot |
| `@queryAll(sel)` | querySelectorAll on renderRoot |
| `@queryAsync(sel)` | Async query, resolves after render |
| `@queryAssignedElements(opts?)` | Elements assigned to a slot |
| `@queryAssignedNodes(opts?)` | Nodes assigned to a slot |
| `@eventOptions(opts)` | addEventListener options |

## Reference Guide

| Task | Read These |
|------|-----------|
| **Building any component** | `references/lit-v3-core-api.md`, `references/lit-v3-reactive-properties.md` |
| **Template logic and rendering** | `references/lit-v3-templates-directives.md` |
| **Component lifecycle** | `references/lit-v3-lifecycle.md` |
| **Styling and theming** | `references/lit-v3-styles.md` |
| **Shared state and async data** | `references/lit-v3-context-tasks-signals.md` |
| **Component architecture** | `references/lit-v3-composition-patterns.md` |
| **Testing and shipping** | `references/lit-v3-testing-publishing.md` |
| **Server rendering** | `references/lit-v3-ssr.md` |
| **Framework interop** | `references/lit-v3-framework-integration.md` |
| **Upgrading from Lit 2** | `references/lit-v3-migration.md` |
| **Full design system example** | `references/worked-example-design-system.md` |
| **Noizu toolkit: family layout, configurator, examples, e2e stubs** | **`Portfolio/Libs/tobor-kit/docs/CONVENTIONS.md` first**, then `references/noizu/noizu-tobor-kit.md` |
| **Noizu toolkit: placement, standalone pages, Elixir-backed components** | `references/noizu/noizu-tobor-kit.md` |
| **Noizu CDN deployment (publish-cdn.sh, vendor bundles, gotchas)** | `references/noizu/noizu-cdn-deploy.md` |
| **Noizu BDD/Cypress testing of islands** | `references/noizu/noizu-bdd-cypress.md` (stubs live in each family `test/` per CONVENTIONS.md) |

## Related Skills

- **user-experience-engineer** — Design landing pages and product pages for component library documentation
- **skill-engineer** — Meta-skill for creating and evaluating skills
- **ai-templates** — Package component libraries as sellable digital products
- **seo-guru** — Optimize component library documentation for search engines
- **sdet-engineer** — Test-suite strategy and depth beyond the Noizu island conventions (fixtures, flakiness, UI automation)

## Bundled Resources

### References

**Core API** (read first for any component work):
- [lit-v3-core-api.md](references/lit-v3-core-api.md) — LitElement, html, css, decorators, complete API surface
- [lit-v3-reactive-properties.md](references/lit-v3-reactive-properties.md) — @property, @state, converters, hasChanged, custom accessors
- [lit-v3-lifecycle.md](references/lit-v3-lifecycle.md) — Full lifecycle: construction through updateComplete, SSR considerations
- [lit-v3-templates-directives.md](references/lit-v3-templates-directives.md) — Expression types, all 20 built-in directives, static templates

**Styling and Architecture**:
- [lit-v3-styles.md](references/lit-v3-styles.md) — css tag, Shadow DOM selectors, CSS custom properties, shared styles, theming
- [lit-v3-composition-patterns.md](references/lit-v3-composition-patterns.md) — Slots, mixins, reactive controllers, mediator pattern, events

**Data and State**:
- [lit-v3-context-tasks-signals.md](references/lit-v3-context-tasks-signals.md) — @lit/context, @lit/task, @lit-labs/signals, SignalWatcher

**Integration and Deployment**:
- [lit-v3-testing-publishing.md](references/lit-v3-testing-publishing.md) — Web Test Runner, production Rollup config, npm publishing rules
- [lit-v3-ssr.md](references/lit-v3-ssr.md) — @lit-labs/ssr, hydration, framework integrations (Astro, Next.js, Eleventy)
- [lit-v3-framework-integration.md](references/lit-v3-framework-integration.md) — @lit/react createComponent, Angular setup, useController hook
- [lit-v3-migration.md](references/lit-v3-migration.md) — Lit 2 → 3 breaking changes, decorator migration, upgrade strategy

**Noizu Integration** (Portfolio-specific; read when working in Noizu repos):
- **`Portfolio/Libs/tobor-kit/docs/CONVENTIONS.md`** — **mandatory** family layout: configurator.ts, docs/, examples/{elixir,go,python,ts,js,rust,html}, test/{unit,e2e,steps,asserts}. Not bundled in this skill; always read from the kit repo.
- [noizu-tobor-kit.md](references/noizu/noizu-tobor-kit.md) — placement rules, standalone lit pages via import map, Elixir-backed components (defers layout to CONVENTIONS.md)
- [noizu-cdn-deploy.md](references/noizu/noizu-cdn-deploy.md) — publish-cdn.sh runbook, vendor lit bundles, CORS/Cloudflare-purge/local-port gotchas
- [noizu-bdd-cypress.md](references/noizu/noizu-bdd-cypress.md) — BDD-style Cypress conventions; per-family stubs are defined in CONVENTIONS.md

**Execution**:
- [agent-playbook.claude-code.md](references/agent-playbook.claude-code.md) — Agent role definition and execution workflows

**Worked Examples**:
- [worked-example-design-system.md](references/worked-example-design-system.md) — End-to-end: building a themed design system with Lit v3

**Deep-dive topics** (external KB articles are not bundled with this skill; each topic is summarized inline below and covered in depth by the local references above):
- **Core concepts** — Installing Lit (npm or CDN), project setup, and the class-fields gotcha: plain field initializers are not reactive — declare reactive properties with `@property`/`@state`. See `references/lit-v3-core-api.md`.
- **Reactive update cycle and templates** — How property changes schedule batched updates, and how `html` templates compose (nested templates, list rendering). See `references/lit-v3-reactive-properties.md` and `references/lit-v3-templates-directives.md`.
- **Advanced patterns** — Composing reactive controllers with directives, typed custom events, and bidirectional (two-way) event patterns. See `references/lit-v3-composition-patterns.md`.
- **Migration and what's new** — Lit release timeline through 3.x, notable post-3.0 patches, common anti-patterns, and ecosystem libraries. See `references/lit-v3-migration.md`.
- **SSR tooling and ecosystem** — Where SSR executes (`@lit-labs/ssr` contexts), bundler choices, Vite HMR, and the component-testing ecosystem. See `references/lit-v3-ssr.md` and `references/lit-v3-testing-publishing.md`.

### Assets

- [component-scaffold-template.md](assets/component-scaffold-template.md) — Copy-paste component scaffolds for common patterns
- [design-system-worksheet.md](assets/design-system-worksheet.md) — Planning worksheet for Lit-based design systems
