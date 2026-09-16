# s9 — Write the hydration record and handoffs

Write `{runs_dir}/hydration-record.md` with EXACTLY these six `## ` sections (the
gate greps `^## ` ≥ 6 and the two handoff plan names):

## Intake
The worksheet answers, derived values as confirmed, deployment decisions (namespace,
tier, TLS secret, `NEXT_PUBLIC_API_URL`, Valkey index plan, Postgres instance), which
repo owns the app, and the lane/scaffold chosen.

## Scaffold & Provisioning
Tool + invocation used (or the hologram manual path), provisioning state — what
executed (user-gated) vs what awaits manual application — the `.infra-config.yaml`
services[] entry (quote it), and the Liquibase apply state/pointer (pending is a
legal state; name who applies it).

## Hydration Manifest
The s4 results: token/Starter sweep output, `.base-hydration.yaml` contents summary
(source template, tarball md5, timestamp), and the owning-repo commit line — this is
the provenance future Lane 2 merges will read.

## Drift Audit
Reference `{runs_dir}/drift-audit.md`; summarize PASS/WAIVED counts, quote any WAIVED
reasons verbatim, and note anything DEFERRED (deployment rows pre-release) with when
it should be re-checked (at first release, via nrp-release-promote).

## Lane Result
- **base**: mix test summary line + frontend build summary line, quoted.
- **oidc**: the five killer-test results with their evidence lines (providers listing,
  Location header with state/nonce, both sha256 digests, token-probe class,
  round-trip outcome), plus the `{runs_dir}/sso-wiring.txt` reference.

## Handoff
Name both plans and what each picks up — the gate greps for both names:

- **nrp-release-promote** — the hydrated repo still needs its develop → main release
  before anything serves; note any DEFERRED deployment drift rows to re-check then.
- **nrp-go-live-hostname** — if https://{inputs.site} is dark (no DNS/TLS/ArgoCD
  wiring), that plan lights it up after the release lands.

Also record any pending user actions (manual provisioning applies, Liquibase run,
Valkey index plan confirmation) as explicit pointers, not prose.
