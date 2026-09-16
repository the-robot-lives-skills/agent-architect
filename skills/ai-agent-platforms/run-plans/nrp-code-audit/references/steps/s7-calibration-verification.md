# s7 — Calibrate, dedupe, rank, and re-verify evidence

The register now holds raw sweep output. This step turns it into a defensible ranking
and re-verifies the evidence it rests on. The register is edited in place — re-running
this step on an already-calibrated register is safe.

## 1. Calibrate severity (code-auditor severity model)

Walk every finding and apply the calibration rules: severity is about consequence, not
effort; reach multiplies (shared library code one level above leaf); realistic paths
only; verified guards downgrade honestly; style never exceeds P2; **uncertainty
downgrades, never upgrades** — an untraced trigger path is `unverified` or `likely`,
never a fabricated P0. Set each finding's confidence label honestly:
`confirmed` (path traced end-to-end), `likely` (mechanism verified, trigger probable),
`unverified` (path not traced — excluded from the verdict).

## 2. Dedupe and theme

Merge duplicates across sweeps (a race found by correctness and again by performance is
one finding). Collapse repeated P3s into one themed line with a count, instance list in
the run log. Assign/renumber `F<n>` ids so they are unique and contiguous.

## 3. Order P0 → P3 within each section

Sort each dimension section: severity first, then blast radius (shared before leaf, hot
before cold), then fix cost (cheap wins first). The bundled validator enforces the
per-section severity ordering mechanically:

```
python3 {plan_root}/bundled/audit-check.py {runs_dir}/findings-register.md
```

Zero exit = grammar, ordering, and confidence labels all pass.

## 4. Re-verify the evidence (judge-checked gate)

For the three highest-ranked findings: re-read each claimed file:line location and quote
the actual code into the run log, stating in one sentence why the quote shows the
claimed issue. If a quote does not support the finding, downgrade or drop the finding —
a report with fabricated evidence is worse than a report with fewer findings. Spot-check
a further sample at your discretion; beyond the top three, the validator plus sweep-time
read-verification carries the weight.

## On failure

If the validator exits nonzero, its stdout names the malformed lines — fix the register
grammar and re-run. If the top-three re-verification kills a P0/P1 finding, re-derive
nothing yet: the verdict is derived in s8 from the corrected register.
