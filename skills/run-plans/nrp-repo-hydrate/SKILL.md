---
name: nrp-repo-hydrate
description: Executable run plan hydrating a portfolio app from the start-app / hologram-start-app scaffolds — token substitution with a tokens-gone gate, DB/Valkey provisioning (user-gated), .infra-config.yaml registration, a committed .base-hydration.yaml provenance manifest, the known-defect drift audit, backend tests + frontend build proof, and an optional Authentik OIDC lane gated on the live SSO killer tests. Use when standing up a new app from the starter scaffold.
---

# nrp-repo-hydrate

Takes an app name to a hydrated, provenance-tracked, drift-audited portfolio repo —
and, on the OIDC lane, to a live verified SSO integration. The manifest (`plan.yaml`,
`noizu.run-plan/v1`) is normative — this file orients; the runner executes from the
manifest.

## The hydration shape (30 seconds)

1. **Intake & preflight** — collect the worksheet fields (slug, module, tagline, site,
   theme, scaffold, lane), confirm deployment decisions (namespace, tier, TLS secret,
   Valkey index, Postgres instance), verify tooling, and confirm the target path is
   still dark. A target that already exists is a stop-and-reconcile, not an overwrite.
2. **Scaffold & provision** — `start-app-scaffold` substitutes the 15 `__TOKEN__`
   placeholders and writes `.base-hydration.yaml`; `gen-env` produces env with the
   `NEXT_PUBLIC_API_URL` decided BEFORE any image build (it is baked at build time).
   DB/Valkey provisioning — via generated SQL/ACL or `--execute` — is user-gated; the
   app is registered in `.infra-config.yaml`; Liquibase owns the schema.
3. **Hydration manifest** — the post-hydration gate: zero `__TOKEN__`, zero `Starter`
   remnants, and `.base-hydration.yaml` committed. That provenance file is what makes
   every future scaffold update (Lane 2) cheap — never skip committing it.
4. **Drift audit** — the known scaffold-defect catalog (castore, OIDC state/nonce,
   `Entity.ref` unwrap, `Ecto.UUID` 36-byte guard, `Path.expand(__DIR__)`, …) checked
   per row with PASS/FAIL/WAIVED. Found drift goes through a bounded repair loop
   (scaffold merge wins over hand-patching); a user may waive with a named reason.
5. **Lane gate** — base: backend tests green + frontend production build. OIDC: the
   full Authentik wiring (PATCH-only provider, dc → Infisical → k8s, Helm env, ingress
   carve-outs) gated on the killer tests — hash-compared client_id, token-endpoint
   probe, full round-trip landing on the frontend. Green pods prove nothing about SSO.
6. **Record & handoff** — a six-section hydration record; `nrp-release-promote` for
   the release, `nrp-go-live-hostname` when the hostname is still dark.

## Milestones

| # | Gate | Evidence |
|---|------|----------|
| m1 | Intake & preflight | tools present, target absent, scaffold source exists, intake recorded |
| m2 | Scaffold & provision | app tree + provision summary, `.infra-config.yaml` entry, API URL decided |
| m3 | Hydration manifest | zero tokens/Starter, `.base-hydration.yaml` present AND tracked |
| m4 | Drift audit | report complete, castore + state/nonce + no-`Path.expand` greps green, rows PASS/WAIVED |
| m5 | Lane gate | `mix test` + `npm run build`; oidc: providers 200, 302 with state/nonce, hash-compare, round-trip |
| m6 | Record & handoff | six-section hydration record naming both handoff plans |

## Standing rules this plan encodes

- **Provenance is the product.** `.base-hydration.yaml` committed is a hard gate — an
  app without it pays full price on every future scaffold merge.
- **Live-infra mutations are user-gated.** Provisioning `--execute`, Authentik API
  writes, Infisical population, and any deploy push carry `confirmation: user`.
- **Secrets flow one way: dc → Infisical → k8s.** Never hand-set a k8s Secret, never
  add `override:` lines for OIDC creds, never print a value — `dc compare` is the only
  secret-state evidence.
- **The scaffold is the fix vector.** Drift repair merges scaffold code; hand-patches
  are the fallback, not the default.
- **This plan does not release or go live.** Base-lane COMPLETE hands to
  **nrp-release-promote**; a dark hostname hands to **nrp-go-live-hostname** (both
  declared `handoff` in the manifest).

> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).
> The domain source this plan promotes is the **app-hydrator** skill — its hydration,
> drift-audit, and OIDC playbooks are the depth behind every gate here.
