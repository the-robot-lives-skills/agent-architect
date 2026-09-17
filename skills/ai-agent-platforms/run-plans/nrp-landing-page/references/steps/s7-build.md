# s7 — Build the landing page

Implement the page from the copy deck ({inputs.landing_dir}/copy.md) and the selected
art into {inputs.landing_dir}/index.html, matching the repo's actual stack (single
static file for stub landings; the repo's Hologram/Next app page where one exists).
Reference art by the exact filenames the .media.prompt outputs declare. Keep the page
dependency-light and mobile-width safe.

## Interactive elements: build from the declared UI kit

`{inputs.ui_kit}` (default `tobor-kit`, `@noizu/tobor-kit` on npm) supplies the
landing's interactive elements — buttons, form inputs, cards, status indicators, and
multi-step progress. Use it instead of hand-rolled markup for anything it covers.
Static explanatory content (prose, tables, inline SVG figures) stays plain HTML.

*Fallback (`ui_kit: none` or the kit unavailable):* hand-author semantic HTML for the
interactive elements plus the landing's scoped CSS, and note the degradation in the
run log. Do not silently skip the kit without logging it — the m4 gate checks for
either the kit's tag prefix (`noizu-sg-`) in the built output or a logged fallback.

### Confirmed components (styleguide family, package `@noizu/tobor-kit`)

Only the tags below are confirmed to exist. Do not invent tags, classes, or
`data-cy` hooks not listed in `web/registry.yaml` — that is the source of truth, not
this guide.

| Tag | Use for | Key attrs | Slots | `data-cy` |
|---|---|---|---|---|
| `noizu-sg-btn` | CTA / primary and secondary buttons | `variant` (primary/secondary/ghost/danger), `size` (sm/md/lg), `disabled`, `type` | default = label | `sg.btn` |
| `noizu-sg-input` | Form fields (waitlist/contact/email capture) | `name`, `type` | — | (see `docs/configuration.md`) |
| `noizu-sg-card` | Feature/pricing/proof cards | `href` (nonempty → renders as `<a>`) | `header`, default, `footer` | `sg.card` |
| `noizu-sg-card-grid` | Card layout container | `columns` (default 3) | default = cards | `sg.grid` |
| `noizu-sg-status` | Status/availability indicators | `status`, `label`, `description` | — | — |
| `noizu-sg-steps` | Multi-step progress (onboarding, pricing tiers) | `current`, `.steps` (property) | — | — |

**Not present in the kit today** — build these by hand (plain semantic HTML +
the landing's own CSS) even when `ui_kit` is `tobor-kit`: modal/dialog, nav,
footer, generic multi-field `<form>` wrapper. If a later toolkit release adds
them, this guide and `web/registry.yaml` update together.

### Theming

Kit atoms theme via CSS custom properties (`--tobor-kit-*`) set on an ancestor —
typically `:root` or a landing wrapper. Confirmed tokens: `--tobor-kit-fg`,
`--tobor-kit-muted`, `--tobor-kit-accent`, `--tobor-kit-accent-fg`,
`--tobor-kit-surface`, `--tobor-kit-border`, `--tobor-kit-danger`,
`--tobor-kit-warn`, `--tobor-kit-radius`, `--tobor-kit-gap`, `--tobor-kit-shadow`,
`--tobor-kit-font-family`. Map the landing's palette onto these instead of
overriding Shadow DOM internals.

### Consumption pattern — match the repo's actual stack

- **React (Next.js) app:** import the `@lit/react` wrapper from
  `@noizu/tobor-kit/react` (e.g. `SgBtn`, `SgCard`, `SgCardGrid`, `SgStatus`,
  `SgInput`, `SgSteps`) rather than the raw custom element tag. Custom elements
  register client-side only — a component that mounts kit elements must be a
  client component (`'use client'`); SSR-rendered pages import them inside that
  client boundary, not in a server component.
- **Hologram app:** use the native Hologram mirrors under `hologram/` in the kit
  repo (`ToborKit.Hologram.*`) rather than embedding the Lit custom element
  directly — the mirror is the source of truth for Hologram consumption; check
  `hologram/docs/PORTING.md` for the tag → module index.
- **Static / single-file landing:** mount as a CDN island — `<script type="module"
  src="https://cdn.derobot.is/tobor-kit/latest/components/styleguide/noizu-sg-btn.js">`
  plus the raw custom element tag in markup (see the styleguide family's
  `examples/html/embed.html` for the working pattern).

### Testing hook

If the landing ships its own Cypress coverage, use the kit's `data-cy` convention
(`sg.btn`, `sg.card`, `sg.grid`, …) rather than inventing new selectors — see
`test/steps.ts` / `test/asserts.ts` in the styleguide family for the pattern.

## Live figures (d3 / projected 3D)

When `{inputs.figures}` is `live` (the default), build the explanatory figures
planned at s5 §3a as real client components rather than raster images — each one
driven by the product's actual mechanism (force-directed graph, rank-fusion
animation, projected-3D point cloud with a hand-rolled rotation/perspective
projection; three.js is not required). `{inputs.figures}: static` falls back to
inline SVG built once and never touched again.

**Build rules (mirror s5 §3a in code):**

- Hairline strokes (1–1.5px) for structure; weight-encoded strokes only where the
  copy says weight.
- Small nodes; mono labels with a background-colour `paint-order: stroke` halo;
  `shape-rendering: geometricPrecision` on every SVG/canvas path.
- Fixed semantic channel colours, defined once and reused across every figure.
- No glow, shadow, or gradient.
- Each figure is a `"use client"` component loaded via `next/dynamic(..., { ssr:
  false })` (or the framework's equivalent client boundary), with a same-size
  placeholder while it loads so nothing shifts layout.
- `role="img"` + `aria-label` describing what the figure shows, for anyone not
  seeing the animation.
- Respect `prefers-reduced-motion: reduce` — render the settled final state with no
  transitions, not a paused mid-animation frame.
- Any loop pauses on a settled state; it never runs forever with no rest point.

Generated raster stays reserved for the OG card (see s5 §3) and any purely
photographic/mood art — never for a figure that claims to show the mechanism.

## Lesson from the therobot.is / therobotremembers landing run (2026-09-18)

That run's target app (`therobotremembers` → therobot.is) is a Next.js app with no
existing Lit usage. The pattern used there: plain React consumption of tobor-kit
custom elements inside client components (no `@lit/react` wrapper had been adopted
yet at run time) — future runs on React apps should prefer the `@lit/react` wrappers
above when available, and fall back to raw custom elements + a small client-only
mount wrapper otherwise. Either way, the client-boundary requirement applies: a
server component that renders a bare `<noizu-sg-btn>` tag will not hydrate it.
