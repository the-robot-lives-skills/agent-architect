---
name: nrp-sso-smoke
description: Executable run plan verifying an app's Authentik OIDC/SSO login path end to end — silent dc resolution of the shared test account, dry-probed redirect chain (302 with state/nonce), the canonical npm run test:e2e:authentik Cypress lane with captured transcript and exit code, visual proof of the authenticated landing, an 8-row known-quirks audit, and a six-section smoke record with a PASS/ESCALATED verdict. Use after wiring SSO on an app or after any SSO-provider change.
---

# nrp-sso-smoke

Proves that an app's SSO login path actually works — the standard auth smoke every
SSO app needs after wiring or after an SSO-provider change. The manifest (`plan.yaml`,
`noizu.run-plan/v1`) is normative — this file orients; the runner executes from the
manifest.

## The smoke shape (30 seconds)

1. **Preflight** — resolve the shared test account (`auto.cypress_test_email` /
   `auto.cypress_test_password`, user `testing@therobotlives.com`) from dc **without
   ever printing a value**, confirm cypress and the `test:e2e:authentik` lane exist in
   the frontend dir, and confirm the app answers 200.
2. **Dry probes** — no login yet: unauthenticated `GET /auth/oidc` must 302 to
   auth.derobot.is carrying `state=` and `nonce=`; the provider's discovery document
   must be 200 with the right issuer. Cheap failures die here, not in a browser.
3. **E2E run** — the canonical Cypress lane from the app's frontend with
   `CYPRESS_TEST_EMAIL` + `CYPRESS_AUTHENTIK_PASSWORD` captured from dc; transcript
   and exit code captured as run artifacts; then the visual gate: the runner inspects
   the cypress video/screenshots and quotes the authenticated landing.
4. **Quirks audit** — the fleet's 8 known SSO automation quirks (shadow-DOM inputs,
   refresh-token rotation, invalid_grant retry, SSODomains fail-closed, dc cwd trap,
   register-redirect, callback stall, rolling-deploy 503s) each PASS / FAIL / NA.
5. **Record & verdict** — a six-section smoke record; `Verdict: PASS` or
   `Verdict: ESCALATED` with the named failing surface and next move.

## Standing rules this plan encodes

- **The e2e is the evidence — never a hand-driven browser** (monorepo CLAUDE.md:
  "Validate SSO fixes with this e2e — not by hand-driving a browser"). An exit code
  alone isn't acceptance either: the landing is quoted from video/screenshots.
- **No secret value is ever printed or written.** Credentials are captured to shell
  vars and tested for non-emptiness; dc command references are the only secret
  evidence in the run log.
- **dc runs from the monorepo root** — from any other cwd it resolves empty creds
  that masquerade as auth failures (the dc cwd trap).
- **This plan verifies; it does not wire or fix.** A failed smoke on a freshly wired
  app escalates into **nrp-repo-hydrate**'s OIDC killer tests as the repair surface.
- **Prod is allowed but user-gated** — with `{inputs.env}` = prod, the e2e step waits
  for explicit approval before logging a real session in.

> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).
> The quirks catalog this plan audits comes from fleet memory: trp-sso-cypress-quirks,
> trk-sso-prod-test-account-blocked, authentik-oidc-entity-ref-unwrap-bug (the cheap
> server-side triage ladder), trr-sso-degrade-pr41 (invalid_grant retry pattern).
