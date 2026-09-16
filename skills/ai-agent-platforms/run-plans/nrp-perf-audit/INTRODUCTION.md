# INTRODUCTION — nrp-perf-audit

## Purpose

Take one web target from "feels slow?" to a measured, verdict-per-route performance
audit: Core Web Vitals captured from real tool traces and mechanically compared against
thresholds, network/caching analysis with named offenders, a layout-shift/font-loading
snapshot, codebase bundle analysis where a repo exists, and a report whose every verdict
carries the number that produced it. The run measures and reports; fixing is an explicit
handoff.

## Inputs a run needs

| Input | Ask | Required | Default |
|---|---|---|---|
| `target_url` | Target URL including scheme (local dev server or production) | yes | — |
| `routes` | Comma-separated routes to audit | no | `/` |
| `device_profile` | `mobile-mid-tier` (Lighthouse default mobile emulation) or `desktop` | no | `mobile-mid-tier` |
| `lcp_target_ms` | LCP pass threshold (web.dev good = 2500) | no | `2500` |
| `inp_target_ms` | INP pass threshold (web.dev good = 200; lab-INP directional caveat applies) | no | `200` |
| `cls_target` | CLS pass threshold (web.dev good = 0.1) | no | `0.1` |

## Artifacts out

In the run directory (`runs/nrp-perf-audit/<run_id>/`):

- `env-notes.md` — device/throttling profile, measurement path (chrome-devtools MCP or
  Lighthouse CLI), tool versions, `inp_source` flag
- `raw/index.json` + `raw/cwv-<slug>.json` — raw tool output per route
- `cwv-results.csv` — route,metric,value rows (lcp_ms, inp_ms, cls)
- `cwv-verdicts.csv` — route,metric,value,threshold,verdict (bundled `cwv-gate.sh`)
- `network-audit.md` — render-blocking resources, Top Payload Offenders, cache posture
- `ux-snapshot.md` — layout-shift culprits, font-loading posture
- `codebase-analysis.md` — framework/bundler flags, or `no_codebase: <reason>`
- `perf-audit-report.md` — terminal audit report (≥ 6 sections, verdict per route,
  ranked opportunities, remediation handoff)

## Milestones

1. **Environment & Measurement Tooling** — target reachable, tooling proven by a smoke
   capture, profile recorded
2. **Core Web Vitals Measurement** — per-route battery, mechanical extraction, verdicts
   (user-confirmed against production)
3. **Network & Caching Analysis** — blocking resources, payload offenders, cache headers
4. **Layout/Font Snapshot & Codebase Analysis** — CLS culprits, fonts, bundle flags
5. **Audit Report & Handoff** — the report; opportunities ranked by estimated impact

## Tooling

- chrome-devtools MCP trace path (web-perf's native path) or Lighthouse CLI fallback —
  one raw JSON per route either way
- `bundled/cwv-gate.sh` — validates the CSV, computes verdicts, checks report coverage
  (bash + awk stdlib only)
- node/npx, curl, jq (required CLI utilities)
