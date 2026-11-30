# Noizu Integration: tobor-kit Component Toolkit

Where shared Noizu Lit components live, how they are organized, and how standalone
pages consume them. Deploy mechanics are in [noizu-cdn-deploy.md](noizu-cdn-deploy.md);
testing is in [noizu-bdd-cypress.md](noizu-bdd-cypress.md).

## Family layout (mandatory)

**Read `Portfolio/Libs/tobor-kit/docs/CONVENTIONS.md` before creating or changing
a kit component.** That file is the source of truth for the per-family tree
(configurator entry, `docs/configuration.md`, `docs/backend-requirements.md`,
`examples/{elixir,go,python,ts,js,rust,html}/`, `test/{unit,e2e,steps,asserts}`).
The existing tree is a starting point; CONVENTIONS.md wins on conflict.

This skill file covers placement, CDN islands, and host pages. It does **not**
restate the family tree.

## The Toolkit Repo

**`Portfolio/Libs/tobor-kit/`** (monorepo submodule; GitHub `the-robot-lives/tobor-kit`).
This is THE home for common/shared Lit components. npm package: `@noizu/tobor-kit`.

### Layout

| Path | Contents |
|------|----------|
| `docs/CONVENTIONS.md` | **Family layout spec — read first** |
| `web/` | The npm package — Lit 3 source, `lit` as peerDependency (never bundled) |
| `web/src/components/<slug>/` | One folder per family: impl + README + configurator.ts + docs/ + examples/ + test/ |
| `web/src/configurator-schema.ts` | Shared `ConfiguratorSchema` type |
| `web/src/components/mode-toggle/theme.ts` | Theming contract — shared `--tobor-kit-*` tokens |
| `web/registry.yaml` | Tag directory (string attrs, slots, classes, `data-cy`, events). Name freeze. |
| `elixir/`, `go/`, `swift/`, `backend/` | Production language surfaces — not copied into family `examples/` |
| `compiler/` | NPL prompt compiler |
| `schema/`, `openapi/` | Shared schemas |
| `scripts/publish-cdn.sh` | CDN publishing (see [noizu-cdn-deploy.md](noizu-cdn-deploy.md)) |
| `web/docs/publish.md` | Verdaccio npm publish runbook |

Host catalog YAML (`infra.noizu.com/data/lit-components.yaml`) is **derived** from
each family's `configurator.ts` + `web/registry.yaml`. Do not recreate it inside
tobor-kit.

### Placement rule — where do new components go?

| Component type | Home |
|----------------|------|
| Reusable across portfolio sites (islands, shared UI, design-system pieces) | **tobor-kit** `web/src/components/<slug>/` laid out per CONVENTIONS.md + `web/registry.yaml` entry |
| App-specific components (used by exactly one app, not portfolio-facing) | The app's own repo |
| Infra/hosting concerns (import map, CDN wiring, catalog pages) | The hosting app repo (e.g. `infra.noizu.com`) |

When adding to tobor-kit: follow CONVENTIONS.md §9 (configurator, docs, seven-language examples, Cypress stubs), the per-component exports-map (`import '@noizu/tobor-kit/waitlist'`), React wrappers under `./react.js`, and `web/registry.yaml`. Update the host catalog in the host repo when the kit ships.

### Build gates

```bash
cd web && npm run build   # tsc types + vite build + build:vendor + assert-no-lit gate
npm run test:browser      # web-test-runner
```

`scripts/assert-no-lit.mjs` **fails the build if `lit` appears inside `dist/`** (only
`dist/vendor/` is exempt). `lit` must stay external — hosts provide it via import map
(CDN) or their own bundler (npm consumers).

## Distribution Paths

Two supported paths — pick per consumer:

1. **CDN islands** — `https://cdn.derobot.is/tobor-kit/{vX.Y.Z,latest}/...` for
   framework-less embedding in any host page. See [noizu-cdn-deploy.md](noizu-cdn-deploy.md).
