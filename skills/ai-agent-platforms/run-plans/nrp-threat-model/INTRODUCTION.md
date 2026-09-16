# INTRODUCTION — nrp-threat-model

Canonical I/O contract for this run plan.

## Inputs a run needs

| Input | Required | What it is |
|---|---|---|
| `target` | yes | Repo path, system name + description, or URL (with scheme) to model |
| `workflow` | no | `architecture` \| `web-app-review` (default) \| `k8s-audit` \| `compliance-gap` \| `ir-plan` — mirrors the threat-modeler skill's five workflows |
| `scope_boundary` | yes | What is IN scope and what is explicitly OUT; expanded into component lists in s1 |
| `compliance_frame` | no | `SOC2` \| `ISO27001` \| `NIST-CSF` \| `GDPR` \| `HIPAA`, default `none`; governs the report's Compliance Mapping section |

## Artifacts a run outputs

| Artifact | Path | Gate |
|---|---|---|
| threat model | `{runs_dir}/threat-model.md` | m1 |
| risk register | `{runs_dir}/risk-register.md` | m2–m4 |
| hardening checklist | `{runs_dir}/hardening-checklist.md` | m4 |
| sign-off report | `{runs_dir}/report.md` | m5 |
| run records | `{runs_dir}/scope.md`, `{runs_dir}/acceptances.md` | s1, s6 |

All deliverables live under `{runs_dir}` (default `runs/nrp-threat-model/{run_id}`),
so the plan works identically for repo, system-description, and URL targets.

## Milestones

1. **m1 Scope & Decomposition** — scope record with explicit in/out lists; threat
   model with six sections; trust boundaries numbered TB-1..n
2. **m2 Threat Enumeration** — STRIDE per boundary; ≥6 register rows, all six
   categories covered, every row attached to a boundary
3. **m3 Risk Scoring** — likelihood (1-5) x impact (1-5) = matrix rank; bundled
   validator passes; top five risks quoted to the run log
4. **m4 Hardening & Dispositions** — mitigation per High/Critical risk mapped to an
   OWASP category or control standard; or written acceptance; **user sign-off on
   acceptances (s6, `confirmation: user`)**
5. **m5 Sign-off & Report** — seven-section report, sign-off line, risk IDs
   cross-checked, compliance mapping when requested

## The disposition gate

m4's validator (dispositions mode) fails on any High/Critical register row left
`open`, and on any `accepted` row without written justification. Acceptance itself is
a user decision — s6 presents every acceptance (ID, threat, justification, owner,
review date) and records explicit approval in `{runs_dir}/acceptances.md` before m5
can open. Declined acceptances bounce back to s5 as mitigation work.

## Bundled utilities

- `bundled/check-register.awk` — register validator. Register mode: row format,
  1-5 scales, matrix-consistent risk ranks, six-category STRIDE coverage, duplicate
  IDs. Dispositions mode: the m4 gate. `--selftest` for preflight.

## Related plans

- **nrp-code-audit** (related; forward reference declared in changelog 0.1.0) — the
  code-level complement: High/Critical risks on code-reachable surfaces should be
  verified in the implementation. Advisory only until that plan publishes.
