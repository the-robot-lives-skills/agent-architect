# s1 — Frame the question into hypothesis + testable criteria + kill criteria

Write `{runs_dir}/framing-brief.md` BEFORE any code exists. This is the plan's core
discipline: the question is decomposed while changing it is still free. Everything
later — the spike's scope, the evidence rows, the scores, the verdict — traces back to
this brief.

## Section contract

1. **`## Hypothesis`** — the one testable claim, in the template shape:

   > "We believe that **{inputs.approach}** can **[capability]** within
   > **[constraint]**, which would enable **[value]**."

   Restate `{inputs.question}` above it so the brief answers the question the run was
   asked, not a neighboring one.

2. **`## Success Criteria`** — a table of **at least 3** rows. Every row names a
   concrete threshold and a measurement method — never an adjective:

   | Criterion | Threshold | Measurement |
   |-----------|-----------|-------------|
   | Core capability works | Binary yes/no | Demo shows X |
   | Latency acceptable | < N ms per call | Timed run of the spike |
   | Integration feasible | Connects and returns expected shape | One real call, output quoted |

   Good criteria are decidable in m3 from the transcript. If a row can't name HOW it
   gets measured, it isn't a criterion yet — fix it here, not in m3.

3. **`## Kill Criteria`** — the conditions under which the run stops building and goes
   straight to evaluate with partial findings. Name at least 2, e.g. "the API has no
   path to the capability after N honest attempts", "cost of further probing exceeds
   {inputs.spend_cap}". A fast NO-GO is a deliverable, not a failure — kill criteria
   are what make the NO-GO cheap and early.

4. **`## Anti-Scope`** — 3–5 things explicitly NOT built (no auth, no persistence, no
   error handling, no tests, no styling). This is the scope-creep killer; write it
   before enthusiasm writes it for you.

5. **`## Timebox`** — the effort budget for s2: `{inputs.timebox}` translated into a
   bounded number of build/test iterations, agreed with the user, with the halfway
   checkpoint at 50%.

## Why before code

The runner's final checklist enforces ordering: the s2 transcript's first entry must
postdate this brief. Criteria written after the spike are rationalizations of whatever
got built — the whole evidentiary value of the run rests on this file existing first.
