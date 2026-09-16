# s4 — Evaluate: feasibility scored on the six-dimension rubric

Write `{runs_dir}/feasibility-scores.md` — systematic assessment, not vibes. Score all
six dimensions from the m3 evidence matrix and the s2 transcript.

## The matrix (exact shape the gate greps for)

| Dimension | Score | Key Finding |
|-----------|-------|-------------|
| Technical | 4/5 | Core call works; auth flow needs one workaround |
| Performance | 3/5 | 1.2 s/call — fine for batch, not for interactive |
| Complexity | 3/5 | Production version needs retry + config layers |
| Integration | 4/5 | Clean REST, no SDK required |
| Maintainability | 4/5 | Well-documented, stable API surface |
| Dependencies | 2/5 | Single-vendor API, no SLA on free tier |
| **Average** | **3.3/5** | |

## Scoring guide

- **5** — no concerns, straightforward path to production
- **4** — minor concerns, manageable with known techniques
- **3** — moderate concerns, needs investigation but probably solvable
- **2** — significant concerns, high risk of production issues
- **1** — fundamental blocker or deal-breaker discovered

## Rules

- **Every score traces to evidence.** The gate's judge-check makes the runner state
  where each score comes from in the m3 matrix or s2 transcript. A score you can't
  trace is a vibes score — lower it or find the evidence.
- **Compute the average honestly** to one decimal. The m5 gate re-computes it.
- **Verdict thresholds (m5 applies them):**
  - **GO** — average ≥ 3.5 AND no dimension below 3
  - **GO WITH CONDITIONS** — average ≥ 3.0 with 1–2 dimensions at 2–3
  - **NO-GO** — average < 3.0, OR any single dimension at 1 (automatic no-go)
- Write the threshold math next to the table so m5's recomputation is trivial.
