# s5 — Hardening checklist and dispositions

Two outputs, kept consistent with each other:

1. `{runs_dir}/hardening-checklist.md` — prioritized, actionable mitigations.
2. `{runs_dir}/risk-register.md` — the Disposition and Mitigation/Acceptance columns
   filled for every High/Critical row.

The m4 gate runs the validator's dispositions mode:

```sh
awk -v mode=dispositions -f {plan_root}/bundled/check-register.awk '{runs_dir}/risk-register.md'
```

It fails on any High/Critical row whose disposition is not `mitigated` or `accepted`,
and on any `accepted` row without written justification. Low/Medium rows may stay
`open` with a note — they are backlog, not blockers.

## Checklist format

Organize by priority; the gate greps for `^## ` sections:

```markdown
## Critical — fix before next release
- [ ] **R-03** (Critical) Rotate the JWT signing secret and add kid-based rotation.
      Maps: OWASP A02 Cryptographic Failures / CIS Control 3. Effort: S.
      Register disposition: mitigated.
## High
- [ ] **R-01** (High) ...
## Accepted — pending user sign-off (s6)
- **R-07** (High) Legacy internal admin panel stays internet-reachable because ...
      Owner: <name>. Review: <date>. Register disposition: accepted.
## Backlog (Medium/Low)
- [ ] **R-12** (Medium) ...
```

## Mitigation rules

- Every mitigation names its **OWASP Top-10 category or a named control standard**
  (CIS Control, NIST CSF function) — the m4 gate's judge-checked item quotes two of
  these verbatim. "Add security" is not a mapping.
- Every mitigation is concrete: the config change, the library call, the policy
  object — with an effort estimate (S/M/L). "Consider harderening" is not a mitigation.
- Register and checklist must agree: a row the checklist claims is `mitigated` reads
  `mitigated` in the register, with the mitigation summarized in the register's last
  column.

## Acceptance rules

Acceptance is a **risk decision, not a writing exercise** — s6 takes acceptances to
the user, and nothing is accepted until they approve. Before that, a candidate
acceptance needs:

- a written justification naming why mitigation is not happening (cost, deprecation
  timeline, compensating controls),
- an owner and a review date (acceptances expire; review dates make that real),
- compensating controls listed where any exist.

Do not accept Critical risks lightly: a Critical acceptance should make the user ask
why it exists at all. If the answer is "we don't have time", the honest disposition is
`open` with a deadline, not `accepted`.
