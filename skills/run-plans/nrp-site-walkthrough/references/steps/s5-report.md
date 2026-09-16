# s5 — Write the walkthrough report

Read the recorded verdicts and evidence, write `{runs_dir}/walkthrough-report.md`, and
state the verdict. The report is the run's deliverable to a human: which goals work,
which only work via fallback paths, what's broken, and what to do next.

## Required format (the m5 gate greps these headers)

```markdown
# Site Walkthrough Report — {inputs.site_domain}

- Target: {inputs.target_url}
- Run: {run_id}
- Browser tooling: {inputs.browser_tooling}
- Evidence mode: screenshots / textual (declared per goal below)

## Goals Summary

| Goal | Verdict | Fallback edge used | Evidence |
|------|---------|--------------------|----------|
| sign-up | PASS | — | executions/sign-up/evidence.md |
| find-pricing | FALLBACK-USED | browse-instead-of-search | executions/find-pricing/evidence.md |

## Per-Goal Results

### sign-up — PASS
- Terminal observation: <quote what was seen — the success criteria verified>
- Steps: 4/4 clean; transcript rows in evidence.md; screenshots step1–step4
- Issues: none

### find-pricing — FALLBACK-USED
- Fallback edge: `browse-fallback` taken at step 2 (search returned no results)
- Terminal observation: <quote>
- Issue: <why the primary path failed — e.g. search index empty>

## Issues Found
| ID | Goal | Step | Severity | Summary | Recommendation |
|----|------|------|----------|---------|----------------|
| ISS-001 | find-pricing | find-item | high | Search returns no results for visible products | ... |

## Next Moves
- <per-issue fixes, priority-ordered>
- auth-gate failures → nrp-sso-smoke
- goals that must keep passing → convert the walkthrough into a cypress spec (nrp-test-hardening)

Verdict: PASS-WITH-FALLBACKS — 1/2 goals clean PASS; find-pricing works only via browse fallback (ISS-001)
```

## Verdict rules — the line must match the recorded verdicts exactly

- **`Verdict: ALL-PASS`** — every goal `VERDICT: PASS`. Any FALLBACK-USED verdict
  makes ALL-PASS a lie; the m5 checklist fails the run for it.
- **`Verdict: PASS-WITH-FALLBACKS`** — all goals PASS or FALLBACK-USED; name each
  fallback edge used.
- **`Verdict: ESCALATED`** — s4 ended on the repair ladder's escalation: name the
  failing goal, quote the failing step verbatim from its walkthrough, and give the
  concrete next move. An escalated run's report still completes m5 — the escalation is
  an honest outcome, not a formatting failure.

## Issues ledger

Mirror the Issues Found table into `.npl/sites/{inputs.site_domain}/issues.yaml` per
the site-walkthrough skill's issue-tracker convention (`{id, found, goal, step,
severity, summary, recommendation, status: open}`) so later runs and retests can diff
against it.

## Done when

- Report exists with `## Goals Summary`, `## Per-Goal Results`, `## Issues Found`,
  `## Next Moves`, and a `Verdict:` line matching the actual outcome.
- Coverage: every id in `{inputs.goals_list}` appears in the summary with its verdict,
  and no summary verdict contradicts the recorded `verdict.txt` files (m5's
  judge-checked item — cross-check and quote any mismatch).
- Issues are mirrored to `issues.yaml`.
- Evidence mode is stated for each goal (screenshots vs textual).
