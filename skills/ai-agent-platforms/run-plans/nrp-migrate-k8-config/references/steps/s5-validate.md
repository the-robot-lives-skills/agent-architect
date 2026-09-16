# s5 — Validate against the legacy sources and k8-lib's expectations

Upstream: the command's **Step 6 (Verify)**, promoted to a gated milestone with the
counts as hard exit criteria. All checks run against the scratch masters
(`{runs_dir}/generated/`) — in real runs s4 already proved the placed copies are
byte-identical, so validating the masters validates the deliverable.

## Mechanical checks (each is an m3 gate with a verify one-liner)

1. **YAML parses** — `yq eval '.' <file> > /dev/null` for both generated files (the
   runbook's own verify). If yq is missing, the run blocked at preflight — do not
   silently substitute an eyeball check.
2. **k8-lib anchor** — `head -5 k8-util-config.yaml | grep 'apiVersion: k8-lib/'`.
   This mirrors the acceptance check in `config-resolver.sh` (Portfolio/Utilities/
   share/k8-lib): a config whose first five lines don't carry the apiVersion is not
   accepted as a k8-lib config at all.
3. **Secrets pointer** — `yq eval '.secrets_file'` is exactly `.k8-secrets.yaml`.
4. **Secret separation** — no `account_id:`, `client_id:`, `client_secret:`, or
   `registry_user:` key anywhere in k8-util-config.yaml. (Note: `terraform.import_user`
   IS a legitimate config key per the runbook's rule 8 — do not add it to the leak
   list.) The committed config must be safe for git.
5. **Count parity, three ways** (the runbook's step-6 counts, as equality asserts):
   - `yq eval '.namespace_overrides | keys | length'` == non-comment lines of
     `namespaces.conf` (`grep -cvE '^[[:space:]]*(#|$)'`)
   - `yq eval '.timeout_overrides | keys | length'` == non-comment lines of
     `timeout-overrides.conf`
   - `yq eval '.tiers | length'` == `yq eval '.tiers | length'` on `tiers.yaml`
6. **Secrets sections present** — `aws:`, `infisical:`, `helm:` all present as
   top-level keys of `.k8-secrets.yaml` (even where a value is an empty string).
7. **Paths relative** — no value under `paths` starts with `/`
   (`yq eval '.paths[]' | grep '^/'` must find nothing).
8. **Legacy files untouched** — every class marked FOUND in inventory-report.md still
   exists at `{inputs.project_root}`. The gate loops over the report's FOUND rows;
   nothing may have been deleted.

A count-parity failure is a generation bug — route back: fix s2's conversion
(usually a comment/blank-line handling slip in rules 14–15) and regenerate; do not
"fix" it by hand-editing counts.

## Judgment checks (judge-checked in the m3 gate — inspect and quote)

- **Shape vs. k8-lib conventions** (kubernetes-engineer skill loads here): do
  `paths.helm_dir` / `paths.terraform_dir` / `paths.projects_dir` actually point at
  directories that exist and contain what their names claim? Does the `tiers` array
  preserve `.tiers[].charts[]` structure rather than flattening it? Quote the paths
  and one tier's chart list as evidence.
- **Empty credential values** in `.k8-secrets.yaml` each carry a comment naming the
  env var to set — list each empty value and its comment.
- **Unmigrated values** — any `K8_*` variable in `config.env` that matched no rule
  (or a non-`K8_*` export the user might have expected to migrate) is a candidate for
  the record's Unmigrated Values section; list it with the reason.

## Loaded skill

`kubernetes-engineer` (advisory) supplies the k8-lib platform-convention judgment
above. Without it, the bullet list in this guide is the checklist — follow it verbatim
and log the degradation.

## Done when

Every m3 exit criterion passes — the step's `done_when` one-liner asserts the full
mechanical set; the judge items are quoted into the run log.
