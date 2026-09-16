# Release lane — images, charts, ArgoCD (domain reference)

The fleet release path for portfolio product repos (submodules under `Portfolio/`).
Normative source: monorepo `docs/arch/deployment.md`. This page restates what the plan's
gates assume so steps and fallbacks stay self-contained.

## The path

```
PR → develop (squash-merge)
develop → main PR (regular merge commit — NEVER squash, ALWAYS human-gated)
  └─ git push origin main
       └─ GitHub Actions (.github/workflows/ci.yml)
            ├─ builds linux/amd64 images tagged sha-<7 of the merge commit>
            ├─ pushes them to ops.noizu.com
            └─ commits the helm values.yaml tag bump with [skip ci] and pushes to main
                 └─ ArgoCD Application (argocd/apps/<app>.yaml, targetRevision: main)
                      └─ auto-sync → k8s rolls to the new image
```

## What humans never do on this lane

- Hand-edit `helm/*/values.yaml` image tags for a release — CI owns tags.
- `helm-upgrade --include <app>` — ArgoCD selfHeal reverts it.
- `deploy-service` / `docker-build --push` as a ship path.
- Automate the develop→main merge (no promote bots). The merge is manual or executed
  under explicit in-chat authorization; standing policy since 2026-09-07.
- Push a non-`main` branch and expect production to move — Argo tracks `main`.

## Reading the lane mechanically

- **PR legs vs main legs**: on a PR, CI runs tests/build but never pushes images or
  bumps charts. Only pushes to `main` run the push+bump jobs. So "CI green on develop"
  proves the merge gate passed; the image+chart legs only exist after the release merge.
- **`gh run list --branch <b> --limit N --json conclusion,headSha`**: `conclusion` is
  `success`/`failure`/…; `headSha` is the full 40-char commit the run executed. A
  "green on HEAD" check must match `headSha` to the ref's tip, not just see a green run
  somewhere in history.
- **Chart bump commit**: lands on top of the release merge commit, so `origin/main`
  tip = bump commit and `origin/main^` = the merge commit. Its subject carries
  `[skip ci]` (or "bump") — that is how m4's first gate identifies it.
- **Image tag**: `sha-` + first 7 chars of the merge commit sha, set in
  `helm/<release>/values.yaml` (pathspec `helm` in git grep covers vendor variations).

## ArgoCD specifics (see also s8 guide)

- Applications live in namespace `infra`; kubeconfig `~/.kube/noizu/config`, context
  `noizu`. Inspect with `kubectl get application <app> -n infra -o json`.
- Auto-sync is `automated: {prune: true, selfHeal: true}` on the fleet — do not
  hand-sync over drift you have not diffed; selfHeal forces live→chart and prune
  deletes live resources the chart does not declare.
- **Per-revision guard**: after a failed sync attempt to a revision, auto-sync logs
  "will not retry" for that revision; `refresh=hard` does NOT clear it. Only a manual
  sync or a NEW revision does. A running sync op is pinned to the revision it started
  with — a chart bump landing mid-op is invisible to it. Remedy: terminate the op,
  delete any failed immutable hook Jobs, then a fresh sync.
- `argocd` CLI `--core` mode fails on this cluster ("configmap argocd-cm not found");
  use kubectl against the Application CR, or the REST API via port-forward
  `svc/argocd-server` 8080 with the admin token if deeper triage is needed.
- `argocd/apps/*.yaml` are NOT GitOps-reconciled — edits require manual
  `kubectl apply`. Irrelevant to a normal release (the Application spec does not
  change), but relevant if the release also flips sync policy.

## Monorepo gitlink

Bumping the submodule pointer in trl-infra (`git add <submodule-path>` + commit on
`main`) keeps monorepo checkouts pinned to the release. It does NOT deploy anything —
the release already happened via the product repo's `main`. Monorepo commits go
directly on `main` (no feature branches at the monorepo root).
