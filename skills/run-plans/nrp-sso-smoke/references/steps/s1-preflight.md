# s1 — Preflight: test account, lane, reachability

Everything here is silent or read-only. Nothing logs in yet.

## 1. Resolve the shared test account — without printing it

`cd "{inputs.monorepo_root}"` FIRST. dc resolves credentials through direnv
(`.envrc.dc` lives at the monorepo root); from any other cwd `dc get … --reveal
--raw` returns EMPTY, and empty creds look exactly like broken auth downstream.
This is the dc cwd trap (see trk-sso-prod-test-account-blocked).

```bash
cd "{inputs.monorepo_root}"
CYPRESS_TEST_EMAIL="$(dc get auto cypress_test_email --reveal --raw 2>/dev/null)"
CYPRESS_AUTHENTIK_PASSWORD="$(dc get auto cypress_test_password --reveal --raw 2>/dev/null)"
test -n "$CYPRESS_TEST_EMAIL" && test -n "$CYPRESS_AUTHENTIK_PASSWORD" && echo "creds present"
```

Rules:

- The account is `testing@therobotlives.com` — shared fleet test account; the `oidc`
  domain mapping + auto-approve apply to it. Never print the values, never `set -x`,
  never write them into any file.
- `test -n` on the captured var is the ONLY secret evidence this run ever produces.
- Empty resolution is a preflight BLOCKED, not a workaround prompt — fix the cwd or
  the dc config; do not proceed with hand-typed credentials.

## 2. Confirm the canonical lane exists

```bash
cd "{inputs.app_repo}/{inputs.frontend_dir}"
grep -q '"test:e2e:authentik"' package.json
(test -x node_modules/.bin/cypress || npx --no-install cypress version) >/dev/null 2>&1
```

The script should look like
`cypress run --config-file cypress.authentik.config.ts --spec 'cypress/e2e/auth/…'`.
Note which auth spec it targets — the visual gate in s3 inspects that spec's video.
Missing script or missing cypress binary is a BLOCKED escalation: this plan verifies
apps that carry the canonical lane; it does not scaffold one. (If the app genuinely
has no lane yet, that is a finding for the record — nrp-repo-hydrate's frontend is
where one comes from.)

## 3. Confirm the app answers

```bash
curl -s -m 15 -o /dev/null -w '%{http_code}' "{inputs.base_url}"
```

Expect `200`. A 503 here usually means a rolling deploy — wait and retry once before
escalating. Log the target (`{inputs.base_url}`, env `{inputs.env}`) in the run log;
that is also where the prod note lives: env=prod means s3 waits for explicit user
approval before running.

> For the dc recipe this step encodes, see the monorepo **CLAUDE.md** §
> "Authentik SSO smoke".
