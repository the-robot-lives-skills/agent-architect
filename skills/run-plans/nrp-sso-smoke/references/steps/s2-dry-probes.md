# s2 — Dry probes: the redirect chain and provider health (no login)

Three cheap curl probes that kill the most common SSO failures before any browser
opens. Every failure here is diagnosable server-side — do not move to s3 with a red
probe.

## Probe 1 — unauthenticated entry redirects to the provider

```bash
curl -s -m 15 -D - -o /dev/null "{inputs.base_url}{inputs.auth_entry_path}"
```

Expect a `302` (or `303`) whose `Location:` starts with
`https://auth.derobot.is/…` and carries `state=` **and** `nonce=`.

| Signature | Meaning |
|---|---|
| `200` on the entry path | the route didn't bounce — wrong `{inputs.auth_entry_path}` (try `/login`) or the auth pipeline is mounted wrong app-side |
| `Location:` not auth.derobot.is | provider host misconfigured app-side (client config / issuer mismatch) |
| missing `state=` / `nonce=` | the state/nonce session fix is absent — known scaffold drift (see nrp-repo-hydrate's drift audit row "OIDC state/nonce"); login may "work" until Authentik rejects the exchange |
| connection refused / timeout | app down or wrong host — back to s1's reachability probe |

## Probe 2 — provider discovery is up

```bash
curl -s -m 15 -o /dev/null -w '%{http_code}' https://auth.derobot.is/.well-known/openid-configuration
```

Expect `200`. Non-200 means the provider itself is down — every later failure is
provider-side until this is green.

## Probe 3 — the issuer is the right provider

```bash
curl -s -m 15 https://auth.derobot.is/.well-known/openid-configuration | jq -re '.issuer'
```

Expect the issuer to name `auth.derobot.is`. A 200 from the wrong issuer means a
proxy/alias is answering on the host — the app would exchange tokens against the
wrong provider.

## Optional triage ladder (when probes pass but s3 still fails)

From the authentik-oidc-entity-ref-unwrap-bug memory — rule the provider out first,
cheap, no browser:

1. discovery 200 (probe 2),
2. `GET https://auth.derobot.is/application/o/<app-slug>/authorize` → 302,
3. token endpoint with a bogus code → `invalid_grant` (NOT `invalid_client`).

`invalid_grant` proves `client_id` + secret are fine — the bug is app-side (the
memory's two latent classes: unwrapped `Entity.ref` ok-tuples, `create/3` shadowing
`def_repo`). Record which rung of the ladder you reached in the run log; s4's audit
and s5's verdict consume it.

> For the app-side bug classes behind "provider is fine but login 500s", see the
> memory **authentik-oidc-entity-ref-unwrap-bug**; for the wiring that produces a
> healthy chain, see **nrp-repo-hydrate** (`references/steps/s7-oidc-wiring.md`).
