# nrp-a11y-audit — Introduction

An executable run plan that audits a live site or local dev server for WCAG 2.2
accessibility with the web-accessibility skill's method, promoted into gates: an
automated scan, a keyboard pass, a screen-reader spot-check, a manual sweep with computed
contrast, and a prioritized fix list ready to hand to a fix flow.

## What a run produces

- **`{runs_dir}/scope.md`** — the scope freeze: resolved target, page list, conformance
  level, auth-wall handling.
- **`{runs_dir}/criteria.txt`** — the in-scope WCAG 2.2 A+AA criterion ids (53) the
  coverage gate grades against.
- **`{runs_dir}/scan-report.md`** — automated scan summary with a grep-extractable
  `scan_total:` and per-rule breakdown, plus raw per-page scan JSON paths.
- **`{runs_dir}/findings-register.md`** — every finding as one grammar-checked row
  (criterion, severity, page/selector, fix direction) across the four passes, plus a
  Criterion Coverage section giving every in-scope criterion a PASS/FAIL/N-A with
  evidence.
- **`{runs_dir}/contrast-ledger.md`** — one row per contrast claim: colors, the ratio the
  bundled checker printed, threshold, verdict. The validator re-computes every row.
- **`{runs_dir}/fix-list.md`** — the prioritized Critical/High/Medium/Low fix list; every
  critical carries Element, Issue, Fix, Verify. Mechanically checked: no register
  critical goes uncited.
- **`{runs_dir}/audit-report.md`** — the final report; its Summary counts match the
  register exactly (validator-checked).

## What a run needs (inputs)

| Input | Required | Purpose |
|---|---|---|
| `target_url` | yes | public URL or local dev server base URL to audit |
| `scope` | no | default: top-nav pages plus one primary user flow (home, sign-in/sign-up, one core workflow, one content page) |
| `conformance` | no | default: WCAG 2.2 Level AA |

## Preconditions

- `curl`, `node`/`npx` (the axe scan), `python3` (bundled validators) on PATH — preflight
  blocks otherwise. A browser for the manual passes (VoiceOver is built in on macOS).
- Run from a **scratch/work directory** — artifacts land under `runs/nrp-a11y-audit/`,
  never inside the audited site's repo.
- A local dev server must already be running if that is the target; auth-walled pages are
  out of scope unless the user supplies a test session.

## The two hard rules

1. **The plan reports; it never fixes.** No edits to the audited site — the fix list is
   the handoff (nrp-code-audit flow for fix PRs; any push to a shared branch is
   user-confirmed).
2. **Complete is the bar, not clean.** A run is COMPLETE when every criterion in scope
   carries a verdict with evidence and every found critical is in the fix list — even if
   the site itself still fails. Findings are evidence-backed: contrast computed by the
   bundled tool, keyboard/screen-reader observations quoted in the run log.

## Related

- Audit method: **web-accessibility** (`SKILL.md`, `references/audit-workflow.md`)
- Register/ledger/coverage grammar: `references/register-format.md`
- Criterion list + thresholds (skill-absent fallback): `references/wcag-2.2-aa-checklist.md`
- Fix-PR flow: **nrp-code-audit** (related plan)
- Release gating: **nrp-release-promote** (handoff plan)
- Manifest schema: **run-planner** (`references/plan-manifest-spec.md`)
