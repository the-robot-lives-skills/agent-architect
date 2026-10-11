# s1 — Collect intake, verify tooling, confirm clean target

## Intake (fill `{runs_dir}/intake.md`)

Collect the hydration-intake-worksheet fields (already answered via the run inputs —
transcribe them) and confirm the DERIVED values with the user before scaffolding:

| Derived | Rule |
|---|---|
| Web module | `<module>Web` |
| otp_app | `:<slug>` |
| DB name / test DB | from slug |
| Target path | `{inputs.monorepo_root}/projects/{inputs.project_dir}/app` |

Then record the deployment decisions (needed before first deploy, easy to forget):

| Decision | Default / rule |
|---|---|
| Namespace | `apps` for `*.noizu.com` hosts (NOT `apps-ns`) |
| Tier in `.infra-config.yaml` | user picks (deploy tiers complete in order 0→9) |
| TLS secret | `noizu-com-tls` in apps ns; per-domain cert otherwise |
| `NEXT_PUBLIC_API_URL` | normally `https://{inputs.site}/api` — confirm |
| Valkey consumer | shared `app-valkey` indices 0–15 are ALL claimed — a new index needs an explicit plan, never an assumed free one |
| Postgres | which shared instance / new DB name |
| SSO at launch? | `lane` input already answers this |
| Brand art | if wanted, the mockup-direction workflow gates BEFORE theme finalization (this plan notes it; does not gate on it) — generate through the media tool per [`../../../_shared/media-assets.md`](../../../_shared/media-assets.md) |

## Which repo will own the app

Before scaffolding, resolve `{inputs.monorepo_root}/projects/{inputs.project_dir}`:

- If `projects/<dir>` maps into a **Portfolio submodule** (own remote), all app
  commits happen in that submodule on **develop** per submodule convention.
- If the app is tracked directly in the monorepo, commits go to the monorepo
  **main** — never branch/worktree the monorepo root.
- Record which case applies in `intake.md`; s4's commit gate depends on it.

## Preflight

```bash
command -v start-app-scaffold git jq curl mix npm   # all must resolve
test ! -e "{inputs.monorepo_root}/projects/{inputs.project_dir}/app"   # must be dark
test -d "{inputs.monorepo_root}/components/{inputs.scaffold}"          # scaffold source
```

- Target EXISTS → stop and reconcile with the user. This plan never overwrites.
- Scaffold source missing for `hologram-start-app` → the hologram lane is a manual
  copy + substitution (see s2); `start-app` requires the tarball — if
  `components/start-app` changed recently, confirm `build-start-app-tarball` ran or
  the hydration silently misses the fixes.
- Derive all path/host strings shell-side from the inputs; never hand-type domain or
  slug tokens into commands.