2. **Private npm** — Verdaccio at `npm.noizu.com`. Runbook: `web/docs/publish.md`.
   Token: `dc get secrets npm.verdaccio_token --reveal --raw` → `NPM_TOKEN`.
   **Never publish to registry.npmjs.org.** Consumers: `import '@noizu/tobor-kit/<component>'`.

Release note: tobor-kit has **no CI promote bot** — develop→main merges are manual/deferred.
A CDN publish is the de-facto web release; don't wait for a main-branch bump to consider
a component shipped.

## Standalone Lit Pages Pattern (import map islands)

Reference implementation: **`Portfolio/WebApps/Internal/infra.noizu.com/`** (Next.js host;
`/lit-dev` gallery pages). Copy this pattern for new standalone lit pages:

### 1. Host emits an import map BEFORE any module loads

Root layout (`app/layout.tsx`) renders the import map, mapping bare `lit` specifiers to
vendor bundles:

```tsx
const LIT_IMPORT_MAP = {
  imports: {
    lit: `${CDN_BASE}/vendor/lit.js`,
    'lit/decorators.js': `${CDN_BASE}/vendor/lit-decorators.js`,
  },
};
// <script type="importmap" dangerouslySetInnerHTML={{__html: JSON.stringify(LIT_IMPORT_MAP)}} />
```

CDN base lives in `lib/lit-components.ts`: `LIT_CDN_BASE = "https://cdn.derobot.is/tobor-kit/latest"`.
Per-component module URL = `LIT_CDN_BASE` + `importPath` from the family's `configurator.ts` (host catalogs copy this into `data/lit-components.yaml`).
**The import map must render before any island module executes** — bare `lit` specifiers
otherwise throw `Failed to resolve module specifier "lit"` (this error is often masked by
a simultaneous CORS error; see the deploy gotchas file).

### 2. Catalog-driven pages

- `app/lit-dev/page.tsx` — catalog grid: `LitCatalog`, `SearchBar`, `GroupFilter`
- `app/lit-dev/[slug]/page.tsx` — detail: sidebar, docs tables (attributes/events/methods/slots
  from the yaml catalog), `SOURCE` → GitHub tree links, `ComponentDemo`, `LitThemeEditor`
  (live-applies `--tobor-kit-*` vars, persisted per-tag in localStorage)

### 3. Load-completion signal

`ComponentDemo` un-hides the demo frame **only after `customElements.whenDefined(tag)`**
resolves. Frame visibility therefore *proves* the CDN module loaded and registered — this
is the assertion Cypress uses (see [noizu-bdd-cypress.md](noizu-bdd-cypress.md)). Reproduce
this pattern in any new host: never assume a lit island mounted just because the page
rendered.

### Elixir-backed components

Standalone pages are typically static hosts, but several toolkit components
(guide-panel, voice-session, task-menu, tool-list, login-flow) are catalog-marked
`backend: elixir` — they consume the Guide API served by tobor-kit's `elixir/` surface.
When building an Elixir-backed standalone page (Hologram/Phoenix host):

- Serve the host page from Elixir; keep lit modules on the CDN (vendor bundles + import
  map injected into the page head) — do not bundle lit into the Elixir-served assets.
- Point component API calls at the Guide API (`elixir/` surface in tobor-kit, schemas in
  `schema/` + `openapi/`).
- For isomorphic Elixir UI instead, see the **hologram-engineer** skill — Lit islands are
  the right choice when you want framework-less components inside a server-rendered page.

## Cross-References

> For general Lit 3 API/style questions, stay in this skill's `lit-v3-*` references.
> For deploy/publish gotchas (CORS, purges, vendor bundles): [noizu-cdn-deploy.md](noizu-cdn-deploy.md).
> For BDD/Cypress conventions on lit islands: [noizu-bdd-cypress.md](noizu-bdd-cypress.md).
> For test-suite design beyond these conventions (fixtures, flakiness, strategy): the **sdet-engineer** skill.
