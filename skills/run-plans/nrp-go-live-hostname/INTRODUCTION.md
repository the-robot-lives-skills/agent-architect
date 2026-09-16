# nrp-go-live-hostname — Introduction

An executable run plan that takes a hostname from dark to live against the Noizu
cluster — explicit DNS, correct TLS, ArgoCD wiring applied by hand — with user gates on
every live-infra mutation and a durable go-live record at the end.

## What a run produces

- **`{runs_dir}/go-live-record.md`** — the go-live record: zone/A-record state, TLS
  decision and cert state, ArgoCD repository-secret and Application state, verification
  outputs, the Terraform drift-reconciliation pointer, and monorepo handoff notes.
- **`{runs_dir}/tls-decision.txt`** — one-line TLS decision (wildcard source or
  per-domain cert path + Infisical section).
- The actual go-live: a proxied A record on the right Cloudflare account, cert material
  in `.secrets/tls/` + Infisical (when minted), and an ArgoCD Application + repository
  secret serving the hostname.

## What a run needs (inputs)

| Input | Required | Purpose |
|---|---|---|
| `hostname` | yes | full hostname to light up (e.g. `acme.noizu.com`) |
| `app_name` | yes | ArgoCD Application name (infra namespace) that should serve it |
| `monorepo_root` | yes | trl-infra checkout — the `terraform/cloudflare` tree lives there |
| `cluster_ip` | no (default `208.64.36.79`) | cluster edge IP for the A record |
| `tls_source` | no (default auto) | wildcard reuse for `*.noizu.com`, else per-domain CF origin cert |
| `content_marker` | no | text expected in the live page once up |

## Preconditions

- `dig`, `curl`, `kubectl` (kubeconfig `~/.kube/noizu/config`, context `noizu`),
  `openssl`, `jq` on PATH — preflight blocks otherwise. `terragrunt` is advisory only.
- Run from a **scratch/work directory**; artifacts land under `{runs_dir}` there.
- The target app is **already deployed and released** — this plan lights up a hostname,
  it does not deploy an app (see `nrp-release-promote` for the release lane).
- Cloudflare API tokens come from the monorepo env (`TF_VAR_noizu_cloudflare_api_token`
  / `TF_VAR_trl_cloudflare_api_token`) or the user drives the dashboard — record creation
  is user-gated either way.

## The consent rules

Every live-infra mutation is human-gated: DNS record creation (s3), cert minting (s4),
and both kubectl hops — repository secret (s5) and Application/ingress apply (s6).
Everything else (preflight, dig/curl/openssl checks, record writing) runs unattended.
The A record is created out-of-band of Terraform by design; the plan records the drift
and the reconciliation pointer rather than hiding it.

## Related

- Manifest schema: **run-planner** (`references/plan-manifest-spec.md`)
- Release lane for the backing app: **nrp-release-promote**
- Cutover/incident runbook: monorepo `docs/runbook-domain-cutover.md`
