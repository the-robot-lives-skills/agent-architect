# s1 — Inventory the pipeline and measure the baseline

Goal: a measured, not impressionistic, picture of the current pipeline, written to
`{runs_dir}/pipeline-audit.md`. "You cannot optimize what the logs don't measure."

## Procedure

1. **Enumerate workflows.** `find {inputs.repo_path}/.github/workflows -name '*.yml' -o -name '*.yaml'`.
   If the directory is missing or empty, that is itself the finding for symptom `absent` —
   record it and check whether CI is expected to live elsewhere (a parent monorepo
   workflow with path filters, e.g. monorepo-native apps). For the fleet product-repo
   shape, the expected lane is `.github/workflows/ci.yml`.
2. **Pull run history.** From `{inputs.repo_path}`:
   `gh run list --limit 15 --json databaseId,workflowName,conclusion,createdAt,updatedAt,headBranch`
   For symptom `broken`: pick the latest failing run and capture
   `gh run view <id> --log-failed` — quote the failing step name and the error line.
   For symptom `slow`: pull per-job durations from the latest successful run on the
   push/PR branch: `gh run view <id> --json jobs --jq '.jobs[] | {name, conclusion, startedAt, completedAt}'`.
   For symptom `absent`: durations are `n/a` — the baseline is zero.
3. **Inspect cache state** per scope, and record what exists — not what you assume:
   - GHA cache: `actions/cache` steps (keys, restore-keys) or buildx `cache-from/cache-to` (`type=gha`, scopes).
   - BuildKit cache mounts: `--mount=type=cache,id=…` in Dockerfiles — note whether IDs are
     static (cross-arch contamination risk) or suffixed with `${TARGETARCH}`.
   - Dependency caching in test jobs (mix `_build`/`deps`, npm cache) — present? keyed on lockfile?
4. **Identify the critical path.** Sum the sequential `needs:` chain for the push/PR lane
   and write the total as the **Baseline critical path** section. Compare it to the
   `{inputs.wall_clock_budget}` budget and state the delta in minutes.

## Required audit skeleton

Write `{runs_dir}/pipeline-audit.md` with exactly these top-level sections (gates grep
for them):

```markdown
# Pipeline audit — <repo> (<date>)
## Inventory            — workflow files found, their triggers, the lane shape
## Job inventory        — table: | job | workflow | duration | conclusion |  (per run inspected)
## Cache state          — per scope: mechanism, keys, last-run hit/miss
## Symptom              — class ({inputs.symptom}), evidence quotes (filled by s2)
## Baseline critical path — the sequential needs-chain total vs the {inputs.wall_clock_budget} budget
```

## House fleet reference shape (what "good" looks like)

`test-backend` + `test-web` + `build images` all start at t=0 (no `needs:` before the
gate); push job `needs:` the gate; sha-tagged push; CI-bot `bump-chart` `[skip ci]`
commit; ArgoCD auto-sync. PRs run tests+build+smoke only — never push or deploy.

> For the doctrine and worked fleet examples, see **devops-engineer**
> (`references/pipeline-tuning.md`, `references/worked-example-meetme-pipeline.md`).
