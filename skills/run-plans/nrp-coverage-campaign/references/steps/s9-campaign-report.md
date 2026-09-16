# s9 — Write the campaign report

One file: `{runs_dir}/campaign-report.md`. Every number in it is **derived from a
parked report** by the bundled checker — never retyped from console output. Skeleton
(the m5 gate requires all five `## ` sections, in this order):

```markdown
# Coverage campaign — <project> (<date>)

## Summary
Goal: {inputs.coverage_goal}% line coverage. Final: <X>% (recomputed from
{runs_dir}/final/excoveralls.json). Result: met / not met.
Campaign branch: <branch>, worktree: <path>. Measured exclusively via
<absolute path to scripts/coverage.sh> under MIX_ENV=test.

## Baseline
Baseline: <X>% (<covered>/<total> relevant lines), measured <date>, report at
{runs_dir}/baseline/excoveralls.json.
(If the baseline surprised anyone — e.g. far lower than team folklore expected — note
it; campaigns have discovered poisoned baselines this way.)

## Waves
| wave | coverage % | delta vs baseline | tests added |
|------|-----------|-------------------|-------------|
| baseline | ... | — | — |
| wave-1  | ... | ... | ... |
(copy the table from {runs_dir}/waves/coverage-by-wave.md — or link it and verify the
numbers match.)

## Test Additions
Count of new tests, grouped by cluster/domain. Named highlights: the security suites
covered (oauth/sso/authz 0% modules), controller clusters, pure-logic domains.
**Zero features removed.** (State this explicitly — it is a standing campaign rule;
retirements are owner decisions, tracked as tickets below.)

## Bug Fixes
Each production bug the new tests found, with its fix and regression test. Any issue
filed for an owner decision instead of an immediate fix.

## PR
Campaign branch PR into {inputs.target_branch}: <URL> (also recorded at
{runs_dir}/pr-url.txt in the next step). Merge status: open / merged with user
authorization <quote the consent and its channel>.
```

## Integrity checks before declaring the step done

- Recompute `total` on the final report and on wave-1's report; both must equal their
  table rows.
- The deltas in the Waves table are **against the baseline row**, not the previous wave.
- Every artifact path named in the report exists on disk.

The report is the durable record: a future reader should be able to reconstruct the
whole campaign — what was measured, how, in what order, and what changed — from this
file plus the parked JSONs, without touching the run log.
