# nrp-test-hardening — Introduction

An executable run plan that gives an app with CI but thin or no end-to-end coverage a
real test lane: gap analysis over its critical user paths, cypress smoke and
critical-path suites that pass locally, tiered CI wiring that does not slow the
pipeline, and a PR into develop carrying it all.

## What a run produces

- **`test-hardening/<repo-name>/test-gap-inventory.md`** — existing suites and CI jobs
  inventoried; critical user paths in a gap table with current coverage and planned
  tier per row.
- **`test-hardening/<repo-name>/tier-design.md`** — adopted tiers, runtime budgets,
  trigger policy, spec-group mapping.
- **`{runs_dir}/smoke-run-transcript.md`** and **`critical-run-transcript.md`** —
  local run evidence (command, summary line, wall-clock time).
- **In the repo**: cypress scaffolding, smoke + critical-path specs, tiered edits to
  the CI workflow — on a feature branch.
- **`test-hardening/<repo-name>/test-hardening-record.md`** — the final record, used as
  the PR body.

## What a run needs (inputs)

| Input | Required | Purpose |
|---|---|---|
| `repo_path` | yes | absolute path to the app repo checkout (submodule) |
| `repo_name` | yes | short slug — artifact paths |
| `frontend_dir` | yes | directory holding the frontend's `package.json` (e2e root) |
| `app_url` | no (default `http://localhost:4000`) | base URL the suites target |
| `framework` | no (default `cypress`) | verify lines assume cypress spec globs |
| `tier_scope` | no (default smoke + critical-path) | which tiers this run adopts |
| `ci_workflow` | no (default `.github/workflows/ci.yml`) | workflow file to tier |
| `work_branch` | no (default `feature/test-hardening`) | branch for the hardening work |

## Preconditions

- `git`, `gh` (authenticated), `node` ≥ 18, `npm` on PATH — preflight blocks otherwise.
- Run from a **scratch/work directory**, not from inside the app repo.
- The dev server for `app_url` must be startable locally by s5 — the suites must be
  green locally before CI is touched.
- The repo sits on `develop` (or a branch off it) — never `main`.

## The one hard consent rule

Everything runs unattended **except opening the PR** (s10): the runner waits for
explicit user authorization before committing/pushing the branch and opening the PR
into develop. This is standing policy, not a courtesy.

## Related

- Tier budgets and fast-CI rationale: `references/steps/s3-tier-design.md`
- Manifest schema: **run-planner** (`references/plan-manifest-spec.md`)
- Natural next step after merge: **nrp-release-promote** (handoff)
