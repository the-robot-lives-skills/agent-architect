# nrp-repo-hydrate — Introduction

An executable run plan that hydrates a portfolio app from the starter scaffolds —
tokens substituted, provisioning gated, provenance committed, drift audited, build
proven — with an optional Authentik OIDC lane that refuses to declare victory on
green pods.

## What a run produces

- **A hydrated app** at `{inputs.monorepo_root}/projects/{inputs.project_dir}/app`:
  scaffold-current backend + frontend, registered in `.infra-config.yaml`, with a
  committed `.base-hydration.yaml` provenance manifest and a clean drift audit.
- **`{runs_dir}/intake.md`** — collected worksheet answers and deployment decisions.
- **`{runs_dir}/drift-audit.md`** — every known scaffold defect PASS / FAIL / WAIVED.
- **`{runs_dir}/hydration-record.md`** — six-section record ending in handoffs.
- **`{runs_dir}/sso-wiring.txt`** (oidc lane) — one line per wired hop.
- On the oidc lane, the actual thing: a live app on https://{inputs.site} whose SSO
  passes the killer tests.

## What a run needs (inputs)

| Input | Required | Purpose |
|---|---|---|
| `monorepo_root` | yes | trl-infra checkout — owns `components/`, `projects/`, `.infra-config.yaml` |
| `project_dir` | yes | project dir / domain (e.g. `example.com`); target is `projects/<dir>/app` |
| `slug`, `module`, `app_name`, `tagline` | yes | scaffold substitution fields |
| `site` | yes | host the app serves; oidc killer tests run against `https://<site>` |
| `theme` | no (default `starter`) | scaffold theme |
| `scaffold` | no (default `start-app`) | `start-app` (Next.js) or `hologram-start-app` (Hologram) |
| `lane` | no (default `base`) | `base` = hydrate only; `oidc` = hydrate + wire + verify SSO |
| `sso_domains` | no | oidc lane `SSO_DOMAINS` policy (fail-closed: empty = nobody) |
| `authentik_slug` | no | oidc lane provider slug; derived from the app slug when empty |

## Preconditions

- `start-app-scaffold`, `git`, `jq`, `curl`, `mix`, `npm` on PATH (preflight blocks
  otherwise); `liquibase-shell` advisory. Elixir toolchain via mise/asdf; the MAIN
  checkout owns `deps/` + `_build/`.
- The target path must not exist — a collision is a stop, not an overwrite.
- Live-infra actions (provisioning `--execute`, Authentik writes, Infisical populate,
  release push) all wait for explicit user approval mid-run.
- The plan does NOT release or go live: base-lane COMPLETE hands to
  **nrp-release-promote**; a dark hostname hands to **nrp-go-live-hostname**.

## The consent rules

Everything touching shared infra is human-gated: DB/Valkey provisioning execution
(s3), the entire OIDC wiring chain (s7 — Authentik API PATCH, dc/Infisical writes,
Helm/ingress changes). Preflight, scaffolding into the local tree, audits, builds,
and record writing run unattended.

## Related

- Manifest schema: **run-planner** (`references/plan-manifest-spec.md`)
- Domain source: **app-hydrator** (`references/hydration-playbook.md`,
  `assets/drift-audit-checklist.md`, `references/authentik-oidc-playbook.md`)
- Release lane: **nrp-release-promote** · hostname lane: **nrp-go-live-hostname**
