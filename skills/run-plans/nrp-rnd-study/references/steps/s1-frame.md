# s1 — Structure the question into a falsifiable hypothesis and mint the EXP log

Write `{runs_dir}/experiment-log.md`. This file is the run's single source of truth —
every later gate greps its Status line, and every later section builds on what you
write here. The question is structured while changing it is still free.

## Section contract

1. **Header** — `# Experiment: EXP-YYYY-NNN <Short Title>`. Mint the next id in the
   sequence for this workspace: year from today, zero-padded 3-digit counter (scan for
   existing `EXP-*` ids if any; otherwise `001`).

2. **`## Status: Proposed`** — the state-machine line, exactly this form. It changes
   only via a dated Status History entry (see below).

3. **`## Status History`** — seed it with the minting transition:

   ```
   - 2026-09-16: (new) → Proposed
   ```

   One line per transition, form `- YYYY-MM-DD: <old> → <new>`. The m5 gate requires
   ≥4 such lines, so every state the run passes through gets exactly one.

4. **`## Research Question`** — one sentence: `{inputs.question}`, tightened. Name the
   question type (comparative, causal, exploratory, diagnostic, measurement) — it
   drives the s2 methodology choice.

5. **`## Hypothesis`** — both poles, in the template shape:

   ```
   **H1:** If <manipulation/condition X>, then <measurable Y> (<direction/size>).
   **H0:** <what "no effect" looks like — the observation that rejects H1>.
   ```

   Operationalize `{inputs.success_signal}` here: H1's Y must be a thing you can
   measure in m4, not a vibe. If the signal needs the full m2 criteria table to pin
   down, say so explicitly and defer — but H1 must already name *what* gets measured.
   **Falsifiability check:** if no conceivable observation would count against H1,
   it is an opinion — rewrite it.

6. **`## Assumptions & Known Confounds`** — what you're taking for granted and what
   already threatens validity. s2 expands this into the Variables block.

Leave the remaining template sections (`## Variables`, `## Method`,
`## Success Criteria`, `## Data Collection`, `## Results`, `## Conclusions`,
`## Next Steps`) as empty stubs — s2–s5 fill them; the m1 gate does not require them.

> Source: research-and-development skill, Phases 1–2 (question formation, hypothesis
> formation) and the experiment-log format. When the skill is installed, load it for
> the scoping and operationalization worksheets; this guide is the fallback contract.
