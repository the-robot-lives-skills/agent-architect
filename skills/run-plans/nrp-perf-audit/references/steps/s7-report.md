# s7 — Write the performance audit report

Terminal artifact. Every verdict is computed from `{runs_dir}/cwv-verdicts.csv`; every
number traces to a file under `{runs_dir}/raw/`. The report never optimizes — it ranks
and hands off.

> Output shape follows **web-perf** (SKILL.md "Output Format"), extended with per-route
> verdict blocks. If the skill is absent, this guide is self-sufficient.

## Required structure — at least six `##` sections

The m5 gate counts `^## ` headings (≥ 6) and the bundled `report-check` requires every
scoped route to appear with a PASS/FAIL token. This layout satisfies both:

1. `## Executive Verdict` — one paragraph: how many routes passed, the single biggest
   measured problem, and whether the site is already excellent (web-perf's rule: a site
   with 200ms LCP and 0 CLS gets told so, plainly).
2. `## Measurement Context` — target, routes, `{inputs.device_profile}`, tooling path,
   lab-INP caveat (`inp_source` from env-notes.md: lab INP is directional, TBT proxy
   even more so), thresholds used (LCP ≤ {inputs.lcp_target_ms}ms, INP ≤
   {inputs.inp_target_ms}ms, CLS ≤ {inputs.cls_target}).
3. `## Core Web Vitals Summary` — one table, all routes: route | LCP | INP | CLS |
   verdict. Numbers only from `{runs_dir}/cwv-verdicts.csv`.
4. `## Route Verdicts` — one subsection per scoped route; each states the route name
   and a PASS or FAIL per metric with the measured number beside it. The route string
   must appear verbatim (report-check greps it). FAIL rows name the dominant cause from
   s4–s6 evidence.
5. `## Top Issues` — prioritized findings with estimated impact (high/medium/low), each
   tied to measured numbers ("render-blocking app.css 210KB, est. -600ms FCP on all
   routes"). Skip 0ms-impact items per web-perf.
6. `## Network & Caching Findings` — rollup of s4: offenders, blocking, cache posture,
   compression gaps.
7. `## Codebase Findings` — rollup of s6 (or the no-codebase statement).
8. `## Ranked Opportunities` — exact heading (m5 gate). Ranked by estimated impact
   descending; each item specific and quantified ("compress hero.png 450KB → WebP,
   est. -800ms LCP on /" — never "optimize images"). If nothing clears the bar, state
   that explicitly in one line under the heading.
9. `## Handoff` — this run measured; it fixed nothing. Remediation flows through
   **nrp-code-audit** (each ranked opportunity is a ready-made finding); CWV failures on
   public routes flag **nrp-seo-baseline**. Raw evidence index:
   `{runs_dir}/raw/index.json`.

## Honesty rules

- Numbers come from the CSV, never from memory or re-derivation. If a number is missing,
  fix s3, not the prose.
- Lab-INP directional caveat appears wherever an INP verdict is stated.
- Do not inflate: a clean site gets a clean report; opportunities ranked by real
  estimated impact only.
