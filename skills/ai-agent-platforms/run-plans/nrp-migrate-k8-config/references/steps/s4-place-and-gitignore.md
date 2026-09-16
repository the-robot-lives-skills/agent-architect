# s4 — Place into the project (dry_run=false) or record the would-be placement

Upstream: the command's **Step 5 (Update .gitignore)** plus the placement implied by
"Create … at the project root". This step carries `confirmation: user` — the runner
waits for explicit approval before executing, in **both** modes:

- **dry_run=true** — the confirmation covers proceeding scratch-only: nothing will be
  written outside `{runs_dir}`. Show the user the scratch paths and the exact
  placement that *would* happen.
- **dry_run=false** — the confirmation authorizes real writes: two files into
  `{inputs.output_dir}` plus a `.gitignore` edit at `{inputs.project_root}`.

## dry_run=true — record, don't touch

Write nothing outside `{runs_dir}`. Record the would-be placement in the run log:
source scratch paths → destination paths, and the `.gitignore` line that would be
added. The s4 gate passes vacuously (its check is conditioned on
`[ "{inputs.dry_run}" = "false" ]`).

## dry_run=false — place

1. `mkdir -p {inputs.output_dir}` (when it differs from an existing directory).
2. Copy both scratch masters into place:
   - `{runs_dir}/generated/k8-util-config.yaml` → `{inputs.output_dir}/k8-util-config.yaml`
   - `{runs_dir}/generated/.k8-secrets.yaml` → `{inputs.output_dir}/.k8-secrets.yaml`
3. **Guard `.gitignore`** (the command's Step 5): add `.k8-secrets.yaml` to
   `{inputs.project_root}/.gitignore` **if not already present** — check
   `grep -qxF '.k8-secrets.yaml'` before appending. The guard is what makes this step
   honestly re-executable.

## Idempotence note

This step re-executes safely: placement is a copy-overwrite from the scratch masters
(converges), and the `.gitignore` append is guarded (check-then-add). Overwriting a
pre-existing user-edited `k8-util-config.yaml` at the destination is the one hazard —
if the destination file exists and was NOT produced by this run, say so in the
confirmation prompt before overwriting.

## Standing rules

- The runner **commits nothing** — changes sit uncommitted in the working tree for
  the user to review and land. Say this in the confirmation prompt.
- Never delete the legacy files as part of placement (or ever — runbook Important).

## Done when

- dry_run=false: both files in `{inputs.output_dir}` byte-identical to the scratch
  masters (`cmp -s`), and `.k8-secrets.yaml` present in `{inputs.project_root}/.gitignore`
- dry_run=true: nothing outside `{runs_dir}` written; would-be placement in the run log
