# s4 — Audit the known SSO quirk catalog row by row

Write `{runs_dir}/quirks-audit.md` as a single table with EXACTLY these 8 rows, in
this order. Each row: `| Q<n> | <short name> | PASS or FAIL or NA | <evidence> |`.
Evidence is a one-liner: what you observed, where. `NA` needs a reason (e.g. the app
doesn't cache sessions, so rotation can't bite). A FAIL row fails the m4 gate and the
run escalates with this table attached — that is the design, not a repair loop.

| Row | Quirk | PASS means |
|---|---|---|
| Q1 | shadow-DOM login inputs — Authentik renders real inputs inside `ak-stage-identification input[name=uidField]` / `ak-stage-password` shadow roots, with offscreen light-DOM autofill traps at x=-2000; headless typing can take 30–60s to stick | the e2e transcript shows the login stages completing (no timeout on input fill); the lane's helper/config already handles shadow-DOM polling |
| Q2 | refresh-token rotation vs cached `cy.session` — single-use refresh tokens bounce a cached session to `/login` mid-spec | the app's lane uses at most one cached SSO login per spec (the `_helpers.ts` convention) and the run showed no mid-spec bounce |
| Q3 | `invalid_grant` retry — a replayed/reused authorization code 500s the callback unless the app carries the single-retry guard (`:sso_retried` session flag, retry once to `/auth/oidc` — the trr-sso-degrade-pr41 pattern) | the app's auth callback sources contain the retry guard (grep the backend for `sso_retried`), or no `invalid_grant` occurred and the app documents the guard; NA only if the app provably never hits code reuse |
| Q4 | SSO domain policy — `SSODomains` is fail-closed; `therobotlives.com` (the shared test account's domain) must be admitted or login fails with `Authentication failed (sso_unavailable)` | the app's helm values / `SSO_DOMAINS` env (or `.infra-config.yaml` source) names `therobotlives.com`, OR the e2e login itself succeeded (the e2e is the authority — cite it) |
| Q5 | dc cwd trap — `dc get … --reveal --raw` resolves EMPTY outside the monorepo root, masquerading as bad credentials | s1/s3 ran every dc command from `{inputs.monorepo_root}` and creds resolved non-empty (cite the s1 evidence) |
| Q6 | first-login register redirect — the account's first login on an app routes through `/auth/register?token=…` (name + create, auto-approve) before the authenticated landing | the transcript/video shows the landing reached (register pass-through is a PASS when the final landing is authed); FAIL only if the run dead-ends on the register page |
| Q7 | rapid consecutive SSO logins stall at the callback | ≥60s cooldown was honored between e2e attempts and no callback stall occurred |
| Q8 | rolling-deploy 503s — prod (and staging during deploys) 503s while a rollout rolls; the lane's `visitAuthed()` helper retries 503s | no unexplained 503 in the transcript, or the lane's retry absorbed the ones that occurred |

## What a FAIL on each row implies (for the verdict)

- Q4 → provider/policy side: fix `SSODomains`/values, not the app's login code.
- Q1, Q7, Q8, Q2 → e2e-infrastructure flake: cooldown + retry is legitimate; if the
  retry passes, the row is PASS with the retry noted.
- Q3, Q6 → app-side code: callback/retry guard or provisioning path — escalate into
  **nrp-repo-hydrate**'s OIDC lane as the repair surface.

A row is only NA when the quirk categorically cannot apply to this app — say why in
the evidence cell. Blank cells are a gate failure by themselves.
