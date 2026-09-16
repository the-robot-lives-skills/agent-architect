# s2 — Run the scaffold (token substitution + provenance write)

Local-tree writes only — no user gate. Not idempotent: a re-run after a crash
RE-verifies `done_when` instead of re-executing (the tool refuses an existing target).

## start-app (the tooling path)

```bash
start-app-scaffold \
  --project-dir {inputs.project_dir} --slug {inputs.slug} --module {inputs.module} \
  --app-name "{inputs.app_name}" --tagline "{inputs.tagline}" \
  --site {inputs.site} --theme {inputs.theme}
# default target: projects/<project-dir>/app under the monorepo checkout
```

The tool extracts `start-app.tar.gz`, substitutes the 15 `__TOKEN__` placeholders,
renames scaffold identity (`Starter`/`StarterWeb`/`:starter` → the project module),
and writes `.base-hydration.yaml` (schema `noizu.start_app.base_hydration.v1`: source
template path, tarball path + **md5**, tool, timestamp, args, derived names) plus
`.start-app-provision/` (helm-values, provision-postgres.sql, provision-valkey.acl,
summary.txt).

The 15 tokens (for the hologram manual path and for auditing the result):

```
__SLUG__ __ELIXIR_MODULE__ __WEB_MODULE__ __OTP_APP__ __OTP_APP_WEB__
__PROJECT_DIR__ __TARGET__ __HELM_MODE__ __HYDRATED_AT__
__DB_NAME__ __DB_NAME_TEST__ __FRONTEND_NAME__ __HOST_PORT__
__SOURCE_TEMPLATE__ __TARBALL_PATH__ __TARBALL_MD5__
```

## hologram-start-app (manual path)

No tarball, no scaffold tool: copy `components/hologram-start-app` to the target and
apply the SAME token substitution by hand (perl -pi over the tree). Backend/auth code
is byte-identical to start-app, so all downstream gates are unchanged. Known trap:
the hologram-start-app Helm chart has install-blocking defects (fixed downstream in
timely, not upstream) — diff against `projects/timely.noizu.com` chart usage before
first deploy, and watch for compile-time `Path.expand(__DIR__)` asset discovery
(resolves to `[]` in a release while `/health` still 200s).

## Verify before declaring done

```bash
test -f "{inputs.monorepo_root}/projects/{inputs.project_dir}/app/mix.exs"
test -s "{inputs.monorepo_root}/projects/{inputs.project_dir}/app/.base-hydration.yaml"
```

The full token/Starter sweep is s4's gate — do not hand-wave it here.
