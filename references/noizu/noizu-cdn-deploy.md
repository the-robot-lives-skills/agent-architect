# Noizu Integration: CDN Deployment for Lit Components

How tobor-kit bundles reach `cdn.derobot.is`, and the gotchas that have bitten in
production. Toolkit repo layout: [noizu-tobor-kit.md](noizu-tobor-kit.md). Testing:
[noizu-bdd-cypress.md](noizu-bdd-cypress.md).

## Publish Runbook

Script: **`Portfolio/Libs/tobor-kit/scripts/publish-cdn.sh`** (run from the tobor-kit repo).

1. Publishes `web/dist` to MinIO bucket `cdn-derobot-is` under prefix
   `tobor-kit/v<version>/` — **immutable, version-pinned**.
2. Server-side `mc mirror` to `tobor-kit/latest/` — proxied with a **1-day cache**, so
   `latest` flips within a day; version URLs flip instantly.
3. No local `mc` needed: the script spins a temp `minio/mc` pod in ns `infra` and streams
   files via `kubectl exec -i mc pipe` (`mc cp --pipe` is broken in that image; no tar/awk
   available). Credentials come from k8s Secret `minio-secrets` — never printed.

Verify after publishing:

```bash
curl -sI https://cdn.derobot.is/tobor-kit/v<version>/index.js
curl -sI https://cdn.derobot.is/tobor-kit/latest/vendor/lit.js
```

### Post-publish checklist (do not skip)

- [ ] **Vendor bundles actually present** — `vendor/lit.js` + `vendor/lit-decorators.js`.
      History: an earlier revision of `publish-cdn.sh` silently dropped `dist/vendor/*` on
      upload (reported 50 objects, vendor absent; fixed via PRs #8/#12, direct `mc` upload
      needed at the time). A curl HEAD check on both vendor files is the cheap regression guard.
- [ ] `curl -sI` with an `Origin` header — see CORS section below.
- [ ] Catalog/version bump committed to tobor-kit (develop) if `data/lit-components.yaml`
      changed; hosting app's import map/`LIT_CDN_BASE` still points where you expect.

## Vendor Bundles (why they exist)

Island bundles import bare specifiers (`"lit"`, `"lit/decorators.js"`). CDN hosts have no
node_modules — the host page must supply an **import map** resolving them. tobor-kit
builds the two vendor ESM bundles via `vite.vendor.config.ts` and publishes them to
`tobor-kit/{vX.Y.Z,latest}/vendor/`. The build gate (`assert-no-lit.mjs`) keeps `lit`
external in `dist/` so this contract holds. When standing up a new host page, render the
import map before any module loads — see [noizu-tobor-kit.md](noizu-tobor-kit.md).

## Gotchas (production-scarred)

| Gotcha | Symptom | Fix / Rule |
|--------|---------|------------|
| **Double ACAO header** | Island fetch fails in browser; headless curl looks fine | MinIO echoes `Access-Control-Allow-Origin: <Origin>` + `ACAC: true` on anonymous GETs with Origin; the nginx proxy (`cdn-derobotis`, ns `apps`, TF `cdn-derobotis.tf`) must `proxy_hide_header Access-Control-Allow-Origin;` (and ACAC) in BOTH proxy locations. Two ACAO values = fatal per fetch spec. |
| **Origin-less probing lies** | CORS "fixed" but browsers still fail | Always probe with `curl -H 'Origin: <real-host>'` — without Origin you test a different (un-echoed) cache variant. |
| **CF `Vary: Origin` purge trap** | Old 404/stale variant survives two by-URL purges | By-URL purge does NOT reliably clear origin-keyed variants. Use `purge_everything`. Token = `$CF_TRL_API_TOKEN` env var (direnv) — **not** dc `cf.api_token` (other Cloudflare account). |
| **Port 3100 collision** | Cypress tests a different site than you think | Port 3100 on the dev Mac is occupied by an unrelated `llm-toolkit` node process; `npx serve -l 3100` silently falls back to another port. Use **3111+** for local island serving. |
| **kubectl in ns `apps` blocked** | Agent auto-mode refuses patch/apply | kubectl writes in ns `apps` are classifier-blocked unless the user consents; TF is source of truth and converges on next apply. Don't fight it — change TF. |
| **No promote bot** | Waiting for main bump that never comes | tobor-kit develop→main is manual/deferred; CDN publish is the de-facto web release. |

## Local Dev Loop

```bash
cd Portfolio/Libs/tobor-kit/web
npm run build          # includes vendor bundles
npx serve dist -l 3111 # 3111+, never 3100 (see gotchas)
npm run test:browser   # web-test-runner component tests
```

Point a host's `LIT_CDN_BASE` at the local server to exercise islands end-to-end before
publishing.

## Cross-References

> For general Lit packaging/publishing (npm semantics, what NOT to bundle): `../lit-v3-testing-publishing.md`.
> For the host-page import map pattern and component placement: [noizu-tobor-kit.md](noizu-tobor-kit.md).
> For verifying islands with Cypress: [noizu-bdd-cypress.md](noizu-bdd-cypress.md).
