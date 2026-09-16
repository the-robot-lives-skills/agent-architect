---
name: nrp-app-dashboard
description: >
  Executable run plan (noizu.run-plan/v1) that designs AND implements an application
  dashboard for an existing app repo: metrics inventory with confirmed data sources,
  spec + wireframes, a user-approved design sign-off gate, stack-aware implementation
  (Hologram primary; React/Next or Lit island alternate), loading/empty/error states,
  build/test/a11y verification, and a feature PR toward develop with live verification.
  Run it with the run-planner runner; do not execute milestones ad hoc.
---

# nrp-app-dashboard — Application Dashboard, Design & Implementation

A gated, resumable run plan for the repeated "we need a dashboard for this app" pattern:
a spec nobody wrote down, charts chosen ad hoc, at least one metric with no real data
source behind it, and states (loading/empty/error) discovered missing in production.
This plan makes the artifact set repeatable and evidence-backed — starting from the
cheapest possible kill switch: a metric with no confirmed data source blocks the plan
before a single wireframe is drawn.

The normative contract is `plan.yaml` (schema `noizu.run-plan/v1`). The runner validates
it, collects inputs, executes steps in order, enforces milestone gates, and supports
crash-safe resume.

## When to use

- An app (Elixir/Hologram, Next.js/React, or a Lit island surface) needs a metrics/KPI
  dashboard — charts, tables, filters — and the work should pass through design
  sign-off before any implementation.
- A stakeholder asked for "the numbers on one page" and nobody has confirmed where each
  number actually comes from — m1 exists for exactly that.
- Do NOT use for: analytics/telemetry pipelines (data work upstream of the dashboard),
  landing-page metrics sections (nrp-landing-page), or one-off chart sketches (the
  dataviz skill, no run plan).

## What a successful run produces

- `{inputs.repo_path}/project-management/dashboard-spec.md` — metrics x visualization x
  data source x refresh, KPI tile definitions, layout rows, states matrix
- `{inputs.repo_path}/project-management/screens/dashboard-*` — wireframes/mockups
- `{inputs.repo_path}/project-management/dashboard-impl.md` — implementation index
  (route, component/data-module/test paths) — the design-to-code handoff record
- the implemented dashboard route in the app repo, with tests
- `{runs_dir}/` records: intake, data-sources, design-signoff, impl-notes,
  build-verify, release, live-verify

## Inputs

- `repo_path` (required) — the app repo; work lands on a feature branch off develop
- `purpose` (required) — dashboard purpose and primary users
- `metrics_source` (required) — metric list inline or a doc path; no metrics, no run
- `stack` (optional, default `auto`) — hologram | react-next | lit-island, else
  detected from the repo in s1
- `has_styleguide` (optional, default `yes`) — governs whether existing theme tokens
  are consumed or new ones defined
- `production_url` (required) — for post-deploy live verification

## The gates

- **m1 (data-source gate, halt):** every metric in `{runs_dir}/data-sources.md` reads
  `confirmed: yes`. A metric whose source can't be queried HALTS the run with the
  missing metrics named — implementation without data is theater.
- **m3 (design sign-off, the hard gate):** `{runs_dir}/design-signoff.md` carries a
  Ship verdict (graphic-designer's Blocking/Advisory model) AND a `user-approved: yes`
  line recorded by an explicit user confirmation step. No code is written before the
  user has approved the visual direction.
- **m4/m6 (render gates):** the route must render locally, then live, carrying a
  recorded render marker — `curl | grep` against URLs recorded in
  `{runs_dir}/impl-notes.md`, so the check is mechanical, not vibes.

## House-stack notes

Hologram is the default app stack per house convention; the implementation guide
implements it first, with react-next and lit-island as alternates selected by the s1
stack detection. Known fleet UI gotchas (Hologram missing-doctype quirks mode,
styleguide `--radius-*` token hijack, unlayered reset defeating Tailwind) are baked
into `references/steps/s5-implement.md`.

> For the manifest schema, see **run-planner**
> (`references/plan-manifest-spec.md`).
> For UX layout depth, see **user-experience-engineer**
> (`app/dashboards.md`).
> For the sign-off rubric, see **graphic-designer**
> (`references/design-signoff-checklist.md`).

## How to run

Invoke via the run-planner runner. The runner collects the inputs above, then executes
s1→s9 in order, halting at m1 if any metric's data source is unconfirmed and pausing
for explicit user approval at s5 (design direction) and s8 (opening the PR). Resume
after a crash re-verifies `done_when` evidence; s8 (creates a PR) is the only
non-idempotent step and is re-verified rather than re-executed.

## Failure & resume

All steps are idempotent except s8 (PR creation — resume re-verifies instead). m1's
gate is deliberately `halt`: unconfirmable metrics mean the dashboard as requested
cannot honestly be built; escalate to the user to drop, redefine, or re-source the
named metrics. Everything else uses the default retry-then-escalate policy.
