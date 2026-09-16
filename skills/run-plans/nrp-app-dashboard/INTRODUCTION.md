# INTRODUCTION — nrp-app-dashboard

Canonical I/O contract for this run plan.

## Inputs a run needs

| Input | Required | What it is |
|---|---|---|
| `repo_path` | yes | The app repo the dashboard lands in; work happens on a feature branch off `develop` |
| `purpose` | yes | Dashboard purpose + primary users, one or two sentences |
| `metrics_source` | yes | The metrics to show — inline comma list or a path to a doc enumerating them |
| `stack` | no | `hologram` \| `react-next` \| `lit-island`; default `auto` = detected from the repo in s1 |
| `has_styleguide` | no | `yes` (default) = consume existing theme tokens; `no` = spec defines new tokens |
| `production_url` | yes | Production URL (with scheme) for post-deploy live verification |

## Artifacts a run outputs

| Artifact | Path (relative to working directory) | Gate |
|---|---|---|
| dashboard spec | `{inputs.repo_path}/project-management/dashboard-spec.md` | m2 |
| wireframes/mockups | `{inputs.repo_path}/project-management/screens/dashboard-*` | m2 |
| implementation index | `{inputs.repo_path}/project-management/dashboard-impl.md` | m4 |
| the dashboard itself | route + components + tests in the app repo | m4–m5 |
| run records | `{runs_dir}/` — intake, data-sources, design-signoff, impl-notes, build-verify, release, live-verify | throughout |

## Milestones

1. **m1 Intake & Data-Source Confirmation** — stack detected, metrics normalized, every
   metric confirmed against a queryable source; **HALT** naming missing metrics otherwise
2. **m2 UX Design** — spec (all five sections, no TBD cells) + wireframes at production
   density
3. **m3 Design Sign-Off (hard gate)** — Ship verdict, zero open Blocking findings, and
   explicit `user-approved: yes` before any implementation
4. **m4 Implementation** — stack-specific (Hologram primary), states implemented, route
   renders locally with the recorded render marker
5. **m5 Verification** — build green, data-layer tests pass, a11y basics inspected
   (tab order, text alternatives, 4.5:1/3:1 contrast)
6. **m6 Release & Live Verify** — feature PR toward develop (user-confirmed), then
   production route 200 + render marker after deploy

## The sign-off gate

m3 models graphic-designer's sign-off: tiered Blocking/Advisory findings, a Ship/No-ship
verdict recorded in `{runs_dir}/design-signoff.md`, and — the non-negotiable part — a
separate step (`confirmation: user`) that records `user-approved: yes`. Wireframes that
the user hasn't approved never reach code.

## Failure & resume

All steps idempotent except s8 (opens a PR — resume re-verifies its `done_when`
instead of re-executing). m1 halts on unconfirmable metrics (repairing "no data source"
is a product decision, not a retry). Everything else: default retry-then-escalate.

## Related plans

- **nrp-release-promote** (handoff) — owns the develop→main release flow after this
  plan's feature PR merges; this plan does not duplicate it.
