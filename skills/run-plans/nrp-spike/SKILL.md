---
name: nrp-spike
description: Executable run plan that turns a "could we...?" feasibility question into an evidence-backed GO/NO-GO — frames the hypothesis with testable success criteria and kill criteria before any code, builds a minimal throwaway spike, runs it end to end, measures every criterion, scores the six-dimension feasibility rubric, and issues a GO / GO WITH CONDITIONS / NO-GO report whose verdict is backed by evidence. A NO-GO with evidence is a fully valid run.
---

# nrp-spike

Takes a feasibility question from "could we...?" to a defensible GO/NO-GO in one run —
the rapid-prototype skill's four-phase discipline (Frame / Spike / Evaluate /
Recommend), promoted into an executable plan. The manifest (`plan.yaml`,
`noizu.run-plan/v1`) is normative — this file orients; the runner executes from the
manifest.

## The spike shape (30 seconds)

1. **Frame (m1)** — decompose the question BEFORE building: a one-sentence hypothesis,
   ≥3 testable success criteria with thresholds and measurement methods, explicit kill
   criteria, an anti-scope list, and a timebox. This is the skill's core discipline and
   the plan enforces the ordering.
2. **Spike (m2)** — build the smallest throwaway thing that tests the hypothesis in
   `{inputs.spike_dir}/`: riskiest part first, hardcode everything, happy path only,
   halfway checkpoint at 50% of the effort budget. Run it end to end once — **a
   negative result is evidence, not a gate failure**; only a spike that never executed
   fails m2.
3. **Evidence (m3)** — every success criterion gets a measured-result row quoting the
   observed output; nothing is re-run to get a cleaner number.
4. **Evaluate (m4)** — the six-dimension feasibility matrix (Technical, Performance,
   Complexity, Integration, Maintainability, Dependencies), each scored 1–5 with the
   score traced to collected evidence, plus a computed average.
5. **Recommend (m5)** — the GO/NO-GO report: ≥5 sections ending in a machine-greppable
   `Recommendation:` verdict line. GO = avg ≥ 3.5 with no dimension below 3; GO WITH
   CONDITIONS = avg ≥ 3.0; NO-GO = anything else, or any single dimension at 1.
   **NO-GO with evidence is a valid COMPLETE** — the gate is the verdict's evidence,
   not its direction.

## Standing rules this plan encodes

- **Kill early, kill cheap** — kill criteria are named in m1; if one fires mid-build,
  the run stops building and evaluates the partial findings into a NO-GO. A fast,
  evidenced "no" is the deliverable, not a failure.
- **Frame before code** — the s2 transcript's first entry must postdate the framing
  brief; criteria written after the spike are rationalizations.
- **Throwaway by contract** — spike code lives in `{inputs.spike_dir}/`, never in a
  repo; the durable record is the transcript + report under `{runs_dir}`.
- **Spend is capped, not assumed** — default cap is $0; anything above
  `{inputs.spend_cap}` waits for explicit user approval before the money moves.
- **Scores trace to evidence** — every 1–5 score cites where it came from; verdict
  math is re-computed at m5 before the verdict word is accepted.

> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).
> Source discipline: the **rapid-prototype** skill (its SKILL.md report template and
> feasibility rubric are what this plan's m4/m5 gates enforce).
