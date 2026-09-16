# s5 — Write the GO/NO-GO report and state the verdict

Write `{runs_dir}/go-nogo-report.md` — the decision document for a reader who wasn't
there. This plan's product is the DECISION; the report is its permanent record.

## Section contract (≥5 `## ` sections; m5 gate greps for them)

1. **`## Hypothesis & Criteria Results`** — the hypothesis from the brief, then the
   criteria table: Target vs Actual vs Pass? per row (from the m3 matrix).
2. **`## Feasibility Scores`** — the m4 table + average, verbatim.
3. **`## Key Findings`** — the 2–3 most important discoveries, ranked.
4. **`## Risks & Mitigations`** — each risk with severity (H/M/L) and a mitigation.
5. **`## Recommendation & Next Steps`** — the verdict line at section top, then 2–3
   sentences of rationale, then the concrete next step.

The verdict line is machine-greppable, exactly one of:

- `Recommendation: GO — <one-line qualifier>`
- `Recommendation: GO WITH CONDITIONS — <the conditions, one line>`
- `Recommendation: NO-GO — <the decisive finding, one line>`

Close the report with an **Artifacts** note: where `{inputs.spike_dir}/` lives and that
it is throwaway — safe to delete once the report stands.

## The verdict rule (this plan's honesty core)

Apply the rubric to `{runs_dir}/feasibility-scores.md` and let the math pick the word:

- **GO** — average ≥ 3.5 AND no dimension below 3
- **GO WITH CONDITIONS** — average ≥ 3.0 (conditions = the 2–3-scored dimensions'
  risks, named)
- **NO-GO** — average < 3.0, OR any dimension at 1

The runner re-computes the average from the score table and states the recomputation
in the run log. **A NO-GO or GO WITH CONDITIONS backed by the evidence is a fully
valid COMPLETE.** The gate is the verdict's evidence, not its direction — a run is
never failed for concluding "no", and never allowed to conclude "yes" the scores
don't support. Kill-early-kill-cheap is the discipline this plan exists to enforce.

## Next steps per verdict

- **GO** — immediate next step, following step, rough production timeline.
- **GO WITH CONDITIONS** — the named conditions as the first work items.
- **NO-GO** — what was learned (the findings survive the concept), and whether a
  fundamentally re-scoped spike or a different approach deserves the next run.
