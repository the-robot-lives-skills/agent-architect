# s2 — Design the minimum viable experiment into the log

Design the smallest experiment that can decisively answer the question — resist testing
everything at once. Write the design into `{runs_dir}/experiment-log.md` and close with
the `Designed` transition. **Thresholds written here are pre-registered**: they do not
move after data exists, and the final checklist enforces it.

## Section contract

1. **`## Variables`** — all four, in the template shape:

   ```
   - **Independent:** what you manipulate (or the groups/conditions compared)
   - **Dependent:** what you measure — the Y from H1, made concrete
   - **Controlled:** what you hold constant, and how
   - **Confounds:** known threats to validity, each with a mitigation
   ```

   Name **at least one confound with its mitigation** — confirmation, survivorship, and
   selection bias are the defaults, not the exceptions. If the **threat-modeler** skill
   is installed, run its lens over the design: where could this result be gamed, and
   which ablation would distinguish the claimed mechanism from a cheaper explanation?

2. **`## Method`** — the methodology + why, chosen by question type:

   | Question type | Method |
   |---|---|
   | Comparative | A/B test, benchmark |
   | Causal | Controlled experiment |
   | Exploratory | Survey, observational study |
   | Diagnostic | Root-cause analysis, elimination |
   | Measurement | Instrumentation, sampling |

   State the **sample size / duration** (or the observational equivalent — sessions
   observed, queries profiled, documents reviewed) and the **data collection
   procedure**: what gets recorded, where it lands (`{runs_dir}/raw-data/`), in what
   format. Someone else must be able to replicate the study from this section alone.

3. **`## Success Criteria`** — one row per criterion, each naming metric, operator,
   threshold, and the conclusion it triggers:

   ```
   | Metric | Operator | Threshold | → Conclusion |
   | p95 latency | < | 200 ms | H1 supported |
   | error rate | > | 1% | H0 supported |
   ```

   Include at least one criterion that would **reject** H1 — a design that can only
   confirm is not an experiment. Every row must be decidable in m4 from the raw data.

## Close the state

Flip the log: `## Status: Designed` and append the dated transition to Status History
(`- YYYY-MM-DD: Proposed → Designed`). If design work exposes the question as
unanswerable with available resources, that is a finding: abandon through the log
(reason recorded) rather than laundering the failure into a later milestone.

> Source: research-and-development skill, Phase 3 (experiment design) and
> `references/methods/` (one file per method type). This guide is the fallback contract.
