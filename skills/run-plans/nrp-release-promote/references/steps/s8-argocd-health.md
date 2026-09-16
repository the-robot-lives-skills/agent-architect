# s8 — Verify ArgoCD Synced and Healthy

Pure verification until a failure needs triage. Apps live in namespace `infra`;
kubeconfig `~/.kube/noizu/config`, context `noizu`. App name: `{inputs.argocd_app}` or
the `{inputs.repo_name}` slug when unset — confirm the real name against
`argocd/apps/<app>.yaml` in the monorepo if the probe 404s.

## The probes (both must pass)

```
app="<app name>"
kubectl --kubeconfig ~/.kube/noizu/config --context noizu get application "$app" -n infra -o json \
  | jq -e '.status.sync.status == "Synced" and .status.health.status == "Healthy"'

kubectl --kubeconfig ~/.kube/noizu/config --context noizu get application "$app" -n infra -o json \
  | jq -r '.status.sync.revision'
git -C {inputs.repo_path} rev-parse origin/main    # must equal the revision above
```

The revision check catches the stale-look trap: `Synced` against an OLD revision means
Argo has not yet seen the chart bump — wait (auto-sync polls; refresh=hard via the API
is an acceptable nudge for a merely-stale cache) and re-probe.

## If sync fails — triage order (from fleet history)

1. **Read the conditions**: `kubectl get application "$app" -n infra -o json | jq
   '.status.conditions'`. Distinguish sync errors from health degradation.
2. **Per-revision auto-sync guard** (the classic bite — took tracktimo.com down ~60
   min on 2026-09-07): after a failed sync attempt to a revision, auto-sync logs
   "Skipping auto-sync: failed previous sync attempt to [rev] and will not retry".
   `refresh=hard` does NOT clear this. Only a NEW revision or a manual sync does:
   ```
   kubectl --kubeconfig ~/.kube/noizu/config --context noizu patch application "$app" -n infra \
     --type merge -p '{"operation":{"initiatedBy":{"username":"release-promote"},"sync":{"revision":"<bump sha>","prune":true}}}'
   ```
   (or the ArgoCD REST API via port-forward `svc/argocd-server` 8080; the `argocd` CLI
   `--core` mode does NOT work on this cluster).
3. **Stale/running sync op pinned to an old revision**: a chart bump landing mid-op is
   invisible to it. Terminate the op, delete failed hook Jobs (they are immutable and
   pin the old image), then trigger a fresh sync.
4. **Health degraded / Progressing forever**: check pods in the app namespace
   (`kubectl get pods -n apps -l app.kubernetes.io/instance=<release>`), rollout status,
   and recent events — typically image pull, probe, or admission-webhook rejections.
   nginx admission-webhook denials during overlapping host moves are correct behavior,
   not a controller bug.
5. **Do not** hand-edit chart values or `helm-upgrade` to "help" the sync — ArgoCD
   selfHeal reverts it and you are now fighting the controller.

## Fallback (kubernetes-engineer absent)

Follow this guide verbatim — it IS the runbook distilled from the argocd-per-revision
incident. Log the skill degradation. If triage exceeds what is written here, stop at m5,
record the app status and conditions JSON in the run log, and escalate to the user.

## Ephemeral states — wait, do not fail fast

After the bump lands, Synced→Healthy takes roll-out time. Poll on a 15-30s cadence for
up to ~10 minutes before treating either probe as failed; a genuinely stuck app stops
moving between two polls a minute apart.
