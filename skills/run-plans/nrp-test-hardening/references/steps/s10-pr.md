# s10 — Commit, push, open PR into develop (USER CONSENT GATE)

**This step waits for explicit user authorization before any push.** Confirm first
("ready to commit the test-hardening work on `{inputs.work_branch}` and open a PR into
develop?"); do not proceed on silence. This is standing policy — opening PRs is an
outward-facing act, and the classifier-gate lesson (fresh consent in the executing
session after any denial) applies here too.

## Mechanics

1. In `{inputs.repo_path}`, verify the tree state and branch:
   `git -C {inputs.repo_path} rev-parse --verify {inputs.work_branch}`; stage only the
   hardening files (specs, cypress config/scaffolding, `data-cy` source edits,
   `.gitignore` entries, the workflow edit from s8). **No** chart tags, no submodule
   churn, no stray artifacts from the scratch dir.
2. Commit with a message naming the deliverable, e.g.
   `test: add smoke + critical-path e2e tiers with budgeted CI lanes` — end with
   `Co-Authored-By: Loom <loom@therobotlives.com>`.
3. Push the branch: `git push -u origin {inputs.work_branch}`.
4. Open the PR: `gh pr create --base develop --head {inputs.work_branch}` with the body
   built from `test-hardening/{inputs.repo_name}/test-hardening-record.md` (tiers,
   budgets, specs added, CI wiring, wall-clock evidence). CI runs the PR lanes — the
   critical tier's first real verdict is this PR's own checks.
5. Fill the record's `## PR` section with the branch and PR URL.

## If the user declines or defers

Record it in the run log and stop at m6's first exit criterion — the record exists,
the PR does not. The plan is not COMPLETE in that case; resume later at s10 with the
working tree intact (specs and workflow edits are still local).
