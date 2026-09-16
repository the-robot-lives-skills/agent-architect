# nrp-sso-smoke — Introduction

An executable run plan that verifies an app's OIDC/SSO login path end to end using
the shared Authentik test account and the app's own Cypress lane — with a visual
proof of the authenticated landing and a known-quirks audit, so "SSO works" is
evidence, not vibes.

## What a run produces

- **`{runs_dir}/e2e-transcript.txt`** — full output of the `test:e2e:authentik` run.
- **`{runs_dir}/e2e-exit-code.txt`** — the run's captured exit code (`0` = pass).
- **`{runs_dir}/quirks-audit.md`** — the 8-row known-quirk catalog, each row
  PASS / FAIL / NA with evidence.
- **`{runs_dir}/sso-smoke-record.md`** — six-section record ending in a
  `Verdict: PASS …` / `Verdict: ESCALATED …` line.
- The actual thing: a defensible answer to "does login work on this app right now?"

## What a run needs (inputs)

| Input | Required | Purpose |
|---|---|---|
| `app_repo` | yes | absolute path to the app's repo checkout |
| `monorepo_root` | yes | trl-infra checkout — dc/direnv load `.envrc.dc` there; dc must run from this cwd |
| `frontend_dir` | no (default `app/frontend`) | frontend dir inside the app repo |
| `env` | no (default `staging`) | `staging` or `prod`; prod e2e requires explicit user approval mid-run |
| `base_url` | yes | app frontend base URL, no trailing slash (app host from `.infra-config.yaml`) |
| `auth_entry_path` | no (default `/auth/oidc`) | unauthenticated SSO entry path; some apps aggregate at `/login` |

## Preconditions

- `dc`, `npm`, `node`, `curl`, `jq` on PATH (preflight blocks otherwise). dc is
  useless outside the monorepo root — that is a feature of the trap, not a bug.
- The app ships the canonical lane: `test:e2e:authentik` in the frontend's
  `package.json` and cypress in its devDependencies.
- The shared test account (`auto.cypress_test_email` / `auto.cypress_test_password`)
  resolves in dc, and the app's SSO domain policy admits `therobotlives.com`
  (SSODomains is fail-closed — the trk prod trap). The e2e is the authority when the
  policy can't be inspected cheaply; quirk row Q4 records the check.

## The consent rules

Everything here is read-only against live systems except the e2e itself, which logs
a real session in. Staging runs proceed unattended; a `{inputs.env}` = prod run
requires explicit user approval before the e2e executes. No secret value is ever
printed, echoed, or written to any artifact.

## Related

- Manifest schema: **run-planner** (`references/plan-manifest-spec.md`)
- Repair surface for failed fresh wirings: **nrp-repo-hydrate** (its OIDC killer
  tests and wiring guide)
