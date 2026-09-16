# s6 — Build, test, and accessibility verification

Verify the implementation honestly and record everything in
`{runs_dir}/build-verify.md` — the m5 gate requires that file, and the judge-checked
criteria quote from it, so paste the actual result lines, not summaries.

## 1. Build (per stack, from intake)

| Stack | Command |
|---|---|
| hologram | `mix compile --warnings-as-errors` (worktree: compile from the main checkout with symlinked `deps`/`_build` per house convention) |
| react-next | `npx next build` (`--webpack` in worktrees — Turbopack rejects symlinked node_modules) |
| lit-island | the app's island build (`npm run build` or the host app's bundler) |

Record command + tail of output + exit status. A failing build is a finding, not a
narrative — fix, re-run, record the passing run.

## 2. Data-layer tests

The spec's confirmed data sources are query logic — they get tests. Write/extend tests
in the app's native suite (ExUnit for hologram; the app's JS test runner for
react-next/lit-island) covering: each dashboard query's aggregation correctness (seed
fixtures with known totals, assert the aggregate), and the boundary cases the states
section implies (empty result set → empty state path; erroring source → error path).

Record in `dashboard-impl.md`'s `## Tests` section, run the suite, and paste the
passing summary line into build-verify.md. Pre-existing unrelated failures in the app's
suite are noted and excluded — name them explicitly so the record is honest.

## 3. Accessibility inspection (judge-checked — inspect, quote, record)

Walk the running dashboard and verify, recording what you saw per item:

1. **Keyboard** — tab from the page top: every tile, chart, and filter is reachable in
   the DOM order that matches the wireframe's annotated tab order; focus is visible at
   each stop.
2. **Text alternatives** — every chart exposes a text alternative or `aria-label`
   naming what it shows (e.g. "Tickets created per day, last 14 days"); tables are
   actual `<table>`/th semantics or equivalent.
3. **Contrast** — for tile values, axis labels, and status colors, compute the ratio
   against the theme's tokens (pick the theme's worst-case mode — dark if the app ships
   both) and confirm ≥ 4.5:1 body text, ≥ 3:1 UI components/large text. Quote the
   token values used.
4. **States render** — force each state once (empty fixture, killed source or error
   stub, slow query for loading): the implemented treatment matches the spec.

A violation found is fixed in this step (small fixes) or recorded as a finding and
escalated (structural fixes belong in a follow-up, named, not hidden).

## Done when

- `{runs_dir}/build-verify.md` exists with build output, test summary line, and the
  a11y inspection record (all four items).
- The data-layer tests' passing summary line is quoted in that file.
