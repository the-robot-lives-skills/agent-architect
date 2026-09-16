---
name: nrp-refactor
description: >
  Executable run plan (noizu.run-plan/v1) that refactors an existing module, class, or
  concern without changing behavior: characterization baseline green BEFORE any change
  (halting intake gate), a frozen target-interface contract with explicit user approval,
  a shim layer with old and new paths both live, piecewise migration in commits that each
  pass a changed-line budget check, a full-suite + typecheck + lint integration gate with
  the shim removed or documented as a permanent seam, and a cutover record plus feature PR
  toward the base branch. Run it with the run-planner runner; do not execute milestones
  ad hoc.
---

# nrp-refactor — Safe Refactor, Interface-First with Budgets

A gated, resumable run plan for the repeated "this module needs restructuring but we
can't afford to break it" pattern. It promotes the **refactoring-engineer** pipeline —
seams before splits: freeze the target interface, ship a shim, migrate piecewise, gate
integration, cut over strangler-style — into an executable run whose guarantees are
evidence, not intentions: a green baseline before the first change, a user-approved
interface freeze before the first migration, a per-commit budget check, and a whole-
build integration gate before cutover.

The normative contract is `plan.yaml` (schema `noizu.run-plan/v1`). The runner validates
it, collects inputs, executes steps in order, enforces milestone gates, and supports
crash-safe resume.

## When to use

- A legacy module/service/god-file needs restructuring and behavior must be preserved
  provably, not aspirationally.
- A hot path needs strangler-migration onto a new interface with callers moved
  incrementally.
- A refactor should be decomposed for parallel execution — this plan DOCUMENTS the
  track decomposition (ownership grid, merge order) so a fleet can run it later; v1
  executes the tracks linearly, stated in the decomposition itself.
- Do NOT use for: greenfield feature implementation (nrp-story-to-release), general
  code review without restructuring (nrp-code-audit), or CI pipeline design
  (nrp-ci-pipeline).

## What a successful run produces

- `{inputs.repo_path}/project-management/refactor/interface-contract.md` — the frozen
  target interface: exact signatures, semantics, caller inventory, §Deviations log
- `{runs_dir}/` records: intake, baseline-tests, refactor-notes, decomposition,
  migrate-commits + budget-check, integration-gate, cutover, refactor-record, release
- the refactored code: shim resolved (removed or documented permanent seam), old path
  deleted or seam rationale on record, suite green from baseline through gate
- a feature PR toward the base branch (default develop)

## Inputs

- `repo_path` (required) — the repo being refactored
- `refactor_target` (required) — the module/class/concern and what is wrong with it
- `interface_sketch` (required) — path to an interface sketch or inline signature
  list; no sketch, no run
- `stack` (optional, default `auto`) — elixir | hologram | react, else detected in s1
- `budget` (optional, default `400`) — max changed lines per migration commit
- `base_branch` (optional, default `develop`) — feature-branch fork point and PR target

## The gates

- **m1 (characterization gate, halt):** the suite runs green on the UNTOUCHED tree and
  the transcript records `baseline: green`. A target that cannot be characterized halts
  the run with the gap named — pinning nothing means preserving nothing.
- **m2 (interface freeze, hard gate):** the contract's §Signatures list is exact and
  TBD-free, and a `confirmation: user` step records `frozen: yes`. Any later interface
  change is a plan deviation needing a new user-consented §Deviations entry.
- **m4 (budget gate):** every migration commit passes `bundled/check-budget.sh` against
  the per-commit changed-line budget; over-budget commits are split, never waived.
- **m5 (integration gate):** full suite + typecheck + lint all recorded green, and the
  shim disposition (removed | permanent seam) recorded with rationale.

## Parallel tracks, honestly

The decomposition artifact (tracks, file→owner→track grid, merge order) is written for
fleet execution, but v1 executes linearly — the run-plan format is a linear chain by
design. The document says so on its face; `tracks: 1` is a fine answer for a small
target.

> For the doctrine this plan executes, see **refactoring-engineer**
> (`SKILL.md` — the pipeline, size budgets, shim/strangler mechanics).
> For the manifest schema, see **run-planner**
> (`references/plan-manifest-spec.md`).

## How to run

Invoke via the run-planner runner. It collects the inputs above, then executes s1→s9,
halting at m1 if the target cannot be characterized, pausing for explicit user approval
at s3 (interface freeze) and s9 (opening the PR). Resume after a crash re-verifies
`done_when` evidence; s9 (creates a PR) is the only non-idempotent step and is
re-verified rather than re-executed.

## Failure & resume

All steps are idempotent except s9 (PR creation — resume re-verifies instead). m1's
gate is deliberately `halt`: an uncharacterizable target makes every later promise of
behavior-preservation a guess, so the run stops with the gap named and the user
decides. The m2/m5 gates retry twice then escalate (contract revisions and gate
failures are usually fixable forward); m1 retries once then halts.
