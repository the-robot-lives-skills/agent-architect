# nrp-release-promote — Introduction

An executable run plan that takes a portfolio product repo from "ready on `develop`" to
"released and verified in production" with evidence-backed gates at every hop, and
leaves a durable release record behind.

## What a run produces

- **`releases/<repo-name>/release-notes.md`** — draft release notes (grouped merged-PR
  summary) used as the release PR body.
- **`releases/<repo-name>/release-record.md`** — the final record: release merge sha,
  PR URL, chart tag, ArgoCD sync/health result, smoke outcome.
- The actual release: a regular-merge-commit PR `develop → main`, a CI-built
  `sha-<7>` image, a CI-authored chart tag bump, and an ArgoCD sync to the new image.

## What a run needs (inputs)

| Input | Required | Purpose |
|---|---|---|
| `repo_path` | yes | absolute path to the product repo checkout (submodule) |
| `repo_name` | yes | short slug — artifact paths, default ArgoCD app name |
| `target` | no (default `origin/develop`) | branch/SHA to release |
| `release_notes_pref` | no | style for the release notes draft |
| `argocd_app` | no | ArgoCD Application name if it differs from the slug |
| `smoke_url` / `smoke_marker` | no | optional post-deploy curl verification |
| `monorepo_root` | no | trl-infra checkout to bump the submodule gitlink |

## Preconditions

- `git`, `gh` (authenticated), `jq`, `kubectl` (kubeconfig `~/.kube/noizu/config`,
  context `noizu`), `curl` on PATH — preflight blocks otherwise.
- Run from a **scratch/work directory**, not from inside the product repo.
- The product repo uses the fleet CI/CD lane (GitHub Actions sha-tagged builds + chart
  bump + ArgoCD auto-sync). Monorepo-native exceptions (path-filtered workflows) are out
  of scope — abort at m1 if the repo's `.github/workflows/ci.yml` does not show the
  lane shape.

## The one hard consent rule

Everything in this plan runs unattended **except the develop→main merge**. That hop is
always human-gated: the runner waits for the user to merge the release PR themselves or
to give explicit in-chat authorization. This is standing policy, not a courtesy.

## Related

- Lane reference: `references/release-lane.md`
- Manifest schema: **run-planner** (`references/plan-manifest-spec.md`)
