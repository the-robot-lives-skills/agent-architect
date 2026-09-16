# s3 — Measure every success criterion against the recorded evidence

Write `{runs_dir}/evidence-matrix.md`: one numbered row per success criterion from the
framing brief — all of them, in the brief's order.

## Row contract

| # | Criterion | Target | Measured | Pass? |
|---|-----------|--------|----------|-------|
| 1 | Core capability works | Demo shows X | "…quoted output line from the transcript…" | Y |
| 2 | Latency acceptable | < 500 ms | 1,240 ms (timed run, transcript §End-to-end run) | N |
| 3 | Integration feasible | Returns expected shape | Response quoted in transcript | Y |

Rules:

- **Measured is never empty and never an adjective.** Quote the observed evidence: the
  actual output line, the timing, the response body, the error. The m3 gate greps for
  empty cells; the m3 judge-check quotes one row's evidence in the run log.
- **Evidence comes from the s2 transcript**, not from re-running the spike. In
  particular, never re-issue a paid call to "get a cleaner number" — measure what
  happened. (This is why s3 is `idempotent: true`: it rewrites the matrix from
  already-recorded evidence only.)
- **`Pass?` is explicit Y or N** on every row. A criterion that couldn't be measured
  because the spike died before reaching it is N with the blocker quoted — partial
  findings feed the NO-GO path; they do not get excused.
- **A killed spike** (kill criterion fired in s2): measure whatever the partial run
  supports, mark the rest N/blocked, and proceed — the evaluation and verdict gates
  handle the negative outcome as a first-class result.
