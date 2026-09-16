# INTRODUCTION — nrp-theme

Canonical I/O contract for this run plan.

## Inputs a run needs

| Input | Required | What it is |
|---|---|---|
| `treatise_path` | yes | The theme treatise (`treatise-{slug}.md`) — the design contract; must pre-exist |
| `styleguide_path` | yes | The styleguide theme PARENT directory (what `npx @noizu/styleguide serve` points at) |
| `theme_slug` | yes | Kebab-case slug; the run builds `theme-{slug}/` under `styleguide_path` |
| `app_path` | yes | Target app repo — used by the optional apply step and its skip record |
| `modes` | no | Comma list from `light`, `dark`, `high-contrast`; default `light,dark` |
| `apply_to_app` | no | `no` (default) = run completes with the verified theme + conformance note; `yes` = final apply step integrates into the app frontend (user-confirmed) |

## Artifacts a run outputs

| Artifact | Path (relative to working directory) | Gate |
|---|---|---|
| theme identity facet | `{inputs.styleguide_path}/theme-{inputs.theme_slug}/style-guide.meta.yaml` | m2 |
| seed file | `…/theme-{inputs.theme_slug}/style-guide.vars.yaml` | m2 |
| color-modes facet | `…/theme-{inputs.theme_slug}/style-guide.color-modes.yaml` | m3 |
| conformance note | `…/theme-{inputs.theme_slug}/conformance-{inputs.theme_slug}.md` | m6 |
| run records | `{runs_dir}/` — intake, seed-worksheet, overrides, serve-notes, iteration-log, mode-verification, apply-record | throughout |
| app integration (optional) | theme consumed under `{inputs.app_path}` | m6 |

## Milestones

1. **m1 Intake (halt)** — treatise read, 10-section inventory recorded, seed signals
   extractable; a treatise with no color story or no §9 HALTS the run
2. **m2 Seed Extraction** — meta.yaml with `base-theme` inheritance + vars.yaml with
   the nine always-touched seeds, each cited to its treatise source
3. **m3 Facet Overrides** — deltas only, every override citing its section; real light
   + dark maps
4. **m4 Serve + Iterate** — viewer renders the theme (curl+marker gate), punch list
   clear, tuning rounds logged
5. **m5 Mode Verification** — the matrix, one row class per check per configured mode;
   no FAIL; ratios quoted from `check-contrast.mjs` output
6. **m6 Conformance & Apply** — conformance-{slug}.md complete; apply decision
   recorded (applied with user approval, or skipped with reason)

## The apply gate

s7 is the only step that touches the app frontend and the only one carrying
`confirmation: user`. A `no` (or a user decline at the gate) records
`apply: skipped` — the verified theme directory and conformance note are the
deliverable either way. Never integrates an unverified theme: s7 only runs because m5
passed.

## Failure & resume

All steps idempotent except s7 (resume re-verifies its `done_when` instead of
re-executing). m1 is `then: halt` by design — an unseedable treatise is a
treatise-author decision. Everything else: default retry-then-escalate.

## Related plans

- **nrp-app-dashboard** (related) — themes feed dashboards; a dashboard run needing
  its app's theme tuned or created hands the theme work here, and contrast complaints
  surfaced by a dashboard run come back here as a tune-in-place intake.
