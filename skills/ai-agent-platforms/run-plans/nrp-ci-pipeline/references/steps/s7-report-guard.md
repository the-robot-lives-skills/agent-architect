# s7 — Final report, budget verdict, regression guard, handoff

Goal: close the run with `{runs_dir}/pipeline-report.md` — the artifact a stakeholder
reads, and the PR-ready summary for the user.

## Required report skeleton (gates grep the headers and the verdict line)

```markdown
# CI pipeline report — <repo> (<date>)
## Summary            — symptom, root cause, what was changed (file list)
## Before/After       — baseline vs post-fix critical-path totals, per-job deltas, evidence source (CI run ids or local buildx)
## Budget verdict     — measured post-fix PR-lane total vs the {inputs.wall_clock_budget} budget
budget_verdict: met | residual — <one sentence naming the number and, if residual, the cause and the next lever (e.g. nightly tier still 22m; lever = fixture slimming)>
## Changes for PR     — every modified/added file with a one-line why; suggested PR title + target branch (develop)
## Regression guard   — concurrency groups, async-tier disposition, what to watch
## Handoff            — nrp-release-promote for the first real release through the lane
```

The `budget_verdict:` line must sit at line start (the m5 gate greps `^budget_verdict:`).
Label the measuring environment (CI-class vs workstation-class from s4 path B) next to
the number — a local-buildx timing claiming the CI budget without that label is dishonest.

## Regression guard

- Push lane has a concurrency group (`ci-${{ github.ref }}`, cancel-in-progress) — or
  the report states why one is unnecessary for a single-workflow repo (the m5 gate
  accepts either).
- Async tier: own concurrency group, cron off `:00`, never `continue-on-error` on the
  push path.
- Watch-item doctrine (fleet precedent): if a slimmed suite runs *slower* than its
  unslimmed baseline, suspect a cache miss before blaming the exclusions (BOE's
  test-backend ran 33m once right after slimming — the cache-hit line was the tell).

## Handoff mechanics

- All changes stay **uncommitted** in `{inputs.repo_path}` — the user reviews the
  `## Changes for PR` section, commits, and PRs into `develop`. First release through
  the repaired lane = **nrp-release-promote** (it owns the user-gated develop→main
  merge, the sha-flow verification, and the ArgoCD checks this plan only verified
  statically).
- Confirm the preflight note about pre-existing working-tree changes: the report's
  file list must be the runner's changes only.
- Final run-log check: baseline + post-fix timings, cache lines, and deploy-gate chain
  are all quoted. Evidence, not intentions.
