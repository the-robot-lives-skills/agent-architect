# nrp-migrate-k8-config — Introduction

An executable run plan that converts a project's legacy DevOps configuration files
into the unified `k8-util-config.yaml` + `.k8-secrets.yaml` format k8-lib tools
consume — with secrets split into the gitignored file, counts validated against the
legacy sources, and a dry-run default so nothing touches the project tree without
explicit consent. Promoted verbatim from the NoizuPromptLingo `migrate-k8-config`
command, which is the upstream authority for every rule here.

## What a run produces

- **`{runs_dir}/inventory-report.md`** — the five legacy file classes, each FOUND or
  MISSING with counts and notes.
- **`{runs_dir}/generated/k8-util-config.yaml`** — the generated k8-lib config
  (scratch master; in real runs byte-identical to the placed file).
- **`{runs_dir}/generated/.k8-secrets.yaml`** — the credential split
  (aws.account_id, infisical.client_id/client_secret, helm.registry_user).
- **`{inputs.output_dir}/k8-util-config.yaml` + `.k8-secrets.yaml`** — placed copies,
  dry_run=false runs only, after user confirmation.
- **`{runs_dir}/migration-record.md`** — six-section record ending in
  `Verdict: DRY-RUN COMPLETE` / `Verdict: MIGRATED` / `Verdict: ESCALATED`.
- The actual thing: a migrated config that k8-lib accepts, with the legacy files left
  intact as fallback until a live `helm-upgrade --list` verifies it.

## What a run needs (inputs)

| Input | Required | Purpose |
|---|---|---|
| `project_root` | yes | absolute path to the project root — the directory containing `.git` and the legacy files |
| `output_dir` | no (default `.`) | where a dry_run=false run places the generated files; for a normal migration this is the project root |
| `dry_run` | no (default `true`) | exactly `true` or `false`; true = scratch-only, false = user-confirmed placement into the output dir |

## Preconditions

- `yq` (mikefarah v4) on PATH — required; every validation gate uses `yq eval`
  syntax. `kubectl` is declared but advisory (no gate uses it).
- The legacy files live at the project root: `config.env`, `tiers.yaml`,
  `namespaces.conf`, `timeout-overrides.conf` (required per the runbook — a missing
  one needs an explicit user waiver to proceed), `.envrc` (optional).
- Nothing needs cluster access: the whole run is file-level. The post-migration smoke
  (`helm-upgrade --config ./k8-util-config.yaml --list`) is the user's next step.

## The consent rules

Dry runs (the default) write nothing outside `runs/`. A `dry_run=false` run places
two files into the output dir and appends `.k8-secrets.yaml` to the project's
`.gitignore` — gated behind `confirmation: user` on the placement step. The runner
commits nothing, deletes nothing, and never echoes a secret value; the secrets file
itself is the only place credentials live.

## Related

- Manifest schema: **run-planner** (`references/plan-manifest-spec.md`)
- Upstream command (source of every rule):
  `Portfolio/Apps/AI/NoizuPromptLingo/commands/migrate-k8-config.md`
- k8-lib (config consumer / apiVersion anchor):
  `Portfolio/Utilities/share/k8-lib`
