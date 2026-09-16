# s8 — Write the consolidation report

`{runs_dir}/consolidation-report.md` is the durable artifact a stakeholder reads
without the run log. At least five `## ` sections (the gate counts them):

```
## Summary
<2-4 sentences: scope (repo / fleet, N submodules), base branch, headline outcome —
"31 branches swept to 9 documented keeps; 19 deleted, 3 landed via PR">

## Counts
inventoried: <N>   (must equal the m1 inventory total)
deleted: <N>       (local, with a pointer to the shas in action-log.md)
landed via PR: <N>
kept: <N>
deferred: <N>      (worktree-pinned / user-declined)
inventoried = deleted + landed + kept + deferred   <- show the arithmetic holds

## Deletions
Every deleted branch with its full tip sha (copy from action-log.md — the report must
stand alone; a sha here is the only recovery path once the run log scrolls away).

## Kept
Every remaining branch with its verdict evidence, one line each — grouped
keep / stale-gitlink / deferred so "what's still unmerged and why" reads at a glance.

## PRs / landings
PR URLs opened by this run and their branches; WIP archive branches pushed; declines
with reasons.

## Open items
Worktree teardowns pending user decision, branches that reappeared after deletion,
remote deletions not requested, anything the user still owes a decision on.
```

## Reconciliation check (judge-checked gate)

The gate quotes the report's counts next to `branch-inventory.md` and
`action-log.md`. Make that trivial to pass: the Counts section numbers must be copied
from those two artifacts, not re-estimated. If they don't reconcile, the sweep changed
state after its own inventory — go back to s7, not to creative arithmetic.

## Close out

- Run the `checklists.final` items from plan.yaml (sha per deletion, no gitlink merges,
  no stash/discard, every remaining branch named with a verdict).
- Suggest **nrp-release-promote** (`related`) if landings on develop now warrant a
  release — advisory only.
