# s6 — Apply the Application manifest and ingress host (USER GATE)

`confirmation: user` — `kubectl apply` against the live cluster. Wait for approval.

## The manual-apply rule

The Application manifests in `argocd/apps/*.yaml` are **not GitOps-reconciled** — there
is no app-of-apps, no ApplicationSet, and Terraform only provisions the ArgoCD helm
release itself. Committing a yaml edit has zero live effect until someone runs
`kubectl apply` (confirmed 2026-08-12 via managedFields: `kubectl-client-side-apply`
owner). The repo file is source-of-truth by convention only.

```bash
kubectl --kubeconfig ~/.kube/noizu/config --context noizu apply -f \
  {inputs.monorepo_root}/argocd/apps/<app>.yaml
kubectl --kubeconfig ~/.kube/noizu/config --context noizu get application {inputs.app_name} -n infra \
  -o jsonpath='{.spec.syncPolicy}{"\n"}'
```

## What must be true in the wiring

1. **Application spec** — `spec.source.repoURL` matches the repository secret from s5;
   `targetRevision` points at the release branch per the app's lane (usually `main`).
2. **Ingress host** — the app's chart/manifest must serve `{inputs.hostname}`: the
   ingress `spec.rules[].host` equals the hostname and TLS references the cert secret
   from s4 (wildcard secret name, or the per-domain secret synced from Infisical). If
   the chart takes the hostname via values, that values change lands through the app's
   own repo/PR flow — record it as a handoff note if it cannot land in this session;
   do not hand-edit chart output in-cluster.
3. **Existing app, new host?** If `{inputs.app_name}` already exists and this run adds
   a second hostname to it, edit its manifest/values rather than applying a duplicate
   Application — duplicate ownership of one app is a conflict, not redundancy.

## Cutover ordering (only when replacing an owner)

If the hostname previously belonged to another app, follow
`docs/runbook-domain-cutover.md` **exactly**: retire the owning app first, verify the
prune landed (`kubectl get ingress -A | grep <host>` returns NOTHING), only then sync
the claiming app. Two apps claiming one ingress host is what breaks. An ingress-nginx
webhook denial during an overlap window is the webhook doing its job — treat it as a
signal the ordering was violated, not as infra flakiness.

## Per-revision auto-sync guard

A failed sync pins the app: "Skipping auto-sync: failed previous sync attempt to
<revision>". A hard refresh does NOT clear it — a manual
`argocd app sync <app> --prune` or a new revision is the unstick. Check for this before
concluding the wiring is broken.

## Done

The Application exists in `infra`, and `kubectl get ingress -A | grep
{inputs.hostname}` shows a route whose backend names the app's service (quote that
line in the run log — the m4 gate asks for it).
