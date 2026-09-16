# s5 — Conclude: write the findings document and close the log

Write `{runs_dir}/findings.md` — the study's public deliverable — and close the
experiment log at its terminal state. If `{inputs.publish_target}` is set, write
toward that format (decision memo, article, KB entry, executive summary) instead of
retrofitting later.

## Findings document contract — ≥6 sections

1. **`## Summary`** — the answer in one paragraph, with the confidence level.
2. **`## Research Question`** — `{inputs.question}`, restated.
3. **`## Hypothesis & Success Criteria`** — H1/H0 and the pre-registered thresholds.
4. **`## Method`** — methodology, sample, duration — brief, with a pointer to the
   experiment log for full detail.
5. **`## Results`** — the criterion table with measured values; the deciding numbers
   quoted from raw data.
6. **`## Conclusions`** — **`H1 supported?`** Yes/No/Inconclusive, confidence, effect
   size, caveats.
7. **`## Limitations & Next Steps`** — what this study can't say, and the follow-up
   experiments or decisions it enables.
8. **`## Publication`** — final disposition, written as `pending` here; s6 replaces
   it with `Published to <target> (<date>)` or `Not published — no external target`.

The m5 gate greps for ≥6 `## ` sections, the `H1 supported` line, and the Publication
section — write them under exactly these headings.

## Close the log

Flip to a terminal state:

- **Complete** — `## Status: Complete`, transition `- YYYY-MM-DD: Analyzed → Complete`.
  The normal close for a study that produced an answer.
- **Abandoned** — `## Status: Abandoned`, transition from whatever state held, and a
  concrete reason in the log (falsified, infeasible, superseded, spend-capped).
  **An abandoned study that answers the question IS a valid COMPLETE** — write
  findings.md anyway, from whatever evidence was gathered. What is never valid: a
  log that quietly stops, or findings that answer a question the data wasn't asked.

The gate grades the conclusion's **evidence**, never its direction — a falsified H1
and a confirmed H1 pass identically if the numbers are real.

> Source: research-and-development skill, Phases 5–6 and the publication formats by
> audience. This guide is the fallback contract.
