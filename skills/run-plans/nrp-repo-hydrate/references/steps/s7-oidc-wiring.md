# s7 — OIDC lane: wire Authentik SSO end to end (USER GATES; no-op when lane=base)

`confirmation: user` — every hop below mutates live infra (Authentik instance, dc/
Infisical, cluster env). Wait for explicit approval per hop. If `lane=base`, record
"lane=base, skipped" in the run log and pass the done-when trivially.

Condensed from the app-hydrator OIDC playbook; canonical runbook:
monorepo `docs/authentik-oidc-setup.md`. Precondition: the drift audit's Auth surface
is all-PASS — wiring drifted auth code wires the wrong code.

The login round-trip you are wiring (know it before touching anything):

```
browser → /auth/oidc            (BACKEND)  → 302 to auth.derobot.is
authentik → /auth/oidc/callback (BACKEND)  → code exchange, state/nonce checks
backend  → 302 to /auth/sso-callback (FRONTEND) → session set, user lands
```

Derive the provider slug: `{inputs.authentik_slug}`, or `{inputs.slug}` when empty.

## Hop 1 — Authentik provider + application (API, PATCH only)

Host `https://auth.derobot.is`. API token: capture via
`dc get services design.authentik_api_token --reveal --raw` into a var — NEVER echo.
Provider settings: `client_type: confidential`, `issuer_mode: per_provider`,
`sub_mode: hashed_user_id`. Redirect URI: `https://{inputs.site}/auth/oidc/callback`
— NOT `/auth/callback`. **PATCH, never PUT** — PUT nulls shared `authorization_flow`
/ `signing_key` / `property_mappings` and breaks every other app on the instance.
Issuer the app will use: `https://auth.derobot.is/application/o/<slug>`.

## Hop 2 — Secrets: dc → Infisical → k8s

- Keys: `<APP>_OIDC_CLIENT_ID` / `<APP>_OIDC_CLIENT_SECRET`; dc paths
  `services apps.<app>_oidc_client_id` / `_secret` (`dc config set … --yes` —
  headless without `--yes` answers N and exits 0).
- `.infisical-secrets.yaml`: entries in **BOTH** `/platform/authentik` AND
  `/apps/<app>` sections sourcing the same dc paths; groups `<app>-auth:
  [platform-authentik, <app>]` and `<app>` added to `apps:` — missing either group
  makes populate SILENTLY SKIP.
- **No `override:` lines for OIDC creds** — stale exported env vars have re-pushed
  old secrets and taken apps down repeatedly.
- Then `infisical-populate-secrets` for the app's group (user gate).
- Verify with `dc compare <subject> <path> --to "infisical:///apps/<app>/<KEY>"` —
  NEVER with "value is non-empty" (populate can push the 🔒 ciphertext). Quote the
  compare outcomes; no values.

## Hop 3 — Backend env via Helm

`_helpers.tpl` must emit; `values.yaml` must set (from the `<app>-secrets` secret via
secretKeyRef):

| Env var | Meaning |
|---|---|
| `OIDC_ISSUER` | `https://auth.derobot.is/application/o/<slug>` |
| `OIDC_CLIENT_ID` / `OIDC_CLIENT_SECRET` | secretKeyRef; **CLIENT_ID gates the whole OIDC config block — absent = OIDC silently disabled** |
| `OIDC_REDIRECT_URI` | defaults to `https://<host>/auth/oidc/callback` |
| `FRONTEND_URL` | post-callback redirect; **unset = 500 on every callback while the pod stays green** |
| `SSO_DOMAINS` | `{inputs.sso_domains}` — fail-closed; empty = no SSO for anyone |
| `SSO_AUTO_APPROVE_DOMAINS` | comma list landing users as `:active` |
| `SSO_REQUIRE_INVITE` | `"true"` rejects unknown emails |

## Hop 4 — Ingress ordering

Carve-outs sit physically ABOVE the `/auth` Prefix rule:

```yaml
- path: /auth/verify        # Exact  → frontend
- path: /auth/verify-email  # Exact  → frontend
- path: /auth/sso-callback  # Exact  → frontend   ← the critical one
- path: /api                # Prefix → backend
- path: /health             # Exact  → backend
- path: /auth               # Prefix → backend
- path: /sso                # Prefix → backend
- path: /                   # Prefix → frontend
```

`/auth/sso-callback` falling through to the backend = user completes Authentik and
lands on a backend 404 holding a session they can't see. Every host in BOTH `rules`
and `tls.hosts` (missing from tls → default cert → Cloudflare 526).

## Hop 5 — Write the wiring summary

One line per hop into `{runs_dir}/sso-wiring.txt`: provider id/URL, dc compare
results, Infisical sections populated, Helm env keys set, ingress carve-out state.

## What this step does NOT do

No deploy. Deploy = release (`nrp-release-promote`); s8's killer tests need the app
LIVE — if it isn't released yet, finish this step, record the handoff, and let the
run escalate at s8 rather than faking a live gate.
