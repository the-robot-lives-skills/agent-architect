# s11 — Retro & record

Close the run: the retro captures what the campaign taught, and — because this plan is
a speculative template — **the retro's most important section is plan feedback**. The
first run is the pilot; its findings are the only thing standing between v0.1.0 draft
and a proven plan.

## marketing/ppc/campaign-retro.md

```markdown
# Campaign retro — <campaign slug>

## Metrics
| Metric | Target | Actual | Delta |
|---|---|---|---|
| CPA | … | … | … |
| Total spend | cap × days | … | … |
| Conversions | … | … | … |
| Conversion-tag match rate (log vs platform) | 100% | … | … |
| Days within cap | all | … | … |

## Learnings
- <what the data showed about audience, variants, or the landing>
- <…>

## Plan feedback
- <concrete change to plan.yaml, e.g. "s9 guide: add X to the CSV reconciliation step">
- <e.g. "settings checklist: <platform> needs an extra mandatory row for Y">
```

Retro rules:

- Metrics table needs **≥3 data rows** (header + separator + 3) and at least one row
  must be a **target-vs-actual** pair, not just observations.
- Learnings name mechanisms ("meta lookalike segment converted at half the CPA of
  interest stacks"), not adjectives ("audience targeting went well").
- Plan-feedback items are **concrete and actionable against plan.yaml** — each one
  names the step/gate/artifact it would change. Route their disposition per
  nrp-conventions §5: wording fixes = PATCH; additive checks/steps = MINOR; anything
  that changes what a gate verifies = MAJOR (invalidates in-flight runs — say so in
  the changelog entry). This is exactly what plan versioning is for: the pilot run's
  feedback is how this template earns its version numbers.

## {runs_dir}/campaign-record.md — final status

Append a closing section:

```markdown
## Final status
- Outcome: <scale | iterate | kill> (per marketing/ppc/scale-kill-review.md)
- Total spend: <number> · Conversions: <number> · CPA: <number>
- Campaign state on platform: <live / paused / deleted> as of <date>
- Plan feedback: <n> items routed to nrp-ppc-campaign next version (see retro)
```

If the decision was **kill**, confirm the platform campaign is actually paused (user
confirms; the runner records the confirmation) — a "killed" campaign that keeps
spending is the failure mode this whole plan exists to prevent.

## Gate

`{plan_root}/bundled/ppc-gate.sh retro marketing/ppc/campaign-retro.md` plus
`grep -q '^## Final status' {runs_dir}/campaign-record.md`.
