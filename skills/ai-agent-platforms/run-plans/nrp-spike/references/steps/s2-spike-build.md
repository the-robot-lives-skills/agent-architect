# s2 — Build the minimal spike and run it end to end

Build the smallest thing that tests the hypothesis from `{runs_dir}/framing-brief.md`
— nothing more. The deliverable of this step is not software; it is
`{runs_dir}/spike-transcript.md`, a faithful record of what was built and what happened
when it ran.

## Spike rules (from rapid-prototype — follow even when they itch)

1. **Start from the riskiest part** — attack the unknown first, not the scaffolding.
2. **Hardcode everything** — config, data, tokens, paths. Parameterize nothing.
3. **Skip error handling** — happy path only. If it fails, you'll see it.
4. **No tests** — the end-to-end run IS the test.
5. **Log liberally** — print everything you'll need to fill the m3 matrix later.
6. **Throwaway by contract** — code lives in `{inputs.spike_dir}/`, never in a repo,
   never polished. Its disposition is noted in the m5 report.

## Transcript contract

`{runs_dir}/spike-transcript.md` carries, in order:

- **Build notes** — key decisions and surprises, one line each (first entry postdates
  framing-brief.md — the final checklist enforces the ordering).
- **`## Halfway checkpoint`** — at 50% of the s1 effort budget, record which signal held:
  | Signal | Action |
  |--------|--------|
  | Converging — core question becoming answerable | Continue |
  | Diverging — unexpected complexity | Pivot scope or call it early |
  | Blocked — external dependency not working | Document, skip to m3 with partial findings |
- **`## End-to-end run`** — the run command and its REAL output in a fenced code block.
  **Success and failure both satisfy this gate** — a crash, a wrong output, or a blown
  threshold is evidence the m3/m4 gates consume. Only a spike that never executed fails
  m2. Do not iterate past the timebox chasing a pass: the first honest end-to-end run
  is the evidence.

## Kill criteria fire mid-build?

Stop building. Record the kill in the transcript, run whatever partial execution is
safe and free, and proceed to m3 — a killed spike evaluates to NO-GO with evidence,
which is a fully valid COMPLETE for this plan.

## Spend

Any spend above `{inputs.spend_cap}` (paid API calls, provisioned infra) requires
explicit user approval BEFORE the money moves — pause, get the approval, log it in the
run log. This step is `idempotent: false` for exactly this reason: re-execution can
re-spend. Resume re-verifies via `done_when` instead of re-running.
