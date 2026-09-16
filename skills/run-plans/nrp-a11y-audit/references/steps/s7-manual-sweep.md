# s7 — Manual criteria sweep and coverage completion

The pass that covers what no tool catches: meaning, reflow, timing, target size. Load
**web-accessibility** for criterion detail and **user-experience-engineer** for the
severity-from-user-impact lens (fallbacks: the plan's `references/wcag-2.2-aa-checklist.md`
carries every requirement inline; the impact table lives in
`references/steps/s8-fix-list-report.md`).

## 1. Sweep the remaining criteria

Go through `criteria.txt`; for each id without coverage yet, make the observation and
record it. The ones that always need a human (from the web-accessibility audit workflow):

| Criterion | Manual check |
|---|---|
| 1.3.2 | read the page with CSS disabled — does it still make sense? |
| 1.4.1 | error states, status indicators, links — any color-only cue? |
| 1.4.4 / 1.4.10 | zoom to 200% / 400% — does content resize and reflow without horizontal scroll? |
| 1.4.12 | apply text spacing overrides — does anything clip or overlap? |
| 2.2.1 | session timeout present? extendable? |
| 2.4.6 | do headings/labels actually describe, not just exist? |
| 2.5.8 | touch targets ≥ 24×24 CSS px (inspect computed sizes)? |
| 3.2.6 | help entry point in the same place on every scoped page? |
| 3.3.3 / 3.3.4 | do errors suggest fixes? are risky submissions reversible/confirmed? |
| 3.3.7 | re-entry of already-given info in one process? |
| 3.3.8 | does login demand a cognitive puzzle? |

Criteria already covered by scan rules, the keyboard pass, the screen-reader pass, or the
ledger only need their coverage line written with a pointer to that evidence.

## 2. Findings → `## Manual Sweep`

Register grammar as usual. This section is where judgment-heavy failures land: reflow
breakage (1.4.10), color-only cues (1.4.1), undersized targets (2.5.8), missing error
suggestions (3.3.3), cognitive-test login (3.3.8).

## 3. Complete coverage — the audit's completeness bar

Every id in `{runs_dir}/criteria.txt` gets a `## Criterion Coverage` line:

- `PASS` — pointer to the evidence (clean scan rule, quoted observation, ledger row).
- `FAIL` — cites the A-ids it failed through.
- `N/A` — one line of *why* (no media on the site; no help entry points exist). N/A is
  honest only with a reason in the evidence field.

Validate both gates:

```bash
python3 "{plan_root}/bundled/a11y-check.py" "{runs_dir}/findings-register.md" --criteria "{runs_dir}/criteria.txt"
python3 "{plan_root}/bundled/a11y-check.py" "{runs_dir}/findings-register.md" --ledger "{runs_dir}/contrast-ledger.md"
```

Zero exit on both = m5 green. If new contrast pairs surfaced during the sweep, add their
ledger rows (s6 procedure) before closing.
