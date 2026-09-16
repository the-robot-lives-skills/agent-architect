---
name: nrp-coverage-campaign
description: Executable run plan raising an Elixir project's test coverage to a numeric goal via waves of partitioned test runs — campaign worktree off the target branch, partition test DBs cloned from a Liquibase-complete template (never ecto-created), baseline measure, per-wave test clusters measured at wave-merge points through the canonical coverage script, aggregate gate at the goal, and a user-gated land PR with a full campaign report. Use when asked to "raise coverage to 75%", "run a coverage campaign", or "close the coverage gap".
---

# nrp-coverage-campaign

Drives a test-coverage campaign from baseline to a numeric goal, wave by wave, with
every measurement parked as evidence. The manifest (`plan.yaml`, `noizu.run-plan/v1`)
is normative — this file orients; the runner executes from the manifest.

## The campaign shape (30 seconds)

1. **Environment (m1)** — a campaign worktree off `{inputs.target_branch}` (never the
   shared checkout), `deps` symlinked to the main checkout by absolute path, and
   partition test DBs **cloned from a Liquibase-complete template**. Fresh Ecto-created
   DBs are forbidden: Ecto migrations ALTER Liquibase-owned tables no Ecto migration
   creates, so an ecto-created partition DB fails `mix test` by construction.
2. **Baseline (m2)** — one full-suite coverage run through the project's canonical
   coverage script (`scripts/coverage.sh`, which hard-guards `MIX_ENV=test`). This
   number is the anchor every later delta compares against.
3. **Waves (m3)** — each wave clones partition DBs (`_wNpK`), splits the highest-miss
   modules from the latest report into clusters, writes tests cluster by cluster under
   `MIX_TEST_PARTITION=_wNpK`, commits, then **measures at the wave-merge point** — one
   full-suite run, report parked per wave.
4. **Aggregate gate (m4)** — final full-tree measure; mechanical gate: final % ≥ goal,
   final ≥ baseline, every wave report present.
5. **Report + land (m5)** — campaign report (baseline, wave table, test additions, bug
   fixes, PR pointer) and a PR into the target branch. Landing is user-gated.

## Milestones

| # | Gate | Evidence |
|---|------|----------|
| m1 | Environment ready | worktree on target branch, deps symlink resolves, template DB exists with zero connections, compile smoke green |
| m2 | Baseline recorded | `baseline/excoveralls.json` parked; baseline % extracted by the bundled checker |
| m3 | Waves complete | one report per wave under `waves/wave-N/`, one table row per wave |
| m4 | Goal gate | final ≥ goal and final ≥ baseline, recomputed from parked JSONs |
| m5 | Report + land (USER GATE) | campaign report with 5+ sections; PR URL recorded; merge only on explicit user consent |

## Standing rules this plan encodes

- **Never ecto-create a partition test DB.** Clone with
  `CREATE DATABASE <prefix>_wNpK TEMPLATE <template>`; the template must have zero
  active connections, and a connected DB is never used as TEMPLATE.
- **Measure only through the project's canonical coverage script under `MIX_ENV=test`.**
  Dev-env invocations poison line data (CodeReloader purge records nothing → exact
  zeros that look real). If `scripts/coverage.sh` is absent, stop — do not improvise a
  `mix coveralls` invocation.
- **One BEAM per worktree.** The concurrency guard is a `pg_stat_activity` check on the
  campaign's DB family: zero active connections before any wave runs.
- **Backup `cover/excoveralls.json` before every new run** — it gets overwritten.
- **Zero features removed.** Coverage work adds tests and fixes production bugs with
  regression tests; it never deletes features to shrink the denominator.
- Landing the campaign branch is **never automated** — the PR merge waits for explicit
  user authorization (s10).

> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).
> For the DB-clone recipe and measurement-integrity root causes, see the campaign
> memory cluster (`npl-coverage-campaign-recipe`, `npl-coverage-measurement-integrity`).
