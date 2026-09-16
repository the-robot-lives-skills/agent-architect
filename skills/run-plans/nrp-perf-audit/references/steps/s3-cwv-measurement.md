# s3 — Measure Core Web Vitals per route and compute verdicts

This is the plan's spine: real measurements, mechanical comparison. No adjectives.

**Confirmation gate:** this step runs a headless page load per scoped route. Against a
production host that is real traffic and real load — the runner waits for explicit user
approval. For a localhost/dev target the user still confirms, but it is a cheap yes.
Subsequent re-runs of this step (repair attempts, resume) inherit that approval.

> For the full methodology, see **web-perf** (SKILL.md Phases 1–2). Its thresholds,
> insight names, and Lighthouse fallback are reproduced below so this step degrades
> cleanly without the skill.

## 1. Run the battery

For **each** scoped route in `{runs_dir}/raw/index.json` (status pending), capture raw
tool output exactly as in s2 (same path choice, same slug rule):

- chrome-devtools MCP: `navigate_page` → `performance_start_trace(autoStop: true,
  reload: true)` → export trace/insight JSON to `{runs_dir}/raw/cwv-<slug>.json`.
- Lighthouse CLI: `npx lighthouse '{inputs.target_url}<route>' --output=json
  --output-path='{runs_dir}/raw/cwv-<slug>.json' --chrome-flags='--headless'`
  (add `--preset=desktop` when `{inputs.device_profile}` is `desktop`).

Update each route's `status` to `captured` in `raw/index.json` as you go.

## 2. Extract metrics (mechanical one-liners)

Lighthouse JSON:

```bash
jq '.audits["largest-contentful-paint"].numericValue' '{runs_dir}/raw/cwv-<slug>.json'   # LCP (ms)
jq '.audits["interaction-to-next-paint"].numericValue
    // .audits["total-blocking-time"].numericValue' '{runs_dir}/raw/cwv-<slug>.json'     # INP or TBT proxy (ms)
jq '.audits["cumulative-layout-shift"].numericValue' '{runs_dir}/raw/cwv-<slug>.json'    # CLS (unitless)
```

chrome-devtools MCP: `performance_analyze_insight(insightSetId: <from trace>,
insightName: "LCPBreakdown" | "CLSCulprits")` for LCP/CLS; long-interaction/EventTiming
data for INP. Insight names vary across DevTools versions — if one doesn't resolve, list
available insights from the trace response (per web-perf's caveat).

Units: record LCP and INP in **milliseconds**, CLS unitless — the CSV and thresholds are
all ms-based.

**INP honesty rule:** INP is a field metric; lab traces approximate it. Record
`inp_source: inp` in env-notes.md if real interaction-to-next-paint data exists, else
`inp_source: tbt` — and the report (s7) must carry the same caveat. Either way the value
lands in the `inp_ms` column and is compared to `{inputs.inp_target_ms}`, directionally.

## 3. Write the CSV

`{runs_dir}/cwv-results.csv` — header exactly `route,metric,value`, one row per
route×metric (`lcp_ms`, `inp_ms`, `cls`):

```
route,metric,value
/,lcp_ms,2140
/,inp_ms,180
/,cls,0.03
/pricing,lcp_ms,3100
/pricing,inp_ms,260
/pricing,cls,0.12
```

## 4. Compute verdicts

```bash
'{plan_root}/bundled/cwv-gate.sh' validate '{runs_dir}/cwv-results.csv'
'{plan_root}/bundled/cwv-gate.sh' verdicts '{runs_dir}/cwv-results.csv' \
  {inputs.lcp_target_ms} {inputs.inp_target_ms} {inputs.cls_target} \
  > '{runs_dir}/cwv-verdicts.csv'
```

`validate` is the m2 gate: nonzero unless every route has all three numeric metrics.
`verdicts` always exits 0 — a FAIL verdict is a finding, not a run failure. The audit
completes and reports even when every route fails; optimizing is the nrp-code-audit
handoff, not this run.

## Thresholds (defaults; the run's inputs override)

| Metric | Good (pass) | Needs improvement | Poor |
|---|---|---|---|
| LCP | ≤ 2500ms | ≤ 4000ms | > 4000ms |
| INP | ≤ 200ms | ≤ 500ms | > 500ms |
| CLS | ≤ 0.1 | ≤ 0.25 | > 0.25 |
