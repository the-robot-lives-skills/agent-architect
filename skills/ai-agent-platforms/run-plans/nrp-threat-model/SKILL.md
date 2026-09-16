---
name: nrp-threat-model
description: >
  Executable run plan (noizu.run-plan/v1) that produces a threat model for a target
  repo, system, or URL: scope record, decomposition into trust boundaries, STRIDE
  enumeration across all six categories, a validator-checked likelihood-x-impact risk
  register, a hardening checklist with OWASP/control mappings or user-approved risk
  acceptances, and a sign-off report. Run it with the run-planner runner; do not
  execute milestones ad hoc.
---

# nrp-threat-model — Threat Model, Scope to Sign-off

A gated, resumable run plan for the repeated "we should threat model this before it
ships" pattern: the model that never gets written, the risk list with no scoring
discipline, and the mitigations nobody ticketed. This plan makes the artifact set
repeatable and evidence-backed — trust boundaries numbered before any threat is named,
every threat scored by a fixed matrix a validator recomputes, and no High/Critical
risk left without a mitigation mapped to a control standard or a written,
user-approved acceptance.

The normative contract is `plan.yaml` (schema `noizu.run-plan/v1`). The runner
validates it, collects inputs, executes steps in order, enforces milestone gates, and
supports crash-safe resume.

## When to use

- A system, web app, or Kubernetes deployment needs a threat model before launch or
  after an architecture change.
- A compliance conversation needs a risk register scored by a defensible, repeatable
  method (add `compliance_frame`).
- An incident or near-miss demands "what's our exposure, ranked?"
- Do NOT use for: active exploitation or pen-testing (out of scope, defensive only),
  code-level vulnerability review (that is `/security-review` / code audit — related,
  not this plan), or one-off security questions (the threat-modeler skill alone).

## What a successful run produces

- `{runs_dir}/threat-model.md` — context, DFD, numbered trust boundaries (TB-n),
  entry points, assets, actors
- `{runs_dir}/risk-register.md` — scored register; six STRIDE categories covered;
  validated by the bundled `check-register.awk`
- `{runs_dir}/hardening-checklist.md` — mitigations mapped to OWASP/control standards;
  accepted risks with justifications, owners, review dates
- `{runs_dir}/report.md` — executive summary through sign-off, compliance mapping when
  requested, handoff note
- `{runs_dir}/scope.md`, `acceptances.md` — scope record and user-approved acceptances

## Inputs

- `target` (required) — repo path, system description, or URL with scheme
- `workflow` (optional, default `web-app-review`) — architecture | web-app-review |
  k8s-audit | compliance-gap | ir-plan; mirrors the threat-modeler skill's five
  workflows
- `scope_boundary` (required) — what is in and what is explicitly out
- `compliance_frame` (optional, default `none`) — SOC2 | ISO27001 | NIST-CSF | GDPR |
  HIPAA

## The gates

- **m1 (decomposition gate):** six decomposition sections present and at least one
  numbered trust boundary — no threats are named before the surface is mapped.
- **m2 (coverage gate):** at least six register rows, all six STRIDE categories
  covered, every row attached to a numbered boundary.
- **m3 (scoring gate):** the bundled `check-register.awk` passes — row format, 1-5
  scales, matrix-consistent risk ranks, no duplicate IDs; top five risks quoted to the
  run log.
- **m4 (disposition gate):** no High/Critical risk left `open`; acceptances carry
  written justification AND explicit user approval (s6, `confirmation: user`).
- **m5 (report gate):** seven-section report, sign-off line, risk IDs cross-checked.

> For the manifest schema, see **run-planner**
> (`references/plan-manifest-spec.md`).
> For STRIDE methodology depth, see **threat-modeler**
> (`stride-methodology.md`).
> For scoring scales and worked models, see **threat-modeler**
> (`SKILL.md` and its worked examples).

## How to run

Invoke via the run-planner runner. The runner collects the inputs above, then executes
s1→s7 in order: scope record, decomposition, STRIDE enumeration, scoring +
validation, hardening + dispositions, user acceptance sign-off, report. The only
user-confirmation step is s6 (risk acceptances); everything else runs unattended.

## Failure & resume

All steps are idempotent (they rewrite artifacts in place); resume re-verifies
`done_when` evidence. Gates use default retry-then-escalate. The register validator is
the honest-scoring backstop: hand-edited register drift fails m3 until recalibrated.
