# s8 — Derive the verdict and write the report

The report is the run's deliverable. Its shape is code-auditor's
`assets/audit-report-template.md`; its verdict is mechanical, derived from the register —
the runner does not get to vibe a better outcome.

## 1. Derive the verdict mechanically

```
python3 {plan_root}/bundled/audit-check.py {runs_dir}/findings-register.md
```

prints the derived verdict from the counted findings (unverified excluded):

| Findings present | Verdict |
|---|---|
| Any P0 | **Do not ship** |
| Any confirmed/likely P1 without a followup ticket | **Fix first** |
| P1s only with ticketed follow-ups (`| followup: <ticket>`) | **Ship with follow-ups** |
| P2/P3 only | **Ship** |

If `{inputs.severity_bar}` overrode the default bar, apply the override and state the
override explicitly in the report next to the verdict.

## 2. Write {runs_dir}/audit-report.md

Follow the code-auditor report shape:

- Header: scope (from `{runs_dir}/scope.md`), style basis, date, confidence
  distribution (n confirmed / m likely / k unverified).
- **Summary table**: one row per counted finding — `# | Sev | Finding | Location | Confidence`
  — ordered exactly as the register.
- `**Verdict: <derived verdict>` on its own line, with one sentence on what gates it.
- Per-finding sections: `### P<n> — <title> (<confidence>)`, the quoted evidence snippet
  (minimal — the fewest lines that show the issue), one-two sentences of consequence,
  and the fix direction. Unverified findings appear in prose only, never numbered.
- `Noted, out of scope`, `What this does well` (one line), `Recommended next steps`.

The final handoff offer follows code-auditor: apply fixes / refactoring-engineer for
smells / threat-modeler for P0–P1 security findings (executable follow-up:
**nrp-threat-model**).

## 3. Gate

```
python3 {plan_root}/bundled/audit-check.py {runs_dir}/findings-register.md --report {runs_dir}/audit-report.md
```

checks the verdict line equals the derived verdict and that every `F<n>` referenced in
the report exists in the register. Zero exit = pass. If it fails, the report and the
register disagree — fix the report, never the register to match a preferred verdict.

## What this step never does

No edits to the target, no PR comments unless separately asked, no merge/unmerge/rollback
 — a blocking verdict flows to s9, which is user-gated.
