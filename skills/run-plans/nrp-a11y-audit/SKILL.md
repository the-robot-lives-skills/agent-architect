---
name: nrp-a11y-audit
description: Executable run plan auditing a live URL or local dev server for WCAG 2.2 accessibility — automated axe scan, keyboard pass, screen-reader spot-check, manual criteria sweep with computed (never eyeballed) contrast ratios, full PASS/FAIL coverage of every in-scope criterion, and a prioritized Critical/High/Medium/Low fix list. Use when asked to run an accessibility audit gate-by-gate to completion with evidence-backed findings and a handoff-ready fix list.
---

# nrp-a11y-audit

An executable run plan that turns the **web-accessibility** skill's 5-step audit workflow
into a gated audit run: scope frozen up front, an automated axe scan, a keyboard pass, a
screen-reader spot-check, a manual WCAG 2.2 sweep with tool-computed contrast ratios, and
a prioritized fix list as the terminal artifact. The manifest (`plan.yaml`,
`noizu.run-plan/v1`) is normative — this file orients; the runner executes from the
manifest.

## The audit arc (30 seconds)

1. **Intake & scan** — target frozen (public URL or local dev server), page list fixed,
   criterion list written, axe scan runs; counts land grep-extractably in scan-report.md.
2. **Triage** — every scan violation becomes a register row: WCAG criterion, severity,
   page/selector evidence, fix direction.
3. **Keyboard pass** — tab order, traps, focus visibility per page; focus-order
   observations quoted for at least two pages.
4. **Screen-reader pass** — landmarks, labels, roles on one primary flow; announcements
   quoted.
5. **Manual sweep** — contrast computed by the bundled checker (the invocation is the
   evidence), remaining criteria swept, and every criterion in scope given PASS/FAIL/N-A
   with evidence.
6. **Fix list & report** — the prioritized Critical/High/Medium/Low fix list (every
   critical cited, mechanically checked) and the audit report whose Summary matches the
   register exactly.

> For the audit method itself, see **web-accessibility** (`references/audit-workflow.md`,
> `references/wcag-quick-reference.md`).
> For the register, ledger, and coverage grammar, see `references/register-format.md` in
> this plan.
> For the in-scope criterion list (and the skill-absent fallback), see
> `references/wcag-2.2-aa-checklist.md` in this plan.
> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).

## Milestones

| # | Gate | Evidence |
|---|------|----------|
| m1 | Intake & automated scan | scope.md (target/pages/conformance), criteria.txt ≥ 45 ids, scan-report.md with `scan_total:` |
| m2 | Findings triage | register passes the bundled validator; scan-vs-register counts quoted |
| m3 | Keyboard pass | Keyboard section + focus-order observations quoted for 2 pages |
| m4 | Screen-reader pass | Screen Reader section + announcements quoted for one flow |
| m5 | Manual WCAG sweep | ledger ratios recomputed by the validator; every criterion covered PASS/FAIL/N-A |
| m6 | Fix list & report | fix-list cites every register critical; report Summary matches the register |

## Standing rules this plan encodes

- **Computed, never eyeballed** — every contrast claim is a number `bundled/contrast.py`
  printed, and the validator re-computes it from the row's colors.
- **Quoted, not asserted** — keyboard and screen-reader findings must carry observations
  quoted into the run log; the judge-checked gates inspect those quotes.
- **Complete, not clean** — the outcome bar is audit completeness: every criterion in
  scope carries a verdict with evidence, and every found critical sits in the fix list.
  The site being fixed is not this run's job.
- **Reports, never fixes** — the plan edits nothing in the audited site; fixes are an
  explicitly-requested handoff (nrp-code-audit flow, user-confirmed on any shared-branch
  push).
