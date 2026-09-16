# nrp-ci-pipeline — Introduction

An executable run plan that turns a slow, broken, or absent CI pipeline into an
audited, cached, parallelized, tiered pipeline with a verified deploy gate — and
leaves a measured report plus PR-ready working-tree changes behind.

## What a run produces

- **`{runs_dir}/pipeline-audit.md`** — baseline inventory: every workflow/job with
  measured durations, cache state per scope, symptom diagnosis with quoted evidence,
  post-fix timings.
- **`{runs_dir}/cache-evidence.md`** — quoted cache-hit/miss lines per scope, with the
  run or build each came from.
- **`{runs_dir}/deploy-gate-evidence.md`** — the build → bump-chart chain quoted from
  CI history, or the explicit static-verification note for a brand-new pipeline.
- **`{runs_dir}/pipeline-report.md`** — before/after, `budget_verdict:` line, changes
  for PR, regression guard, handoff.
- The actual repair: workflow/Dockerfile/test-tiering changes left **uncommitted** in
  the app repo for the user to review and PR into `develop`.

## What a run needs (inputs)

| Input | Required | Purpose |
|---|---|---|
| `repo_path` | yes | absolute path to the app repo checkout |
| `symptom` | yes | `slow` \| `broken` \| `absent` — picks the audit + fix path |
| `wall_clock_budget` | no (default `10m`) | target wall-clock for the PR lane |

## Preconditions

- `git` and `gh` (authenticated) required; `docker` optional (local-buildx validation
  path); `act` optional.
- Run from a **scratch/work directory** — artifacts land under the run dir, never
  inside the app repo.
- Workflows are expected under `{inputs.repo_path}/.github/workflows/` (absence is a
  valid finding when symptom is `absent`).

## The two hard rules

1. **Billing-class failures stop the plan** — org spending-cap/billing errors are
   reported, never "fixed" by editing files.
2. **The runner ships nothing** — no commits, no pushes to develop/main, no chart-tag
   hand-edits, no deploys. The one user-gated step (s4) triggers live CI runs or a
   heavy local build; first live release verification is **nrp-release-promote**.

## Related

- Manifest schema: **run-planner** (`references/plan-manifest-spec.md`)
- Doctrine depth: **devops-engineer**; suite-tiering depth: **sdet-engineer**
- Handoff: **nrp-release-promote** (release through the repaired lane)
