# INTRODUCTION — nrp-refactor

Canonical I/O contract for this run plan.

## Inputs a run needs

| Input | Required | What it is |
|---|---|---|
| `repo_path` | yes | The repo being refactored; work lands on a feature branch off `base_branch` |
| `refactor_target` | yes | The module/class/file-set/concern to restructure, plus one sentence on what is wrong today |
| `interface_sketch` | yes | Path to a target-interface sketch or an inline signature list — no sketch, no run |
| `stack` | no | `elixir` \| `hologram` \| `react`; default `auto` = detected from the repo in s1 |
| `budget` | no | Max changed lines (additions + deletions) per migration commit; default `400` |
| `base_branch` | no | Branch the feature branch forks from and the PR targets; default `develop` |

## Artifacts a run outputs

| Artifact | Path (relative to working directory) | Gate |
|---|---|---|
| interface contract | `{inputs.repo_path}/project-management/refactor/interface-contract.md` | m2 |
| decomposition | `{runs_dir}/decomposition.md` — tracks + ownership grid + merge order | m4 |
| refactor record | `{runs_dir}/refactor-record.md` — what moved, shim disposition, budget results, residual risks | m6 |
| the refactor itself | commits on the feature branch, shim resolved, old path deleted or seam documented | m3–m6 |
| run records | `{runs_dir}/` — intake, baseline-tests, refactor-notes, migrate-commits, budget-check, integration-gate, cutover, release | throughout |

## Milestones

1. **m1 Characterize (halt gate)** — stack/toolchain detected, budget and base branch
   recorded; characterization suite green on the untouched tree with the transcript
   saved; an uncharacterizable target HALTS with the gap named
2. **m2 Interface Freeze (hard gate)** — exact §Signatures contract authored, then a
   user-confirmed `frozen: yes`; later interface changes need user-consented deviation
   entries
3. **m3 Shim Layer** — new interface delegating to the old implementation, both paths
   live, suite green
4. **m4 Piecewise Migration** — track decomposition documented (executed linearly in
   v1), migration commits each passing the changed-line budget via bundled
   `check-budget.sh`
5. **m5 Integration Gate** — full suite + typecheck + lint green with commands quoted;
   shim resolved: removed, or permanent seam with named rationale
6. **m6 Cutover & Record** — old path deleted or strangler seam documented; refactor
   record written; feature PR toward `base_branch` opened (user-confirmed)

## The two consent points

The interface freeze (s3) and the PR (s9) both carry `confirmation: user`. The freeze
is the commitment point — after it, interface changes are plan deviations — and the PR
is the outward-facing action. Everything between runs unattended.

## Failure & resume

All steps idempotent except s9 (opens a PR — resume re-verifies its `done_when`
instead). m1 halts on an uncharacterizable target (repairing "no baseline possible" is
a product decision, not a retry); m2/m5 use retry-then-escalate. Budget violations are
never waived: the offending commit is split and the check re-run.

## Related plans

- **nrp-release-promote** (handoff) — owns the develop→main release flow after this
  plan's PR merges; this plan does not duplicate it.
- **nrp-test-hardening** (related) — deepens the characterization layer if the m1
  baseline was thin.
