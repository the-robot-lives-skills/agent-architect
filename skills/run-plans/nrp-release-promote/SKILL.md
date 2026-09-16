---
name: nrp-release-promote
description: Executable run plan promoting a portfolio product repo from develop to a released deploy — squash-merge the target into develop, cut the user-gated develop→main release PR (regular merge commit, never squash), verify the CI lane built and chart-bumped the release sha, confirm ArgoCD Synced/Healthy, and leave a release record. Use when releasing/promoting/shipping a product to production, or when asked to "publish by merging into main".
---

# nrp-release-promote

Promotes a portfolio product from `develop` to a live deploy, gate by gate, with
evidence at every hop. The manifest (`plan.yaml`, `noizu.run-plan/v1`) is normative —
this file orients; the runner executes from the manifest.

## The release lane (30 seconds)

1. Feature/bug branches PR into **`develop`** (squash-merge).
2. **`develop` → `main`** is THE release hop: a manually merged PR using a **regular
   merge commit — never squash**. This hop is always human-gated; this plan stops and
   waits for explicit user authorization at that step (s6).
3. GitHub Actions builds `sha-<7>` images from the `main` push and **CI itself** commits
   the helm chart tag bump (`[skip ci]`). Humans never touch chart tags for a release.
4. ArgoCD auto-syncs (Application `targetRevision: main`) and the cluster rolls.
5. Optionally, the monorepo submodule gitlink is bumped — that updates checkouts, it
   does **not** deploy anything.

> For the lane in depth, see **references/release-lane.md**.
> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).

## Milestones

| # | Gate | Evidence |
|---|------|----------|
| m1 | Preflight & branch state | clean tree, target reachable from origin/develop, CI green |
| m2 | Target landed on develop | merged squash PR (or already HEAD) + CI green |
| m3 | Release PR merged (USER GATE) | two-parent merge commit sha recorded, on origin/main |
| m4 | CI image + chart bump | `[skip ci]` bump commit on main pinning the release sha |
| m5 | Deploy verified | ArgoCD Synced+Healthy at the chart-bump revision; smoke curl |
| m6 | Gitlink + release record | record with sha/PR/tag/deploy/smoke; optional gitlink bump |

## Standing rules this plan encodes

- The develop→main merge is **never automated** — no bots, no auto-promote. In-chat
  authorization ("publish by merging into main once done") is sufficient; otherwise the
  user merges. If the auto-mode classifier denies the merge, fresh post-denial user
  consent in the executing session is required (see s6 guide).
- Deploys are git-driven: no `helm-upgrade`, no `deploy-service`, no hand-edited chart
  tags — CI owns image tags, ArgoCD owns the release.
