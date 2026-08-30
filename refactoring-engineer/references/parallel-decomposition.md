# Parallel Decomposition — Seams, Ownership, Gates

How to split one refactor across N agents so their output merges without
conflict or semantic drift. The whole discipline reduces to three artifacts:
a **seam list**, a **frozen interface**, and an **ownership matrix** — plus
one protocol: the integration gate.

## Seam Types

A seam is a place where the code can be divided such that each side can change
independently while a test pins the joint.

| Seam type | What crosses it | Found by | Example |
|---|---|---|---|
| **Interface seam** | call boundary (function signatures) | public functions, module boundaries, API surfaces | `OrdersService.calculate_total/1` called from 12 places |
| **Data seam** | state ownership (which struct/records a unit reads/writes) | field-usage clusters inside a god object | `order` vs `customer` vs `fulfillment` field clusters in one class |
| **Temporal seam** | execution phases that never overlap | pipelines, request lifecycles, job stages | validate → price → charge → notify |
| **Test seam** (enabler) | nothing — it's where a contract test pins behavior | every seam above needs one | `calculate_total` contract tests |

Prefer interface seams for agent parallelism: they are explicit, greppable,
and testable. Data seams justify Extract Class first (Fowler), which *creates*
an interface seam.

## Non-Overlap Rules

These are hard rules, not preferences:

1. **One file, one owner.** A file appears in exactly one track's ownership set, or in the coordinator's set.
2. **Coordinator-owned shared files.** Interface definitions, shared types/headers/protos, route tables, and the shim itself are owned by the coordinator and **frozen** before tracks start. Tracks import them; they never edit them.
3. **Frozen during the sprint.** The interface does not change while tracks run. A track that needs an interface change stops and reports to the coordinator; the coordinator updates the interface + contract tests, rebases tracks, and resumes. (Cheap to enforce, brutal to skip — every silent interface edit is a future merge conflict.)
4. **No cross-track imports of in-progress code.** A track may call the frozen interface; it may not call another track's not-yet-merged internals.
5. **Contract tests are coordinator-owned too.** Tracks run them; they don't edit them (except through the coordinator's interface-change process).

## Contract Tests

Written against the shim (or legacy path) **before** any track starts. They
pin current behavior — including warts you intend to preserve for now.

```yaml
contract_test_rules:
  - exercise the public interface only, never internals
  - assert outputs AND side effects (rows written, events emitted, errors raised)
  - include the ugly cases: nil inputs, boundary values, existing error shapes
  - every track must keep them green; the integration gate runs the full suite
  - warts are pinned with a comment: "# pinned: legacy quirk, revisit post-cutover"
  - deliberate behavior changes are NOT made by editing contract tests mid-sprint — schedule them as post-integration commits
```

The contract suite is what makes the strangler honest: the shim and the final
implementation must pass the same tests.

## Ownership Matrix

Full template: `assets/ownership-matrix-template.md`. Minimal form:

| Track | Owner | Files | May read | May edit | Merge order |
|---|---|---|---|---|---|
| 1 | agent-a | `lib/orders/repo.ex`, `lib/orders/schemas/*.ex` | interface defs | own files only | 1 |
| 2 | agent-b | `lib/orders/pricing/*.ex` | interface defs, track-1 output? **no** | own files only | 2 |
| shared | coordinator | `lib/orders/interfaces.ex`, `lib/orders/shim.ex`, contract tests | — | coordinator only | 0 (already merged) |

Rules encoded in the grid: merge order puts foundation tracks first; "may
edit" is the enforcement surface — anything outside it that a track *needs*
to change is a coordinator escalation, not an edit.

## Track Sizing

- 2–4 tracks is the practical sweet spot; coordination cost grows superlinearly.
- Balance by *expected edit volume*, not file count.
- If a partition cannot avoid shared files, the missing seam is the real problem — go back and Extract Class / define an interface first (see worked-example-legacy-service-split.md).

## Integration Gate Protocol

After all tracks report done (or on a rolling basis per merge order):

```yaml
integration_gate:
  steps:
    - merge track k (in matrix merge order; foundation tracks first)
    - run WHOLE build + full test suite (not just the track's subset)
    - green → merge track k+1
    - red → reassign the fix to the failing track's owner with the failure log; do not hotfix in the merge session (single-owner files stay single-owner)
  rules:
    - no parallel merges; the gate is strictly sequential
    - contract tests must pass in full at every gate step
    - if two tracks' semantics conflict (both compile, tests disagree), the coordinator decides from the contract suite — it is the arbiter of truth
  exit: single green tree on the integration branch; shims still in place
```

Wire the gate as a required CI check where one exists — the pipeline is
`devops-engineer` territory; the *contract* (what must pass, in what order)
is this skill's.

## Merge Ordering Heuristics

| Track kind | Merge order | Why |
|---|---|---|
| Foundation (new schemas, repos, extracted classes) | first | later tracks depend on the shapes |
| Leaf refactors (isolated modules, no dependents) | anytime | no consumers |
| Caller migrations | last | migrate onto the merged interface, not a branch-local one |
| Shim/caller cleanup | post-integration | only after 100% migration (see shim-and-strangler.md) |
