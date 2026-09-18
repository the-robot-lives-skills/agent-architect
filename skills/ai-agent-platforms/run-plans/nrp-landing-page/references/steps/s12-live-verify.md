# s12 — Live verification and launch record

The release merged; CI built the sha image and bumped the chart tag; ArgoCD syncs from
chart-repo main. Now prove the served page matches the authored copy — evidence, not
optimism.

## 1. Extract copy markers

Write `{runs_dir}/markers.txt` — one phrase per line, at least two lines:

- the hero headline (exact string from `copy.md`)
- the primary CTA label
- (campaign-class) the footer disclosure line

Markers must be plain text that appears verbatim in served HTML — no markdown syntax,
no entities.

If this run added a new server route (e.g. a Next route handler), curl the route live
and assert the expected status and body — its ingress path rule must already be in the
release PR from s11, ordered ahead of any broader prefix routed elsewhere.

## 2. Wait out the deploy, then verify

The observed signature (kingofthepeople, 09-07): CI ~2.5min → tag-bump commit on main →
ArgoCD can sit "Synced/Healthy" at the PRE-bump revision for ~10 minutes because desired
state matches the cluster until the next repo refresh sees the bump. So:

```sh
{plan_root}/bundled/verify-landing.sh live https://{inputs.domain} {runs_dir}/markers.txt
```

If it fails on stale content but CI is green: check
`kubectl get application <app> -n argocd` — the fix is a hard-refresh annotation
(`argocd.argoproj.io/refresh=hard`), NEVER a manual re-sync. Cloudflare cache on these
sites is DYNAMIC/pass-through — it is not the cause; don't purge first, diagnose first.

## 3. Write the launch record

`{runs_dir}/launch-verify.md` — the run's closing artifact:

- timestamp, plan version, run id
- each live check (HTTP 200, markers, og:image resolving at 1200x630, robots/sitemap/
  llms.txt live) with PASS/FAIL and the command output quoted
- what is live: image tag (`web:sha-…`) or the release merge SHA
- any deviations from the plan and why

If a check cannot pass after two repair attempts (s12 `on_fail`), the record still gets
written — with the failing check, the diagnostic, and the escalation named. A launch
record that hides a failure is worse than no launch.

## 4. Control before alarm

Before declaring a production defect from a browser symptom, run a control (a static
page on the same origin) and separate lag from a hard freeze. Prefer a headless probe
(puppeteer in the scratchpad: event-loop lag, rAF/s, longtasks, CPU profile) over the
Chrome extension when the host is loaded.

Capture fallback: when the Chrome MCP extension disconnects or freezes, take the review
stills with puppeteer from the scratchpad at 1440x900 and 390x844; save under
`{runs_dir}/design-review/screens/` with an INDEX.

## 5. Close out

- Confirm monorepo gitlink bump if this repo is a portfolio submodule (optional — does
  not deploy, keeps checkouts aligned).
- Report COMPLETE with the launch record as the evidence bundle; mention the
  `nrp-release-promote` handoff if any fleet-wide promotion remains.
