# s4 — Score: calibrate likelihood x impact, validate the register

Calibrate every row's L and I in `{runs_dir}/risk-register.md` against the rubric,
recompute Risk from the matrix, then run the bundled validator until it exits 0.

## Scoring rubric (complete fallback — matches the threat-modeler skill)

**Likelihood** — evidence-based, not vibes: name what makes it more or less likely
(known tooling, exposed endpoint, attacker motivation).

| L | Label | Bar |
|---|-------|-----|
| 1 | Rare | Nation-state capability or extraordinary circumstances |
| 2 | Unlikely | Requires significant expertise and motivation |
| 3 | Possible | Within a skilled attacker's reach with moderate motivation |
| 4 | Likely | Common attack pattern, known tooling exists |
| 5 | Almost Certain | Trivially exploitable, actively targeted in the wild |

**Impact** — worst credible outcome, assuming the threat succeeds.

| I | Label | Bar |
|---|-------|-----|
| 1 | Negligible | No data loss, no disruption, no compliance impact |
| 2 | Minor | Limited exposure, brief disruption |
| 3 | Moderate | Significant exposure, extended disruption, compliance finding |
| 4 | Major | Large-scale breach, prolonged outage, regulatory notification |
| 5 | Critical | Existential: full compromise, massive breach, legal liability |

**Matrix** (row = L, column = I) — the validator recomputes this exact table:

| | I=1 | I=2 | I=3 | I=4 | I=5 |
|---|-----|-----|-----|-----|-----|
| **L=1** | Low | Low | Low | Medium | Medium |
| **L=2** | Low | Low | Medium | Medium | High |
| **L=3** | Low | Medium | Medium | High | Critical |
| **L=4** | Low | Medium | High | Critical | Critical |
| **L=5** | Medium | High | Critical | Critical | Critical |

## Procedure

1. Walk every row; adjust provisional L/I against the bars above. When you move a
   score, one clause of evidence in the threat description (or a register note) should
   justify it — "known tooling exists" beats "probably fine".
2. Recompute Risk from the matrix — never hand-tune a Risk cell; the validator flags
   mismatches.
3. Run the validator:

   ```sh
   awk -f {plan_root}/bundled/check-register.awk '{runs_dir}/risk-register.md'
   ```

   Fix every finding it prints and re-run until exit 0. The failure loop is normal —
   the validator exists to catch hand-edited register drift.
4. Select the **top five** rows by rank (Critical first, then High, tie-break on
   impact) and quote each — ID, threat, L, I, Risk — into the run log. These five drive
   the report (s7) and should be the mitigations s5 writes first.

Sanity check before closing: if nothing scored High or above on a real
internet-facing system, the calibration is probably dishonest — re-examine before
proceeding, not after.
