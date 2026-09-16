# s2 — Generate k8-util-config.yaml (the runbook's 15 rules)

Upstream: the command's **Steps 2–3** (read the schema template; generate the config),
promoted with its fifteen rules as the authority. Generate **wholesale** — the file is
rewritten from the legacy sources each time, never appended to. Write the master copy
to `{runs_dir}/generated/k8-util-config.yaml` in **every** run mode; placement into
the project happens in s4, never here.

## 1. Read the schema template

```
utilities/devops/k8-lib/k8-util-config.yaml.example
```

(relative to the utilities checkout — `Portfolio/Utilities/share/k8-lib/` in the
monorepo). Honest note: these example files are **not present in the current
utilities checkout**. When absent, derive the shape from the fifteen rules below plus
the k8-lib README, and note the fallback in the run log. Preserve comments from the
example template where helpful (runbook Important rule).

## 2. Generate per the fifteen rules

Create `k8-util-config.yaml` with exactly these rules:

1. **`apiVersion: k8-lib/v1`** at the top — k8-lib's `config-resolver.sh` accepts a
   config only when its **first five lines** match `apiVersion: k8-lib/`; put it on
   line 1.
2. **`secrets_file: .k8-secrets.yaml`** pointer.
3. **`paths`** section — compute relative paths from the config file's directory to:
   - `helm_dir`: where Helm charts live (usually `helm`)
   - `terraform_dir`: Terraform root (usually `terraform`)
   - `projects_dir`: where `project.yaml` files are discovered
4. **`aws`** section — from `config.env` `K8_AWS_PROFILE`, `K8_AWS_REGION`. Do NOT
   include `K8_AWS_ACCOUNT_ID` (goes in secrets).
5. **`docker`** section — from `K8_DOCKER_REGISTRY`.
6. **`kubernetes`** section — from `K8_NAMESPACE`, `K8_STAGING_NAMESPACE`,
   `K8_INFRA_NAMESPACE`.
7. **`infisical`** section — `host` and `project_id` only. `client_id`/`client_secret`
   go in the secrets file.
8. **`terraform`** section — from `K8_TF_STATE_BUCKET`, `K8_TF_KMS_ALIAS`,
   `K8_TF_LOCK_TABLE`, `K8_TF_IMPORT_USER`, `K8_TF_IMPORT_POLICY_NAME`.
9. **`helm`** section — `oci_registry` and `registry_host` only. `registry_user` goes
   in the secrets file.
10. **`preferences`** section — from `K8_DIFF_VIEWER`, `K8_ADMIN_EMAIL`,
    `K8_CREDENTIALS_LINK`.
11. **`database`** section — from `K8_DB_NAME`, `K8_DB_USER_PREFIX`,
    `K8_PGBOUNCER_HOST` (if present).
12. **`status_patterns`** section — from `K8_STATUS_*_PATTERN` variables (if present).
13. **`tiers`** section — copy the `.tiers` array from `tiers.yaml` **verbatim**.
14. **`namespace_overrides`** section — convert `namespaces.conf` KEY=VALUE lines to
    a YAML map (`infisical=infisical` → `infisical: infisical`). Skip comment lines
    (starting with `#`) and blank lines.
15. **`timeout_overrides`** section — convert `timeout-overrides.conf` the same way
    (`vllm=120m` → `vllm: 120m`).

## Standing rules while generating (runbook "Important")

- **NEVER put secrets in `k8-util-config.yaml`** — it will be committed to git. The
  m3 leak check greps for `account_id`, `client_id`, `client_secret`, and
  `registry_user` keys; any of them fails the run.
- **All paths relative** to the config file's directory — no leading `/`.
- Empty string values (`""`) are fine for optional fields.

## Done when

`{runs_dir}/generated/k8-util-config.yaml` exists, is non-empty, parses under
`yq eval '.' <file> > /dev/null`, starts with `apiVersion: k8-lib/v1`, and declares
`secrets_file: .k8-secrets.yaml`.
