# s5 — Implement the dashboard on the detected stack

Implement what m2/m3 approved. Read `{runs_dir}/intake.md` for the stack, the spec
(`project-management/dashboard-spec.md`) for what to build, and
`{runs_dir}/design-signoff.md` to confirm `user-approved: yes` exists — if it does not,
STOP: the m3 gate is a hard gate and this step must not run past it.

Branch by stack below. Whichever branch runs:

1. Record `{runs_dir}/impl-notes.md` with at least:
   ```
   route: /dashboard
   local_url: http://localhost:4000/dashboard
   render_marker: data-dashboard-root
   ```
   `render_marker` must be a stable string the rendered page contains — use a
   `data-dashboard-root` attribute (or equivalent) on the dashboard's root element.
   `local_url` = dev server base (intake recorded the port) + route.
2. Write `project-management/dashboard-impl.md` (the implementation index) with:
   ```
   route: /dashboard
   stack: hologram|react-next|lit-island

   ## Files
   <one path per line — page/route, every component, every data/query module, styles>

   ## Tests
   <one path per line — data-layer test files>
   ```
   The m4 gate and s7 both consume this file; keep it exact (absolute or repo-relative
   paths, one per line).

## Hologram (primary — house default stack)

- Route: add the dashboard route in the Phoenix router (Hologram pages mount like
  LiveView routes); page module + `.holo` template (or `~HOLO` sigil) per the app's
  existing page shape — copy the app's newest page as the structural template.
- **Doctype gotcha (fleet-wide, memory-verified):** the layout template MUST begin with
  `<!DOCTYPE html>` inside the template — a `~HOLO` block opening directly with
  `<html>` renders quirks mode, and quirks-mode tables refuse inherited color tokens
  (black-on-black on dark themes). If the app layout predates the fix, fix the layout,
  not just your page, and note it in impl-notes.
- **Styleguide token gotchas (react-adjacent but fleet-wide):** if the app consumes
  `design-system.generated.css` unlayered, its `* { margin:0; padding:0 }` reset
  defeats layered utilities, and `@noizu/styleguide` ≤0.1.20 emits %-based
  `--radius-*` tokens that blow up card corners. If symptoms appear (dead `mb-*`,
  blob cards), apply the known fix: layer statement + `layer(design-system)` import +
  unlayered Tailwind-default radius re-assertion — see memory
  `styleguide-radius-token-hijack` / `styleguide-unlayered-reset-defeats-tailwind`.
- Data: one server-side command (or context function) per inventory row's query,
  living in the app's existing context modules — the page composes them. Aggregate in
  SQL (Ecto queries with `select` aggregations), never in-memory over full tables.
- Charts: prefer the app's existing charting (if any). Otherwise SVG-from-markup or a
  dependency-light chart render — Hologram is isomorphic Elixir; do not introduce a JS
  charting runtime without escalating first.
- Components: one component per spec row/region (tile, chart card, filter bar, table),
  each with the four states from the spec (loading/empty/error/partial). Put
  `data-dashboard-root` on the page root.

## react-next (alternate)

- Route: App Router segment at the spec's route; RSC server component performs the
  queries (direct DB/context calls — no internal HTTP hop), client components only for
  interactive charts/filters.
- Filter state in the URL (searchParams) per the spec's Interactions section so views
  are shareable.
- Charts: Recharts or the app's existing chart lib; dataviz skill rules for color/mark
  choices; series colors from the tokens defined in the spec.
- Worktree note: Turbopack rejects symlinked node_modules — use
  `npx next build --webpack` when building from a worktree.
- Put `data-dashboard-root` on the page's root element.

## lit-island (alternate)

- One self-contained custom element (Lit 3) owning the whole dashboard surface;
  fetches in `connectedCallback`, renders shadow-DOM, no framework runtime.
- Island mount point added to the host page; island styling via design tokens
  (CSS custom properties pierce shadow DOM); `data-dashboard-root` on the host
  element the island renders.
- Cypress/BDD verification per lit-dev conventions if the app has a Cypress lane.

## All stacks

- Loading/empty/error states are implemented, not deferred — the spec's States section
  is the checklist and s7 audits against it.
- Accessibility as you go: semantic landmarks, one `h1`, `aria-label` per chart, tab
  order = DOM order = the annotated visual order.

## Done when

- `impl-notes.md` has `route:`, `local_url:`, `render_marker:` lines.
- `dashboard-impl.md` lists route + every file under Files and Tests.
- Dev server running, `curl -sf $local_url` returns the page containing the marker.
