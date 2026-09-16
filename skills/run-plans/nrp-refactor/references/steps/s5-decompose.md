# s5 — Decompose Parallel Tracks (Documented; v1 Executes Linearly)

The refactoring-engineer doctrine parallelizes refactor work across agents by giving
each track a non-overlapping file set and a frozen interface to code against. This plan
**documents that decomposition fully** — so a fleet can execute it later or the next
run can pick it up — but **v1 executes the tracks one after another, linearly** (the
run-plan format is a linear step chain by design). Say so explicitly in the document;
a reader must never mistake the decomposition for a claim that this run parallelized.

## What to write — `{runs_dir}/decomposition.md`

```
tracks: <N>                          # the count the m4 gate quotes
execution: linear (v1)               # stated verbatim — the tracks are executed s6 → done, one at a time
tracks_detail:
  - track: t1 <name>                 # one cohesive piece of the migration
    files: <exact file set>          # the track's whole world
    seam_usage: <which §Signatures entries this track consumes/implements>
    merge_order: <n>                 # lower numbers merge first
ownership: <file → track grid>       # EVERY file in scope appears exactly once
conflicts: <none | named>            # any file two tracks would both touch — resolved HERE, not at merge time
```

## Decomposition rules (from the seam doctrine)

- **Zero file overlap** — the ownership grid is the product. Two tracks editing one
  file is not parallelism, it is a merge conflict with a schedule. If tracks must share
  a file, split the file first (that split is its own track, first in merge order).
- **Cohesion over symmetry** — a track is a piece of the domain that moves together
  (one bounded context, one caller cluster, one data shape), not N equal-sized chunks.
- **Merge order follows dependency** — a track whose output others import merges
  first; leaf tracks merge last. The integration gate (s7) runs after the last merge.
- **Contract tests are the border checkpoints** — each track's file set lists which
  contract tests prove it kept its side of the frozen interface.

## Sizing sanity

If the whole migration fits in one or two tracks, the decomposition is still worth the
page — it records the ownership decision and the merge order — but keep it honest:
`tracks: 1` with a one-row grid is a fine answer for a small target.

> For seam types, ownership matrices, and the integration gate protocol, see
> **refactoring-engineer** (`references/parallel-decomposition.md`).
> For fleet-level execution of a decomposition like this one, see
> **agentic-project-manager** (`SKILL.md`) — DAG-level planning across agents.
