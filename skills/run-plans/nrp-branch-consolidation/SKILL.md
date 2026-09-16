---
name: nrp-branch-consolidation
description: Executable run plan sweeping a repo — or fleet-wide, every checked-out submodule of the trl-infra monorepo — for branches not merged into the base branch, classifying each with evidence (landed-elsewhere via git cherry, stale fleet-gitlink, active/keep), then deleting approved drop candidates (each recorded with its tip sha) and landing keepers via PR, ending with a reconciliation and consolidation report. Use for unmerged-branch cleanups, branch hygiene sweeps, "why do we have 80 stale branches" moments.
---

# nrp-branch-consolidation

Consolidates branch debt gate by gate, with evidence at every verdict. The manifest
(`plan.yaml`, `noizu.run-plan/v1`) is normative — this file orients; the runner executes
from the manifest.

## The sweep (30 seconds)

1. **Inventory** — the bundled `list-unmerged.sh` enumerates every local branch against
   the base branch (`origin/develop` by default), one TSV line per branch: tip sha,
   ahead count, `git cherry` status, worktree-pinned flag. Point it at the monorepo
   root and it sweeps every checked-out submodule.
2. **Classify** — every branch gets a verdict backed by evidence: `drop`
   (cherry-clean — content already on base, a squash-merge remnant), `stale-gitlink`
   (monorepo pointer-bump branch — NEVER merge, it would rewind the fleet), or `keep`
   (active lane / real divergent work). Doubt resolves to keep.
3. **Act** — nothing mutates without explicit user approval: deletions record each
   branch's full tip sha before `git branch -D`; keepers land via PR to the base
   branch, never by direct merge.
4. **Verify & report** — a fresh enumeration must show zero unclassified branches; the
   consolidation report reconciles inventoried / deleted / kept / deferred.

## Standing rules this plan encodes

- **Always `git cherry` before merging or dropping.** The pre-sweep "unmerged" flag is
  a lie for squash-merge remnants — history is unmerged, content is not.
- **Never merge a stale fleet-gitlink branch.** An old monorepo branch's submodule
  pins would rewind the whole fleet; document, never merge.
- **No stash, no discard.** Dirty worktree state is preserved by commit-and-push to a
  `wip/` or archive branch, or left untouched — the user's standing directive is
  never-discard.
- **Worktree-pinned branches are deferred, not forced.** Deleting them requires tearing
  down their worktree, and that teardown is the user's decision.
- **Every deletion and every landing is user-consented**, in the executing session.

> For the verdict taxonomy and the lessons behind these rules, see **references/branch-typology.md**.
> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).

## Milestones

| # | Gate | Evidence |
|---|------|----------|
| m1 | Inventory | enumeration on disk with merged/squash-clean/divergent counts that reconcile |
| m2 | Classification | every branch has an evidence-backed verdict; cherry output quoted per drop |
| m3 | Act (USER GATES) | deletions logged with tip shas; keepers landed via PR or declined |
| m4 | Verify & report | remaining unmerged == classified keeps; report reconciles all counts |
