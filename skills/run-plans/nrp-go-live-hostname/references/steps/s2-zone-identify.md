# s2 — Identify zone, account, and confirm the host is not already live

Goal: write the registrable zone to `{runs_dir}/zone.txt`, decide which Cloudflare
account owns it, and prove the hostname is not already serving before anything is
created.

## Derive the zone shell-side — never hand-type it

Domain tokens have a documented history of spelling corruption in hand-typed tool-call
strings (double-r insertions that display identically). Derive everything from
`{inputs.hostname}` with shell expansion:

```bash
hostname="{inputs.hostname}"
zone="${hostname#*.}"          # acme.noizu.com -> noizu.com
echo "$zone" > {runs_dir}/zone.txt
```

(For multi-label public suffixes — e.g. a host under `animaquae.fit` — the parameter
expansion above still yields the correct two-label zone. If the user says the zone
differs from the expansion, take the user's value; they know their domains.)

Confirm the zone exists in the monorepo tree (read-only check):

```bash
test -d "{inputs.monorepo_root}/terraform/cloudflare/zones/$(cat {runs_dir}/zone.txt)" \
  && echo "existing zone" || echo "NEW ZONE (see s3 new-zone path)"
```

## Pick the account

Two Cloudflare accounts, each with its own Terragrunt shared config under
`terraform/cloudflare/zones/`:

| Account | Shared config | Token env var |
|---|---|---|
| noizu | `_noizu.hcl` | `TF_VAR_noizu_cloudflare_api_token` |
| TRL | `_trl.hcl` | `TF_VAR_trl_cloudflare_api_token` |

- Existing zone under `zones/<zone>/` → its `terragrunt.hcl`/include tells you the
  account; use that account's token for record and cert operations.
- **New zone → TRL only.** The noizu token lacks `com.cloudflare.api.account.zone.create`;
  a new zone applied under `_noizu.hcl` 403s. This has been exercised (text.games,
  2026-08-07) — every existing zone dir carries an `import.tf` because zones were
  adopted, never created.

Probe a token for zone-create without side effects by POSTing an invalid domain to
`/client/v4/zones`: error code **1099** ("not a registered domain") = permission OK;
403 = no permission.

## Prove the host is not already live

```bash
curl -s -m 10 -o /dev/null -w '%{http_code}\n' "https://{inputs.hostname}/"
dig +short {inputs.hostname} A | head -n5
```

- **200 → STOP.** The hostname is already serving something. Do not create records or
  rewire ArgoCD on top of a live host — surface the conflict to the user and reconcile
  first (see the monorepo's `docs/runbook-domain-cutover.md` if the intent is a
  cutover between apps; that has an ordering rule this plan does not automate).
- **Non-200 (000, 4xx, 5xx)** → proceed. A brand-new `*.noizu.com` host typically
  returns Cloudflare error 1014 or an error page; `dig` may even answer with edge IPs
  from a wildcard record while serving still fails — that mismatch is exactly the
  wildcard trap s3 handles. Record both outputs in the run log.

Also note in the run log which `argocd/apps` Application (`{inputs.app_name}`) will own
the host, so s6 applies the right manifest.
