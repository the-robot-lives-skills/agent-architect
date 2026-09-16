# s3 — Env, DB/Valkey provisioning, fleet registration (USER GATE for live provisioning)

`confirmation: user` — applying provisioning to the SHARED Postgres/Valkey mutates
live infra. Generated-file-only steps (gen-env, .infra-config.yaml edit) need no
gate; pause before anything that executes against the shared instances.

## Env — decide NEXT_PUBLIC_API_URL before any image build

`scripts/gen-env.sh` (in the scaffold) generates `.env` values (frontend/backend/
nginx/SSO/app-domain/cookie-domain). **`NEXT_PUBLIC_API_URL` is baked at Docker build
time.** A wrong value fails every client call SILENTLY (swallowed by `.catch(()=>{})`)
and later presents as "the SSO button is missing". Set it correctly NOW and quote the
decided value into the run log; rebuild the frontend image whenever it changes.

## Provisioning — generated files first, execution gated

The scaffold generated `.start-app-provision/` (provision-postgres.sql,
provision-valkey.acl, summary.txt). Two acceptable paths:

1. **Generated files** (no gate): leave the SQL/ACL for manual application; record in
   the run log where they are and who applies them.
2. **`--execute`** (user gate): the tool applies DB/Valkey provisioning directly.
   Get explicit user approval, then run. Remember: Valkey indices 0–15 on shared
   `app-valkey` are all claimed — the intake decision names the index; if none was
   agreed, STOP and get a plan, do not grab one.

State in the run log which path ran and the provisioning state (roles/DB/ACL exist vs
awaiting manual apply).

## Fleet registration — `.infra-config.yaml`

Register the app so `docker-build` / `deploy-service` / `helm-upgrade` see it:

- `project.projects[].services[]` entry with the app slug, image names, `helm:` stanza
- deploy tier (from intake), namespace (`apps` for `*.noizu.com`)
- TLS secret (`noizu-com-tls` in apps ns; per-domain cert otherwise)

Verify the gate hit is the real services[] entry, not a comment: quote the entry lines
in the run log.

## Liquibase — the schema path

Migrations are **Liquibase** (`backend/db/changelog/`), never `mix ecto.migrate`. The
chart's migrate hook is a no-op. Record the pointer: run `liquibase-shell` for this
app's changelog per `.infra-config.yaml` `liquibase_targets` once the DB exists —
execution is a live-DB mutation, user-gated like everything else here. If the DB was
only provisioned on paper (path 1), record the pointer as a pending item and note it
in the hydration record's Handoff section.

## Gate summary (m2/s3 done-when)

- `.start-app-provision/summary.txt` exists (start-app) or hand-equivalents named (hologram)
- `.infra-config.yaml` carries the services[] entry (grep + eyeball)
- `NEXT_PUBLIC_API_URL` decided and quoted; Liquibase apply pointer recorded
