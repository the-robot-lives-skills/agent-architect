# nrp-branch-consolidation — Introduction

An executable run plan that takes a repo (or the whole submodule fleet) from "N
unexplained branches" to "every remaining branch is a documented, intentional keep" —
with evidence-backed verdicts, user-consented mutations, and a durable consolidation
report.

## What a run produces

All run-scoped records land beside the run log (under `{runs_dir}`):

- **`branch-inventory.md`** — the full enumeration: every in-scope branch with tip sha,
  ahead count, cherry status, worktree-pinned flag, plus summary counts.
- **`classification.md`** — one verdict row per branch (`drop` / `stale-gitlink` /
  `keep`) with per-branch evidence, including quoted `git cherry` output for every
  drop candidate.
- **`action-log.md`** — every mutation: deletions with full tip shas, PRs opened, WIP
  archives pushed, declines and deferrals with reasons.
- **`consolidation-report.md`** — the final reconciliation: inventoried vs deleted vs
  kept vs deferred, remaining branches with their verdicts, open PRs.

## What a run needs (inputs)

| Input | Required | Purpose |
|---|---|---|
| `repo_path` | yes | repo checkout to consolidate — or the trl-infra monorepo root for a fleet-wide submodule sweep |
| `base_branch` | no (default `origin/develop`) | branch to consolidate against |
| `scope_filter` | no (default all) | regex restricting which branch names are considered |
| `remote_deletes` | no (default `false`) | whether approved drops also delete their remote counterpart (still separately confirmed) |

## Preconditions

- `git` and `gh` (authenticated) on PATH — preflight blocks otherwise.
- Run from a **scratch/work directory**; artifacts never land inside the target repo.
- No clean-tree requirement — consolidation routinely starts from a messy repo. Dirty
  state is noted and preserved, never stashed or discarded.

## The three hard rules

1. **`git cherry` before any merge or drop.** Most old branches here are squash-merge
   remnants: unmerged by history, already on base by content.
2. **Never merge a stale gitlink branch.** Monorepo branches that only bump submodule
   pointers would rewind the fleet if merged. Document and delete (with consent);
   never merge.
3. **No mutation without explicit user consent, per action.** Deletions, remote
   deletions, and keeper landings each gate on the user in the executing session —
   teammate-relayed approval does not clear the gate.

## Related

- Verdict taxonomy and sweep lessons: `references/branch-typology.md`
- Manifest schema: **run-planner** (`references/plan-manifest-spec.md`)
- Landing keepers that constitute a release: **nrp-release-promote** (`related`)
