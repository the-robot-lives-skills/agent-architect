# nrp-coverage-campaign — Introduction

An executable run plan that takes an Elixir project from "unknown / low coverage" to a
numeric line-coverage goal through waves of partitioned test work, leaving parked
excoveralls reports and a full campaign report as evidence at every step.

## What a run produces

- **`{runs_dir}/baseline/excoveralls.json`** — the baseline full-suite report; the
  number every later delta compares against.
- **`{runs_dir}/waves/wave-N/excoveralls.json`** — one parked report per wave,
  measured at the wave-merge point.
- **`{runs_dir}/waves/coverage-by-wave.md`** — the wave table: per-wave coverage %,
  delta vs baseline, tests added.
- **`{runs_dir}/final/excoveralls.json`** — the final full-tree report the goal gate
  recomputes from.
- **`{runs_dir}/campaign-report.md`** — the durable record: baseline, wave table, test
  additions summary, bug fixes, open tickets, PR URL.
- The actual campaign branch: new tests + bug-fix regression tests, opened as a PR into
  the target branch. Landing is user-gated.

## What a run needs (inputs)

| Input | Required | Purpose |
|---|---|---|
| `repo_path` | yes | absolute path to the Elixir project checkout |
| `worktree_name` | no (default `coverage-campaign`) | campaign worktree name under `.claude/worktrees/` |
| `target_branch` | no (default `origin/develop`) | branch the campaign forks from and PRs into |
| `coverage_goal` | no (default `75`) | final line-coverage goal, in percent |
| `wave_count` | no (default `4`) | number of test-writing waves |
| `partitions_per_wave` | no (default `4`) | partition DBs / test clusters per wave |
| `app_dir` | no (default `backend`) | subdirectory holding `mix.exs` and `scripts/coverage.sh` ("" if repo root) |
| `db_prefix` | yes | test DB name prefix (e.g. `noizu_prompt_lingua_test`) |
| `db_template` | yes | Liquibase-complete template DB the partitions clone from |
| `db_user` | yes | psql role used to clone DBs |
| `db_host` | no (default `localhost`) | Postgres host |

## Preconditions

- `git`, `mix` (Elixir/OTP toolchain matching the project), `psql`, and `awk` on PATH —
  preflight blocks otherwise.
- Postgres reachable at `{inputs.db_host}` as `{inputs.db_user}`, with a
  **Liquibase-complete template DB** (`{inputs.db_template}`) already migrated to the
  current schema head. If only a stale template exists, run the project's Liquibase
  first — this plan does not own schema.
- The project has a canonical coverage script at
  `{inputs.repo_path}/{inputs.app_dir}/scripts/coverage.sh` that enforces
  `MIX_ENV=test`. **If it is absent, the plan aborts at preflight** — improvised
  `mix coveralls` invocations in the wrong env produce poisoned measurements (exact
  zeros from CodeReloader purges) that look like real data.
- Run from a scratch/work directory; all `{runs_dir}` artifacts park there, never
  inside the target repo.

## The two hard rules

1. **Partition test DBs are cloned, never ecto-created.** Ecto migrations ALTER
   Liquibase-owned tables no Ecto migration creates; a fresh ecto-created DB fails at
   migration time. `CREATE DATABASE ... TEMPLATE ...` only, template must have zero
   active connections.
2. **The land merge is never automated.** The runner opens the PR and waits — merging
   the campaign branch happens only on explicit user authorization.

## Related

- Manifest schema: **run-planner** (`references/plan-manifest-spec.md`)
- Handoff: **nrp-release-promote** — once the campaign PR lands, release the product.
