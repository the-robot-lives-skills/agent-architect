# s4 — Provision TLS (USER GATE when minting)

Decide wildcard-vs-per-domain, provision if needed, and write the decision to
`{runs_dir}/tls-decision.txt`. Minting a cert is a live-infra mutation — wait for user
approval before minting. Reusing an existing wildcard is not a mutation; say so in the
run log and proceed.

## Decision rule

- Host under **`*.noizu.com`** → reuse the wildcard. The `/shared/tls` `*.noizu.com`
  origin cert already covers it; no per-domain cert, no Infisical seeding. Verify the
  wildcard secret is actually mounted where the app's ingress terminates
  (`kubectl get secret -A | grep -i tls` around the app's namespace, or ask the
  ingress spec which secret it references) — name it in the decision file.
- Any other zone → **per-domain CF origin cert** (`terraform/cloudflare/origin-certs-*`
  pattern — one module per domain in the monorepo tree).

Write the decision:

```bash
# wildcard example:
echo "wildcard: /shared/tls *.noizu.com cert (secret: <secret-name> in <ns>)" > {runs_dir}/tls-decision.txt
# per-domain example:
echo "per-domain: {inputs.monorepo_root}/.secrets/tls/<zone>-origin.pem + Infisical section apps-tls-<zone>" > {runs_dir}/tls-decision.txt
```

## Minting a per-domain origin cert

Standing rule (2026-09-06): cert/key material MUST land (1) in **Infisical** and (2)
mirrored into the **`.secrets/` folder** following existing TLS-key conventions —
gitignored, never committed.

1. Mint the CF origin cert with the **same account's token as the zone** (s2). Two
   traps:
   - Zone still `pending` → mint fails with error **1010** ("zone is either not part of
     your account") — that is propagation, not permissions. Wait for `status: active`.
   - Wrong account's token → same 1010-class failure. Re-check the account mapping.
2. Write cert+key under `{inputs.monorepo_root}/.secrets/tls/` per the naming of
   existing files there. `.secrets/` is gitignored — verify:
   `git -C {inputs.monorepo_root} check-ignore -v .secrets/tls/<file>` must match.
3. Seed Infisical declaratively: add the cert/key entries to the app's section in
   `.infisical-secrets.yaml` (convention: `apps-tls-*` naming), then run from repo
   root: `infisical-populate-secrets --env=prod --section=<section>`. **A green run
   does not mean your section ran** — grep the run log for the section name to confirm
   it was processed.
4. Wire the k8s Secret via the InfisicalSecret CRD pattern the app's chart already uses
   (or record the exact CRD snippet in the run log for s6 to apply).

## The hard rule

Never commit cert/key material. Never print key contents into the run log — record
paths, fingerprints (`openssl x509 -noout -fingerprint`), and SANs only. The M3 gate
fails the run if `git status` on the monorepo shows any cert-shaped file outside
`.secrets/`.

## Done

`tls-decision.txt` written and non-empty; cert material verified (cluster secret exists
for wildcard; `openssl x509 -noout -ext subjectAltName` shows the hostname — or its
wildcard parent — for per-domain).
