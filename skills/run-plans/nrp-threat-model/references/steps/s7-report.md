# s7 — Sign-off report

Write `{runs_dir}/report.md`. The m5 gate greps for exactly these seven `## ` headings
plus a `sign-off:` line — keep them verbatim:

```markdown
# Threat Model Report — <target>

## Executive Summary
Non-technical: what was modeled, risk counts by severity (N Critical / N High /
N Medium / N Low), the single biggest exposure in two sentences, and what to do first.

## Scope & Workflow
The scope record's in/out lists, the workflow ({inputs.workflow}), target, and date.
State what was explicitly out of scope — a reader must know what this model does
NOT cover.

## Risk Register Summary
Counts by severity; one table of all Critical and High rows (ID, threat, boundary,
L, I, Risk, disposition). Medium/Low summarized in a sentence.

## Top Risks
The five rows quoted from the s4 run-log entry, each with its mitigation status.

## Hardening Checklist Summary
What s5 produced: count of mitigations by effort (S/M/L), the accepted risks with
their owners and review dates, and the backlog size.

## Compliance Mapping
Only when {inputs.compliance_frame} is not `none`: map the top risks to the frame's
controls (e.g. SOC2 CC6.1, ISO 27001 A.8.24, NIST CSF PR.DS) and name the evidence
each claim needs. When the frame is `none`, state that explicitly — never delete the
section.

## Handoff
Where the work goes next: High/Critical risks on code-reachable surfaces → a code
audit (nrp-code-audit, when published — advisory only today); mitigation
implementation → the owning team's backlog, with the checklist as the ticket source.
A re-run of this plan after mitigations land should show the register shrinking —
say so, so the model stays a living document rather than a one-time artifact.

## Sign-off
sign-off: <modeled-by> — <date> — register validated, dispositions complete,
acceptances approved (see {runs_dir}/acceptances.md)
```

## Before declaring done

1. Cross-check every R-xx cited in the report against the register — the m5 gate's
   judge-checked item names any dangling ID. Fix by correcting the report, never by
   renumbering the register.
2. Confirm no secret values leaked into any artifact (config shapes and control names
   only) — the plan's final checklist checks this again.
3. Read the Executive Summary as if you were the person being asked to fund the
   mitigations: if it doesn't justify its own checklist, rewrite it.
