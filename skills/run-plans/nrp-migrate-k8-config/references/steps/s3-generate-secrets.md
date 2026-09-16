# s3 — Generate .k8-secrets.yaml (credential split)

Upstream: the command's **Step 4**. Generate wholesale to
`{runs_dir}/generated/.k8-secrets.yaml` in every run mode; placement happens in s4.

## 1. Extract the credentials

Pull credential values from `config.env` and, if present per the s1 inventory,
`.envrc`, into exactly this shape:

```yaml
aws:
  account_id: "<from K8_AWS_ACCOUNT_ID>"
infisical:
  client_id: "<from K8_INFISICAL_CLIENT_ID or OPERATOR_CLIENT_ID>"
  client_secret: "<from K8_INFISICAL_CLIENT_SECRET or OPERATOR_CLIENT_SECRET>"
helm:
  registry_user: "<from K8_HELM_REGISTRY_USER>"
```

The three top-level keys (`aws`, `infisical`, `helm`) must all be present — the m3
gate greps for them even when a value is empty.

## 2. Env-referenced values

If a value references an env var rather than resolving to a literal (e.g.
`${OPERATOR_CLIENT_ID}` in `.envrc`), leave the value as an **empty string** with a
comment naming the env var to set:

```yaml
infisical:
  client_id: ""   # set OPERATOR_CLIENT_ID in the environment
```

The m4 record lists every empty value + its comment (judge-checked — the runner
reads the file and quotes them as evidence).

## 3. Secret handling — non-negotiable

- Secret values are **never echoed** into the run log, `inventory-report.md`, or the
  migration record — the file itself is the only place they live.
- No `set -x`, no command echoes that would print an extracted value.
- This file must land in `.gitignore` before it ever sits in a committed tree — s4
  guards that; in dry runs it lives only under `runs/`.

## Done when

`{runs_dir}/generated/.k8-secrets.yaml` exists, is non-empty, parses under yq, and
carries all three sections (`aws:`, `infisical:`, `helm:`).
