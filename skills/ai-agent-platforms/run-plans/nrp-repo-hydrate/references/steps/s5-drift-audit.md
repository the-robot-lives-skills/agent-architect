# s5 — Drift audit against the scaffold-defect catalog

Fill `{runs_dir}/drift-audit.md` from the checklist below (the app-hydrator skill's
`assets/drift-audit-checklist.md` is the canonical form — use it when present). For
each row check **all three sites**: backend on disk, frontend on disk, and (once a
deployed image exists) the registry tag — a fork can be fixed on disk yet stale in
the image.

Repair loop: a FAIL row is repaired by merging scaffold code (`components/start-app`
is the cleanest copy; `llm-merge-start-app` for staged merges), NOT by hand-patching
first. The step's `on_fail` bounds this at 2 repair attempts, then escalates. The
user may instead WAIVE any row with a named reason — record the reason, never a bare
WAIVED.

## Auth surface (blocking for the oidc lane)

| Check | Where | Pass criteria |
|---|---|---|
| Explicit castore dep | `backend/mix.exs` | `{:castore, "~> 1.0"}` present (mix.lock `optional: true` alone = FAIL) |
| OIDC state/nonce | `sso_controller.ex` | `put_session(:sso_state/:sso_nonce)`, `secure_compare`, session cleared on both paths |
| openid_connect arity | `sso_controller.ex` vs mix.lock | 1.0.x API used with 1.0.x resolved; if fixing arity, state/nonce lands in the SAME change |
| `:sso_session` pipeline | `router.ex` | present, `max_age: 900` |
| SSODomains gate | `auth/sso_domains.ex` | present, fail-closed |
| Entity.ref unwrap | `auth/sso.ex` | `provider_ref/1` defensive unwrap |
| Provider row seeding | `auth/sso.ex` | `ensure_provider_row/1` upsert |

## General scaffold defects

| Check | Where | Pass criteria |
|---|---|---|
| `{:ok,_}` fan-out staleness | repo/entity layers | matches current scaffold pattern |
| Versioned repo `create/3` shadowing | repo modules | matches scaffold |
| `Ecto.UUID.cast` slug guard | lookup helpers | `byte_size == 36` guard before cast (16-byte form is a token, not a UUID) |
| Compile-time `Path.expand(__DIR__)` | asset discovery | none in module attrs (breaks in releases) |
| Provenance | app root | `.base-hydration.yaml` present (s4 committed it — reference the commit) |

## Frontend

| Check | Where | Pass criteria |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | build config / env | resolves to a live host (baked at build — s3 decided it) |
| sso-callback page | `src/app/auth/sso-callback/` | present, calls `ssoExchange` |
| Unlayered styleguide reset | global CSS imports | @noizu/styleguide import not zeroing Tailwind spacing |

## Deployment (recorded now, verified at release)

| Check | Pass criteria |
|---|---|
| Deployed image tag == latest built | registry vs values.yaml (N/A until first release — mark DEFERRED, not PASS) |
| Ingress carve-out ordering | `/auth/sso-callback` (Exact) physically above the `/auth` Prefix rule |
| Hosts in rules AND tls.hosts | all of them — a host missing from tls gets the default cert → Cloudflare 526 |

## Gate

The four mechanical greps (audit file complete, castore, state/nonce, no
`Path.expand(__DIR__)`) are the step's verify; the judge-checked criterion is every
remaining row PASS or WAIVED-with-reason — read the report row by row in the run log.
On the oidc lane the entire Auth surface section is BLOCKING: any FAIL there stops
the run before s7, because OIDC wiring on a drifted auth surface wires the wrong code.
