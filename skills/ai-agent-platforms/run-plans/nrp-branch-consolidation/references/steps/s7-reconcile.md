# s7 — Reconcile: remaining unmerged == intentional keeps

Fresh eyes on the end state. Refs may have moved during s5/s6 (CI bot commits, landing
PRs, teammates) — so re-enumerate from scratch, don't trust the m1 snapshot:

```sh
sh {plan_root}/bundled/list-unmerged.sh {inputs.repo_path} {inputs.base_branch} '{inputs.scope_filter}'
```

## The reconciliation

1. **No unclassified branches.** The gate diffs the fresh enumeration against
   `classification.md`'s branch column — it must be empty. A branch that appeared
   mid-run (pushed by CI, a teammate, or a landing PR from s6) needs a verdict row
   **now**: classify it with the typology tree, append the row, note in the run log
   that it arrived mid-run.
2. **Every surviving drop-classified branch is explained.** For each branch whose
   verdict is `drop` but which still exists, name it and quote its recorded reason —
   legitimate shapes:
   - `deferred: worktree-pinned at <path>; teardown pending user decision`
   - `user declined deletion on <date> — <reason>`
   Anything else (you forgot, a delete failed silently) is a defect: fix it here or
   surface it to the user in s8's report as an open item.
3. **Deleted means gone.** Branches with a deletion entry in the action log must not
   reappear — a reappearance means a remote or another checkout re-pushed it; note it
   as an open item rather than re-deleting unilaterally.
4. **Fleet mode:** reconcile per submodule — state the per-repo remaining counts in the
   run log so a single messy submodule can't hide behind the fleet total.

## Exit shape

The run log ends this step with three quoted lines: the fresh divergent count, the
count of surviving-but-explained drops, and the statement "zero unclassified branches
remain". s8 turns that into the consolidation report.
