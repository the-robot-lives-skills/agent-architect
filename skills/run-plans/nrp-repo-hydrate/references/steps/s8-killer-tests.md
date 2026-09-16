# s8 — Killer-test verification: the live SSO gate (no-op when lane=base)

If `lane=base`, record the skip and pass. If `lane=oidc` and the app is NOT yet
released and serving on https://{inputs.site}, STOP — do not fake the gate. Escalate
with the handoff: run **nrp-release-promote** (then re-enter s8); if the hostname
itself is dark, **nrp-go-live-hostname** after that.

**Green pods, discovery-doc 200s, and bare 302s prove nothing about SSO.** Health
checks pass while SSO is broken. Gate on the tests below; each piece of evidence is
quoted into the run log.

## Test 1 — providers endpoint (mechanical)

```bash
curl -s -m 15 -D - -o /dev/null \
  "https://{inputs.site}/api/v1/auth/sso/providers" | grep -E '^HTTP'
```

200 AND the body lists the provider — quote the listing line.

## Test 2 — authorize redirect carries state AND nonce (mechanical)

```bash
curl -s -m 15 -D - -o /dev/null "https://{inputs.site}/auth/oidc"
```

302 whose Location is `auth.derobot.is/...` with `state=` and `nonce=` in the query.
Missing state/nonce = the code drifted from the scaffold (back to s5's repair loop).

## Test 3 — hash-compare client_id (catches stale-secret outages, exposes no values)

```bash
TOKEN=$(dc get services design.authentik_api_token --reveal --raw)   # never echo
curl -s -H "Authorization: Bearer $TOKEN" \
  "https://auth.derobot.is/api/v3/providers/oidc/?name=<provider-slug>" \
  | jq -r '.results[0].client_id' | shasum -a 256
kubectl --kubeconfig "$HOME/.kube/noizu/config" --context noizu \
  exec deploy/<app>-backend -- printenv OIDC_CLIENT_ID | shasum -a 256
```

The two digests MUST match. Mismatch = stale client_id/secret in k8s → back to s7
hop 2 (re-populate, rollout restart — older charts lack the secret-reload annotation).

## Test 4 — token-endpoint probe (distinguishes failure classes, no browser)

A direct `/token` call per the runbook (§9) separates `invalid_client` (stale
id/secret) from redirect_uri mismatch from code drift. Record which class, if any,
fires.

## Test 5 — full round-trip lands on the FRONTEND with a session

Drive the complete browser flow (user's browser or the app's e2e):

```bash
# from the app's frontend dir — shared test creds via dc, never printed:
CYPRESS_TEST_EMAIL=$(dc get auto cypress_test_email --reveal --raw) \
CYPRESS_AUTHENTIK_PASSWORD=$(dc get auto cypress_test_password --reveal --raw) \
npm run test:e2e:authentik
```

Evidence: the flow lands on `/auth/sso-callback` (frontend) with a session set — NOT
a backend 404 (ingress carve-out), NOT a 500 (FRONTEND_URL unset or castore missing),
NOT a missing SSO button (NEXT_PUBLIC_API_URL baked wrong or SSO_DOMAINS empty).
Transient `state_mismatch` during a rolling deploy self-clears — note it, don't chase.

## Triage map (from the playbook)

| Symptom | Cause → fix site |
|---|---|
| `invalid_client` at token endpoint | stale client_id/secret in k8s → s7 hop 2 |
| callback 500, pod green | FRONTEND_URL unset, or castore missing (drift) |
| backend 404 post-auth | ingress carve-out → s7 hop 4 |
| SSO button absent | NEXT_PUBLIC_API_URL baked wrong, or SSO_DOMAINS empty |
| Cloudflare 526 | host missing from ingress rules/tls — not DNS |

All five tests pass (two mechanical via the step verify, three judge-checked with
quoted evidence) → the lane gate is green. Anything else → repair at the mapped site
and re-run the tests; do not declare victory on partial evidence.
