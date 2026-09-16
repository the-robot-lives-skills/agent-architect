# s8 — Write the go-live record

Write `{runs_dir}/go-live-record.md` with exactly these six `## ` sections (the m6
gate greps for them). Pull the raw evidence from the run log — quote command outputs,
never paraphrase them into vagueness. Never include secret VALUES (key material, token
contents); paths, ids, fingerprints, and status lines only.

```markdown
# Go-live record — {inputs.hostname}

Date, executing plan version, inputs echoed back (hostname, app, zone, cluster IP,
TLS source, marker).

## Zone & A-Record

Zone (from {runs_dir}/zone.txt), account (_noizu vs _trl) and how it was determined,
record id, proxied flag, creation path (CF API call / dashboard / new-zone terragrunt
apply), dig verification output.

## TLS

The decision line from {runs_dir}/tls-decision.txt; for wildcard: the cluster secret
named; for per-domain: cert fingerprint, SANs, .secrets/tls path (gitignore check
result), Infisical section name, populate-run confirmation line.

## ArgoCD Wiring

Repository secret name + which keys present (names only), Application name/namespace,
ingress namespace/name + backend service:port, `kubectl get ingress -A` line for the
host.

## Verification

The four m5 checks with their raw output lines: curl http_code, openssl SAN extract,
ArgoCD sync/health JSON, content-marker grep result (or "no marker requested").

## Drift & Reconciliation

The A record was created out-of-band of Terraform — by design. Record:
- the include to add: `{inputs.monorepo_root}/terraform/cloudflare/zones/<zone>/main.tf`,
  proxied A record `{inputs.hostname}` -> `{inputs.cluster_ip}` (mirror a sibling
  record block; note the wildcard-does-not-cover rationale in a comment);
- the advisory command pointer: `cd terraform/cloudflare/zones/<zone> && terragrunt
  plan` (read-only drift preview) — the reconciling apply is a separate, user-gated
  decision, not part of this run;
- if a cert was minted: the `.infisical-secrets.yaml` section and the
  `infisical-populate-secrets --env=prod --section=<name>` pointer (a green run may
  not have touched the section);
- any zone-dir scaffolding done (new-zone path) and its pending apply.

## Handoff

Monorepo registration pointers for a follow-up commit/PR (this plan does not commit):
gitlink bump, argocd/apps manifest location touched, chart values PR if the hostname
came from chart values, catalog/README rows if a product site, and the run log
location.
```

Then run s9 to fill Drift & Reconciliation and Handoff with the concrete pointers.
