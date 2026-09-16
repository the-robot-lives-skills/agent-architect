---
name: nrp-ci-pipeline
description: Executable run plan auditing and repairing a slow, broken, or absent CI pipeline — measured baseline inventory, build/cache fixes validated by before/after timings and quoted cache-hit evidence, smoke-tier PR lane with async full regression, and the house deploy gate (sha-tagged push → CI-bot chart bump → ArgoCD) verified from CI history, ending in a report with a wall-clock budget verdict. Changes land as working-tree modifications for the user to PR. Use when a pipeline is slow, red, missing, or "I pushed but nothing deployed".
---

# nrp-ci-pipeline

Takes a pipeline from "slow / broken / absent" to audited, cached, parallelized,
tiered, and deploy-gated — with measured evidence at every gate. The manifest
(`plan.yaml`, `noizu.run-plan/v1`) is normative; this file orients.

## The doctrine (30 seconds)

1. **Measure first.** Baseline job durations and cache state from real runs (s1–s2);
   known fleet failure modes get checked before novel theories.
2. **Fix the critical path, not the vibe.** Lockfile-gated layering, scoped GHA/buildx
   caches, parallel jobs from t=0, cross-arch binplace builds (s3) — validated by
   before/after timings and quoted cache lines (s4, user-gated: triggers live CI).
3. **Tier the tests, not the confidence.** Hermetic smoke tier gates pushes; full
   regression runs nightly/dispatch with its own concurrency group (s5).
4. **Git is the release path.** Verify the deploy shape — sha-tagged push → CI-bot
   `[skip ci]` chart bump → ArgoCD auto-sync — from history or statically. The runner
   never merges, never pushes to develop/main, never hand-edits chart tags (s6).
5. **Close with a verdict.** Budget (default 10m) met or residual-with-next-lever;
   all changes left uncommitted for the user's PR; handoff to nrp-release-promote (s7).

> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).

## Milestones

| # | Gate | Evidence |
|---|------|----------|
| m1 | Baseline audit | pipeline-audit.md with job inventory, cache state, quoted symptom evidence |
| m2 | Build & cache fixes | working-tree changes + post-fix timings + cache-evidence.md |
| m3 | Test tiering | `--exclude` tier filter in push lane; regression on schedule/dispatch |
| m4 | Deploy gate | deploy-gate-evidence.md (historical or static); `needs:` gate before push |
| m5 | Report & guard | pipeline-report.md with `budget_verdict:`; changes uncommitted |

## Standing rules this plan encodes

- **Billing-class failures stop the plan** (s2): no file edit repairs an org spending
  cap — report and wait (fleet precedent: the 2026-08 outage where push-to-main
  silently stopped deploying).
- **The runner ships nothing**: everything lands as uncommitted working-tree changes;
  CI-run triggers require explicit user approval (s4 gate); live deploys are
  nrp-release-promote's job.
