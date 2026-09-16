---
name: nrp-theme
description: >
  Executable run plan (noizu.run-plan/v1) that realizes a styleguide-engine theme from
  a design treatise: treatise intake as contract, seed extraction into
  theme-{slug}/style-guide.vars.yaml with base-theme inheritance, delta-only facet
  overrides each citing its treatise section, serve + iterate in the styleguide viewer
  to a clear validation punch list, the mode-verification matrix (WCAG contrast per
  configured mode, tool-quoted ratios), and a conformance-{slug}.md terminal artifact —
  with an optional user-confirmed apply-to-frontend step. Run it with the run-planner
  runner; do not execute milestones ad hoc.
---

# nrp-theme — Styleguide Theme from Treatise

A gated, resumable run plan for the repeated "realize this treatise as a theme" pattern:
seeds freelanced outside the cascade, facet overrides with no treatise citation, a dark
mode that is a naive inversion, contrast verified by eyeball, and no conformance record
when the next session asks "does the YAML still match the treatise?". This plan makes
the theme-designer pipeline repeatable and evidence-backed — starting from the cheapest
kill switch: a treatise with no color story or no accessibility section halts the run
before a single seed is written.

The normative contract is `plan.yaml` (schema `noizu.run-plan/v1`). The runner validates
it, collects inputs, executes steps in order, enforces milestone gates, and supports
crash-safe resume.

## When to use

- A treatise exists (`treatise-{slug}.md`) and needs realizing as
  `theme-{slug}/` — the skill's Path 1, gate by gate.
- An existing theme has drifted from its treatise (or grew ad-hoc edits) and needs a
  reconciling pass ending in a fresh conformance note — Path 2 as a run.
- Do NOT use for: authoring the treatise or the brand identity behind it
  (user-experience-engineer), one-off "the accent is too loud" tweaks (theme-designer
  directly — Path 2 without a run), or integrating a theme into a Next.js frontend
  beyond the optional apply step (react-engineer).

## What a successful run produces

- `{inputs.styleguide_path}/theme-{inputs.theme_slug}/style-guide.meta.yaml` — identity
  + `base-theme: "theme-style-guide"` inheritance
- `…/style-guide.vars.yaml` — the ~12 seeds the 4-pass cascade expands into 300+ tokens
- `…/style-guide.color-modes.yaml` — real light and dark maps (high-contrast when
  configured)
- `…/conformance-{inputs.theme_slug}.md` — per-section treatise-vs-YAML verdicts,
  waiver ledger, punch-list residue
- `{runs_dir}/` records: intake, seed-worksheet, overrides, serve-notes,
  iteration-log, mode-verification, apply-record
- optionally: the theme consumed by the app frontend at `{inputs.app_path}`

## Inputs

- `treatise_path` (required) — the design contract; must pre-exist
- `styleguide_path` (required) — the theme PARENT directory (what
  `npx @noizu/styleguide serve` points at)
- `theme_slug` (required) — becomes the `theme-{slug}` directory suffix
- `app_path` (required) — target app for the optional apply step
- `modes` (optional, default `light,dark`) — comma list from light, dark, high-contrast
- `apply_to_app` (optional, default `no`) — gates the final user-confirmed apply step

## The gates

- **m1 (treatise gate, halt):** the treatise is readable, its 10-section inventory
  recorded, and seed signals (color, type, shape) extractable. No color story or §9 →
  HALT; the contract cannot be seeded or verified from nothing.
- **m2 (seeds + inheritance):** meta.yaml declares `base-theme`, vars.yaml carries the
  nine always-touched seeds, and the seed worksheet cites a treatise source per seed —
  grep/awk-checked.
- **m3 (cited deltas):** every facet override logged with its treatise citation
  (`awk` rejects uncited lines); color-modes carries real light + dark maps.
- **m4 (render gate):** the viewer serves the theme carrying a recorded render marker —
  `curl | grep` against serve-notes, mechanical, not vibes — and the punch list is
  clear (zero ✗, survivors rationaled).
- **m5 (the matrix):** one result row per configured mode; no `FAIL` rows; contrast
  verdicts quoted verbatim from `check-contrast.mjs` output. The mode matrix from the
  theme-designer skill IS this gate.
- **m6 (conformance + apply decision):** conformance note complete; apply decision on
  record — applied (with `user-approved: yes`) or skipped with reason.

> For the manifest schema, see **run-planner**
> (`references/plan-manifest-spec.md`).
> For the pipeline this run promotes, see **theme-designer** (`SKILL.md`) —
> treatise intake, seed table, facet decision table, mode-verification matrix, and the
> conformance template all live there.

## How to run

Invoke via the run-planner runner. The runner collects the inputs above, then executes
s1→s7 in order, halting at m1 if the treatise lacks its load-bearing sections and
pausing for explicit user confirmation at s7 (the apply step — the only step that
touches a live app). Resume after a crash re-verifies `done_when` evidence; s7 is the
only non-idempotent step and is re-verified rather than re-executed.

## Failure & resume

All steps are idempotent except s7 (frontend integration — resume re-verifies instead).
m1 halts on an unseedable/unverifiable treatise (repairing "no color story" is a
treatise-author decision, not a retry). Everything else: default retry-then-escalate.
