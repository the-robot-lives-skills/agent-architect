---
name: nrp-migrate-k8-config
description: Executable run plan migrating a project's legacy k8s DevOps config (config.env, tiers.yaml, namespaces.conf, timeout-overrides.conf, optional .envrc) into the unified k8-util-config.yaml + .k8-secrets.yaml format k8-lib tools consume — secrets split into the gitignored file, count parity validated against the legacy sources, anchored to k8-lib's config-resolver apiVersion check, dry-run by default with user-gated placement. Promoted verbatim from the NoizuPromptLingo migrate-k8-config command.
---

# nrp-migrate-k8-config

Converts a project's legacy DevOps configuration into the unified
`k8-util-config.yaml` + `.k8-secrets.yaml` format used by k8-lib tools — with the
runbook's rules enforced as gates rather than prose. The manifest (`plan.yaml`,
`noizu.run-plan/v1`) is normative — this file orients; the runner executes from the
manifest.

## Upstream authority

This plan is a **promotion** of the NoizuPromptLingo command
`commands/migrate-k8-config.md` (repo:
`Portfolio/Apps/AI/NoizuPromptLingo`) — that command is already a step-exact runbook
("Follow these steps exactly"), and this plan mirrors its sequence step for step: its
file inventory table became M1's gate, its fifteen generation rules became s2's guide,
its credential split became s3, its `.gitignore` rule became s4, its verify counts
became M3's exit criteria, and its report became M4's migration record. A deviation
from the upstream command is a plan bug — note drift in the record's Deltas section.

## The run shape (30 seconds)

1. **Inventory** — classify the five legacy file classes at the project root (the dir
   containing `.git`): each FOUND or MISSING with counts; a missing *required* class
   proceeds only with an explicit user waiver (the runbook says "note it and proceed" —
   this plan refuses to make that call silently).
2. **Generate** — `k8-util-config.yaml` per the runbook's fifteen rules (apiVersion,
   secrets_file pointer, relative paths, no secrets in the committed config) and
   `.k8-secrets.yaml` from the credential extraction (aws.account_id,
   infisical.client_id/secret, helm.registry_user; env-referenced values become empty
   strings with a naming comment).
3. **Place or don't** — `dry_run` defaults **true**: everything lands in the run's
   scratch dir and the project tree is untouched. `dry_run=false` places both files
   into the output dir and guards `.k8-secrets.yaml` in `.gitignore` — behind
   `confirmation: user`.
4. **Validate** — both files parse under yq; the config carries `apiVersion: k8-lib/`
   in its first five lines (the exact check k8-lib's `config-resolver.sh` applies);
   namespace/timeout/tiers counts match the legacy sources; no secret key leaks into
   the committed config; all `paths` are relative; every FOUND legacy file still exists.
5. **Record** — a six-section migration record ending in
   `Verdict: DRY-RUN COMPLETE | MIGRATED | ESCALATED`, with unmigrated values + reasons
   and the go-live next step (`helm-upgrade --config ./k8-util-config.yaml --list`).

## Standing rules this plan encodes

- **Never put secrets in `k8-util-config.yaml`** — it will be committed to git. The
  leak check is a hard gate, not advice.
- **All paths relative to the config file's directory.**
- **Never delete the legacy files** — they remain the fallback until the new config is
  verified against a live `helm-upgrade --list`. Verified per-run by the m3 gate.
- **Dry-run is the default posture.** A run writes outside `runs/` only when the user
  answered `dry_run=false` *and* approved the placement step.
- **Secret values never appear in the run log or any record** — the secrets file is
  the only place they live.
- **The runner commits nothing** — real runs leave changes uncommitted in the working
  tree for the user to review and land.

> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).
> Upstream command: `Portfolio/Apps/AI/NoizuPromptLingo/commands/migrate-k8-config.md`.
> k8-lib anchor: `Portfolio/Utilities/share/k8-lib/bin/config-resolver.sh` (accepts a
> config whose first 5 lines match `apiVersion: k8-lib/`); the example files the
> upstream command cites (`k8-util-config.yaml.example`, `.k8-secrets.yaml.example`)
> are not present in the current utilities checkout — the guides fall back to the
> command's inline rules when they are absent.
