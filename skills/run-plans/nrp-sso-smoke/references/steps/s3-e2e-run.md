# s3 — Run the authentik e2e lane and prove the landing visually

## 0. Consent check (prod only)

If `{inputs.env}` = prod: STOP and obtain the user's explicit approval before
running — the e2e logs a real session into the production app (and a first login can
auto-provision a user row). Log the approval in the run log. Staging proceeds
unattended.

## 1. Run the lane, capture transcript AND exit code

Redirection swallows exit codes — capture both deliberately:

```bash
cd "{inputs.monorepo_root}"   # dc cwd trap — resolve creds from HERE
CYPRESS_TEST_EMAIL="$(dc get auto cypress_test_email --reveal --raw 2>/dev/null)"
CYPRESS_AUTHENTIK_PASSWORD="$(dc get auto cypress_test_password --reveal --raw 2>/dev/null)"
cd "{inputs.app_repo}/{inputs.frontend_dir}"
npm run test:e2e:authentik > "{runs_dir}/e2e-transcript.txt" 2>&1
echo $? > "{runs_dir}/e2e-exit-code.txt"
tail -n 40 "{runs_dir}/e2e-transcript.txt"
```

Rules:

- Never echo the env vars, never `set -x` — the transcript must stay secret-free
  (the m5 record gate re-checks it).
- The gate needs exit `0` AND a passing-summary line (`N passing`, N ≥ 1) in the
  transcript. `0 passing` with exit 0 is NOT a pass — the spec filter matched nothing.
- Leave ≥60s between attempts — rapid consecutive SSO logins stall at the callback
  (known quirk, trp-sso-cypress-quirks).

## 2. On failure — triage before retrying

Read the transcript's failure against the s4 quirk table and s2's triage ladder:

- `Authentication failed (sso_unavailable)` → the SSO domain policy gate (Q4) —
  `SSODomains` is fail-closed; `therobotlives.com` not admitted is the classic cause.
- bounce to `/login` mid-spec → refresh-token rotation vs cached `cy.session` (Q2).
- `invalid_grant` in the app log after a provider round trip → single-use
  authorization code replayed; the app should carry the single-retry guard (Q3).
- 503 anywhere → rolling deploy; wait it out, then retry (Q8).
- stall at `/auth/sso-callback` → the consecutive-login stall; cool down ≥60s (Q7).

Retry policy: one cooldown retry (the step's `on_fail` allows 2 attempts total). A
second failure escalates with the transcript — do not loop.

## 3. The visual gate — quote the authenticated landing

Exit 0 alone is not acceptance. Open the run's evidence:

```bash
ls -lt "{inputs.app_repo}/{inputs.frontend_dir}/cypress/videos" "{inputs.app_repo}/{inputs.frontend_dir}/cypress/screenshots" 2>/dev/null
```

Inspect the video/screenshot for the auth spec s1 identified and QUOTE in the run
log:

1. the final URL of the last page state, and
2. one authenticated UI marker on the landed page (the app's logged-in chrome —
   avatar, dashboard header, `/app` path, whatever the app's authed landing is).

Why: the shared account's first login can redirect through
`/auth/register?token=…` (auto-approve provisioning, Q6), and a green exit code has
previously coexisted with a landing that isn't the authenticated app. If no
video/screenshot shows an authenticated landing, the m3 visual criterion FAILS
regardless of exit code.

> For QA judgment on flake-vs-real-failure, load **sdet-engineer**; its absence is
> covered by this guide plus s4's table (log the degradation).
