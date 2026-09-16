# s4 — Analyze the data against the pre-registered thresholds

Write `{runs_dir}/analysis.md` from `{runs_dir}/raw-data/` and the collection log —
nothing else. **Nothing is re-run to get a cleaner number**: if the data says no, the
analysis says no. Close with the `Analyzed` transition.

## Section contract

1. **`## Results`** — one row per success criterion from the m2 table, measured value
   beside its threshold:

   ```
   | Metric | Threshold | Measured | Verdict |
   | p95 latency | < 200 ms | 148 ms | pass |
   ```

   Every number quotes its source in `raw-data/` (file + location) or states the
   derivation from raw values. The m4 gate requires a real criterion table here —
   ≥3 markdown table rows — and the runner re-checks the deciding number against the
   raw data.

2. **`## Conclusions`** — the checklist from the skill, all of it:

   - **H1 supported?** Yes / No / Inconclusive — per the pre-registered thresholds,
     not post-hoc reframings
   - **Effect size** — how big the effect is, not just whether it clears significance
   - **Alternative explanations** — at least one named and addressed (the confounds
     from m2; what else could produce this result?)
   - **Confidence** — High / Medium / Low, with what would raise it
   - **Caveats** — limitations: sample, duration, deviations from the collection log

3. Optional `## Visualizations` — charts that earn their place; each derived from raw
   data by a stated computation.

## Close the state

Flip the log: `## Status: Analyzed` plus the dated transition
(`- YYYY-MM-DD: Collected → Analyzed`), and summarize the key findings into the log's
`## Results` section (the analysis file is the full record; the log section is the
state machine's summary).

A falsified H1 with clean evidence is a **good outcome** — the skill's fifth principle:
findings over outcomes. Do not soften it; s5 publishes it as-is.

> Source: research-and-development skill, Phase 5 (analysis) and its analysis
> checklist (clean/validate, confounds, appropriate tests, visualize, effect size,
> alternatives, confidence, limitations). This guide is the fallback contract.
