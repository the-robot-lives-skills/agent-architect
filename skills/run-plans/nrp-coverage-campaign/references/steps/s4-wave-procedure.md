# s4–s7 — Wave procedure (shared guide; s4 = wave 1, s5 = wave 2, s6 = wave 3, s7 = wave 4+)

Each step runs ONE wave, for its own wave number **N** (the step's `done_when` and the
run log pin which N is in flight). Steps are sequential: wave N+1 starts only after
wave N's report is parked and its row recorded.

**Wave counts other than 4:** when `{inputs.wave_count}` < 4, steps s6/s7 for the
missing waves are recorded as skipped no-ops in the run log (their gates self-skip).
When `{inputs.wave_count}` > 4, step s7 carries the remainder: run waves 5..N with this
same procedure before declaring s7 done — the m3 milestone gate (wave-report
completeness + row count) checks every wave, so nothing extra can slip through.

The plan executes waves strictly one after another (v1 linear). The recipe's parallel
writer-branch fleet is an optimization, not a requirement — in this plan the
`{inputs.partitions_per_wave}` partitions of a wave run one at a time inside the
campaign worktree, each against its own partition DB.

## 1. Pre-wave concurrency guard

```bash
psql -U {inputs.db_user} -h {inputs.db_host} -d postgres -tAc \
  "SELECT count(*) FROM pg_stat_activity WHERE datname LIKE '{inputs.db_prefix}%'"
```

Must be `0` before anything runs. This is the one-BEAM-per-worktree rule enforced from
the database side: any nonzero count means a sibling test run is using the campaign's
DB family (or a previous partition run never released). Do not use `pgrep` for this —
it matches its own command line and a poll loop built on it never exits.

## 2. Clone the wave's partition DBs

For k = 1..{inputs.partitions_per_wave}:

```bash
psql -U {inputs.db_user} -h {inputs.db_host} -d postgres -c \
  "CREATE DATABASE {inputs.db_prefix}_wNpk TEMPLATE {inputs.db_template}"
```

(substitute the wave number for `N` and the partition number for `k`). Template
zero-connections check immediately before each clone. **Full clones only** — schema-only
clones lose seed rows and fail suites in confusing ways.

## 3. Pick the wave's clusters from the live report

Rank modules by **missed lines** from the latest parked report (baseline for wave 1,
previous wave's report afterwards):

```bash
{plan_root}/bundled/coverage-check.sh total {runs_dir}/waves/wave-<prev>/excoveralls.json
```

plus a per-module missed-lines read of the same JSON (each source entry carries its
coverage array; missed = zero-valued entries). Split the top modules into
{inputs.partitions_per_wave} clusters sized to one working session each. Cluster order
that has worked repeatedly:

1. **Pure-logic zero-coverage domains** (parsers, codecs, calculators) — cheapest lines
   per test, no DB or HTTP fixtures.
2. **Controller clusters** with `ConnCase` — the biggest single-module misses usually
   live here; controller tests drag their router/helpers along for free.
3. **Feature pairs** (tickets/chat, assets/personas, …) — context + controller together.
4. **Security-critical 0% suites** — oauth/token exchange, SSO, authorization policy
   evaluators. Even at low line-yield these are the ones worth forcing.

Standing rulings: **zero features removed** — coverage work never deletes a feature to
shrink the denominator; if a "legacy" module dominates the miss list, write its tests,
do not retire it (retirement is an owner decision — file a ticket). Date/time-window
fixtures must be **clock-relative** (freeze/offset the clock), never hard-coded dates —
hard-coded windows rot within weeks and poison later waves.

## 4. Write + run per partition

For each cluster k:

```bash
cd {inputs.repo_path}/.claude/worktrees/{inputs.worktree_name}/{inputs.app_dir}
MIX_TEST_PARTITION=_wNpk scripts/coverage.sh test test/<cluster_paths>
```

- `MIX_TEST_PARTITION` selects the partition DB (`_wNpk`); every partition gets its own
  DB so cluster runs never collide on data.
- **Backup before each run**: `cp cover/excoveralls.json {runs_dir}/waves/wave-N/p<k>-prev.json`
  — the file is overwritten every run.
- Long runs: redirect full output to a file and grep the summary; piping through `tail`
  masks exit codes.

## 5. Triage failures — tests find bugs; fix bugs, don't delete tests

A failing suite during a coverage wave usually means the new tests found a **production
bug**. The standing move: fix the bug, add the regression test, keep both. Track every
production fix in the run log (it feeds the campaign report's Bug Fixes section);
file tickets for findings that need an owner's call instead of an immediate fix.

## 6. Commit, then measure at the wave-merge point

Commit the wave's tests + fixes to the campaign branch (explicit paths, never
`git add -A` — the untracked `deps` symlink). Then one **full-suite** run for the wave:

```bash
psql -U {inputs.db_user} -h {inputs.db_host} -d postgres -c \
  "CREATE DATABASE {inputs.db_prefix}_wNp0 TEMPLATE {inputs.db_template}"
MIX_TEST_PARTITION=_wNp0 scripts/coverage.sh
cp cover/excoveralls.json {runs_dir}/waves/wave-N/excoveralls.json
```

The wave's number is the full-tree measurement **after** the wave's tests are on the
branch — measurement happens at wave-merge points, not mid-cluster.

## 7. Record the row

Append to `{runs_dir}/waves/coverage-by-wave.md` (format is gate-checked — row must
start `| wave-N `):

```markdown
| wave-N | <pct> | +<delta vs baseline> | <tests added> |
```

Compute `<pct>` with `{plan_root}/bundled/coverage-check.sh total` on the parked file,
and the delta **against the baseline row**.

## If the wave's target was missed

Do not silently roll the miss into the next wave: record the shortfall in the run log
with the per-cluster numbers. If two consecutive waves miss badly, escalate — the goal
or the wave plan likely needs the user's input (bigger clusters, different ordering,
or unreachable-by-tests modules needing an ignore/pragma decision by the owner).
