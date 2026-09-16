# s8 — Aggregate the final tree + goal gate

## 1. Completeness first

```bash
{plan_root}/bundled/coverage-check.sh waves {runs_dir}/waves {inputs.wave_count}
```

Every wave 1..{inputs.wave_count} must have its parked report. A missing wave report is
a process failure — go back and run the wave properly; do not let the final measure
"represent" it.

## 2. Final full-tree measure

Fresh full-suite run on the campaign branch tree, exactly as the baseline step but as
the campaign's final measurement:

```bash
cd {inputs.repo_path}/.claude/worktrees/{inputs.worktree_name}/{inputs.app_dir}
# guard: quiet DB family (same check as the pre-wave guard)
MIX_TEST_PARTITION=_w{inputs.wave_count}p0 scripts/coverage.sh   # or clone a fresh _final DB from the template
cp cover/excoveralls.json {runs_dir}/final/excoveralls.json
```

If `{inputs.db_prefix}_w{inputs.wave_count}p0` already exists from wave N's own merge
measure, clone a fresh `{inputs.db_prefix}_final` from the template instead and run
with that partition. Backup any report you are about to overwrite.

## 3. The gates (all mechanical, all from parked files)

```bash
{plan_root}/bundled/coverage-check.sh total {runs_dir}/final/excoveralls.json   # parses → a number
{plan_root}/bundled/coverage-check.sh gate  {runs_dir}/final/excoveralls.json {inputs.coverage_goal}
{plan_root}/bundled/coverage-check.sh cmp   {runs_dir}/final/excoveralls.json {runs_dir}/baseline/excoveralls.json
```

- `gate` fails ⇒ the goal is not met. **Escalate with numbers, don't grind:** the run
  log should carry the shortfall (goal − final), the per-wave contributions, and the
  biggest remaining miss clusters — the user decides whether to add a wave, adjust the
  goal, or accept.
- `cmp` fails (final < baseline) is a measurement-integrity alarm, not a campaign
  outcome: tests were added, so coverage cannot honestly drop. Suspects: a dev-env run
  slipped in (CodeReloader purge zeros), a wave compared across different test sets, or
  the final run hit a different worktree. Re-measure after diagnosing; never paper over
  it by reusing a stale report.
- Measurement-integrity spot check before declaring victory: recompute `total` on two
  wave reports and confirm each equals its `coverage-by-wave.md` row. A mismatch means
  a row was hand-written instead of derived — fix the table, then find out which runs
  were mis-recorded.

## 4. Record

Note in the run log: final %, goal, pass/fail per gate, and the exact script paths used
for every measurement (the campaign report must name them).
