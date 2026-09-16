# s3 — Create the explicit proxied A record (USER GATE)

`confirmation: user` — this mutates live DNS. Wait for explicit approval before any
write call or dashboard action.

## Why an explicit record is always needed (the wildcard trap)

- `terraform/cloudflare/zones/noizu.com/main.tf` defines a `*` wildcard record, yet a
  brand-new `*.noizu.com` host returns **Cloudflare error 1014** until an explicit DNS
  record exists. The wildcard does not save you.
- Cross-account variant: `*.therrobotlives.com` (TRL zone) wildcards to `derobot.is`
  (noizu zone). A proxied CNAME whose target lives on a different CF account is blocked
  (1014, CNAME Cross-User Banned) unless the accounts are linked. stage/foryou/kb/pitch
  under that zone all use explicit A records to the cluster IP instead.
- Consequence: **every hostname this plan lights up gets an explicit proxied A record**
  → `{inputs.cluster_ip}` (default `208.64.36.79`, the edge IP all other subdomains
  use), regardless of wildcard records in the zone.

## Existing zone (the common case)

Create the record via the CF API with the zone's account token (from s2), or drive the
dashboard with the user. API shape:

```bash
zone_id="$(curl -s -H "Authorization: Bearer $TOKEN" \
  "https://api.cloudflare.com/client/v4/zones?name=$(cat {runs_dir}/zone.txt)" \
  | jq -r '.result[0].id')"
curl -s -X POST -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  "https://api.cloudflare.com/client/v4/zones/$zone_id/dns_records" \
  --data "{\"type\":\"A\",\"name\":\"{inputs.hostname}\",\"content\":\"{inputs.cluster_ip}\",\"proxied\":true}"
```

Record the returned record `id` in the run log — the drift note in s9 references it.

First check for an existing record for the host (a stale/duplicate A record is a
conflict to surface, not to silently overwrite):

```bash
curl -s -H "Authorization: Bearer $TOKEN" \
  "https://api.cloudflare.com/client/v4/zones/$zone_id/dns_records?name={inputs.hostname}" | jq '.result'
```

## New zone path (rare)

If s2 flagged the zone as NEW: new zones go under `_trl.hcl` (noizu token cannot create
zones). Scaffold `terraform/cloudflare/zones/<zone>/` mirroring a sibling zone dir
(`backend.tf`, `main.tf`, `locals.tf`, `provider.tf`, `variables.tf`, `outputs.tf`,
`terragrunt.hcl` — no `import.tf` for a created zone), then the zone creation itself is
a Terragrunt apply — a live-infra mutation beyond this gate's scope: record the exact
commands in the run log and get separate user authorization for the apply, OR have the
user create the zone in the dashboard and import later. Do not `terragrunt apply`
unilaterally. Re-check `status: active` before relying on the zone (see cert-mint error
1010 in s4).

## Verify propagation

```bash
dig +short {inputs.hostname} A @1.1.1.1
```

Must return `{inputs.cluster_ip}`. Proxied records answer with CF edge IPs publicly in
some setups — if 1.1.1.1 answers with Cloudflare edge ranges instead, confirm via the
API that the record content is `{inputs.cluster_ip}` and proxied, note it in the run
log, and treat the API response as the authoritative evidence for the gate.
