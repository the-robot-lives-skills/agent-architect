---
name: nrp-rnd-study
description: Executable run plan that takes a research question to published findings — structures the question into a falsifiable hypothesis, designs the minimum viable experiment with controls and pre-registered thresholds, runs data collection with deviations logged, analyzes the metrics against those thresholds, and concludes with a findings document — all tracked through the EXP-YYYY-NNN experiment log whose Status line is the gate spine. A falsified or abandoned-but-answered study is a fully valid run.
---

# nrp-rnd-study

Takes a question from "I wonder whether...?" to a defensible, publishable answer in one
run — the research-and-development skill's six-phase workflow (Question / Hypothesis /
Experiment Design / Data Collection / Analysis / Publication), promoted into an
executable plan. The manifest (`plan.yaml`, `noizu.run-plan/v1`) is normative — this
file orients; the runner executes from the manifest.

## The study shape (30 seconds)

1. **Frame (m1)** — structure the question and mint the experiment log: an
   `EXP-YYYY-NNN` id, a one-sentence research question, **H1** in if-X-then-Y form,
   **H0** stating what "no effect" looks like, and a dated Status History. Falsifiability
   first: a hypothesis that can't be proven wrong is an opinion.
2. **Design (m2)** — the minimum viable experiment, written into the log before any
   data exists: Independent / Dependent / Controlled / Confounds variables, the Method
   with sample size and duration, and Success Criteria rows of *metric, operator,
   threshold → conclusion*. Thresholds are pre-registered here; they do not move later.
3. **Run (m3)** — execute the protocol: raw data lands untouched in
   `{runs_dir}/raw-data/`, every deviation from the method is logged as it happens,
   and the log closes at `Status: Collected`.
4. **Analyze (m4)** — metrics vs hypothesis: each criterion's measured value beside its
   threshold with a verdict, effect size not just significance, at least one alternative
   explanation addressed, a confidence level assigned. Analysis reads the preserved raw
   data — nothing is re-run to get a cleaner number.
5. **Conclude & publish (m5)** — the findings document (≥6 sections: Summary, Research
   Question, Hypothesis & Success Criteria, Method, Results, Conclusions, Limitations &
   Next Steps, Publication) and the log's final transition to `Complete` or `Abandoned`
   with reason. If `{inputs.publish_target}` is set, s6 publishes — with explicit user
   approval, since sending is irreversible.

## Standing rules this plan encodes

- **The Status line is the spine** — `Proposed → Designed → Running → Collected →
  Analyzed → Complete/Abandoned`, one dated transition each in Status History; every
  milestone gate greps it. No state may be skipped, and Abandoned (reachable from any
  state) always names its reason.
- **Falsifiable or nothing** — H0 exists from m1; success criteria carry concrete
  thresholds from m2; a run that re-thresholds after seeing data has failed.
- **Negative results are results** — a falsified H1 with clean evidence, and an
  abandoned study that still answers the question, are valid COMPLETEs. The gate is the
  evidence, never the direction.
- **Raw data is sacred** — `{runs_dir}/raw-data/` is append-only; corrections happen in
  the analysis with the derivation stated.
- **Spend is capped, not assumed** — default cap is $0; anything above
  `{inputs.spend_cap}` waits for explicit user approval before the money moves.

> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).
> Source discipline: the **research-and-development** skill (its SKILL.md experiment-log
> format, analysis checklist, and publication formats are what this plan's gates
> enforce). Sibling plan: **nrp-spike** — go/no-go feasibility, where this plan answers
> truth questions.
