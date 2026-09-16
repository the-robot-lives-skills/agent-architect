---
name: nrp-perf-audit
description: Executable run plan that audits one web target's performance — per-route Core Web Vitals (LCP/INP/CLS) measured by trace or Lighthouse and mechanically compared against thresholds, network/caching analysis, layout-shift and font snapshot, codebase bundle analysis, and a verdict-per-route audit report. Use via the run-planner runner.
---

# nrp-perf-audit — Web Performance Audit with CWV Verdicts

Gate-by-gate execution of the web-perf skill's five-phase audit (trace, Core Web
Vitals, network, a11y-adjacent snapshot, codebase analysis) for one target: measurements
landed as raw tool JSON, extracted mechanically into a CSV, compared against the run's
thresholds by a bundled checker, and reported as pass/fail verdicts with the measured
numbers beside every verdict.

## When to use

- Periodic perf health check on a site or app (per-release or per-quarter).
- Before/after a performance intervention — same thresholds, comparable numbers.
- Collecting quantified findings to feed a remediation pass (nrp-code-audit).

## How to run

Do not execute this skill ad hoc — invoke it through the **run-planner** runner, which
parses `plan.yaml`, collects inputs (target URL, routes, device profile, CWV
thresholds), walks the milestone gates, and resumes safely after interruptions.

> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).
> For the audit methodology this plan promotes, see **web-perf** (its Phases 1–5).

## What a run produces

Under the run directory (`runs/nrp-perf-audit/<run_id>/`):

- `env-notes.md` — profile, tooling path, lab-INP source flag
- `raw/` — raw tool JSON per route (the reproducibility trail) + `index.json` manifest
- `cwv-results.csv` / `cwv-verdicts.csv` — measurements and threshold verdicts
- `network-audit.md`, `ux-snapshot.md`, `codebase-analysis.md` — phase evidence
- `perf-audit-report.md` — the terminal artifact: per-route verdicts, ranked
  opportunities with estimated impact, remediation handoff

## Related plans

- **nrp-code-audit** — remediation vehicle for the ranked opportunities (related).
- **nrp-seo-baseline** — CWV feed search rankings; failing public-route verdicts flag
  the SEO track (related).

## Scope boundaries

This plan does NOT apply fixes, tune builds, deploy, or run full WCAG audits — it
measures, attributes, ranks, and hands off. The s3 measurement battery is
user-confirmed; repeated headless loads against production are real traffic.
