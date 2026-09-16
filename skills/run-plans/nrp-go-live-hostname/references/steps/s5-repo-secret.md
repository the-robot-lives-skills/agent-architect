# s5 — Ensure the ArgoCD repository secret (3 keys) (USER GATE)

`confirmation: user` — creating/patching cluster secrets. Wait for approval.

## The 3-key rule

An ArgoCD repository `Secret` created with only the SSH key fails with an SSH agent
error. Every working repo secret carries **three** data keys: `sshPrivateKey`, `type:
git`, and `url`. Learned standing up pos.noizu.com (2026-08-12):

```bash
kubectl --kubeconfig ~/.kube/noizu/config --context noizu -n infra create secret generic repo-<slug> \
  --from-file=sshPrivateKey=<path-to-key> \
  --from-literal=type=git \
  --from-literal=url=git@github.com:<org>/<repo>.git \
  --type=Opaque \
  -l argocd.argoproj.io/secret-type=repository
```

## Check before creating

The app may already have a working repository secret (shared repos do). Derive the
secret from the Application, never from a hand-typed name:

```bash
K="kubectl --kubeconfig $HOME/.kube/noizu/config --context noizu"
url="$($K get application {inputs.app_name} -n infra -o jsonpath='{.spec.source.repoURL}')"
$K get secrets -n infra -l argocd.argoproj.io/secret-type=repository -o json \
  | jq -r --arg u "$url" '.items[] | select(.data.url == ($u | @base64)) | .metadata.name'
```

- Secret found with all three keys → nothing to do; record its name in the run log.
- Secret found missing keys → patch it (same three `--from-*` sources, `kubectl patch`
  or delete+recreate with approval), never leave a half-secret behind.
- No secret → create with the 3-key command above. The `sshPrivateKey` comes from the
  user or the deploy key already stored for the org — **never** print the key or log
  its contents; reference its source path only.

## Unrelated, but do not "fix" it here

`ops-registry-secret` already exists in the `apps` namespace (shared, used by
codefre.sh et al.) for image pulls — new apps just reference
`imagePullSecrets: [{name: ops-registry-secret}]` in their chart. Do not recreate it,
and do not conflate it with the repository secret this step cares about.

## Done

The m4 gate probe passes: a repository secret whose `url` matches the app's `repoURL`
carries all three keys. Record the secret name in the run log for the s8 record.
