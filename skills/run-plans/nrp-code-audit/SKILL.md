---
name: nrp-code-audit
description: Executable run plan auditing a repo, module, or PR like a staff engineer — seven evidence dimensions (correctness, security, performance, types & contracts, smells, style conformance, future footguns), a findings register where every finding carries file:line evidence and a confidence label, severity ranking, and a mechanical ship/no-ship verdict. Use when asked to audit/review code gate-by-gate to completion, get a pre-merge risk read, or run a codebase health check with a formal verdict.
---

# nrp-code-audit

An executable run plan that turns the **code-auditor** skill's review workflow into a
gated audit run: scope frozen up front, seven dimensions swept into a findings register,
evidence re-verified, and a mechanical ship/no-ship verdict at the end. The manifest
(`plan.yaml`, `noizu.run-plan/v1`) is normative — this file orients; the runner executes
from the manifest.

## The audit arc (30 seconds)

1. **Scope freeze** — resolve the target (repo path or PR ref), set the diff base,
   count the in-scope files, discover the style basis (explicit guide or
   CLAUDE.md/CONTRIBUTING/linter configs).
2. **High-severity sweeps** — correctness, security, performance, types & contracts;
   findings append to the register with file:line evidence and a confidence label.
3. **Lower-severity sweeps** — code smells, style conformance, future footguns
   (P3s themed, not itemized).
4. **Calibration & verification** — severity × blast-radius ordering, dedupe, and the
   top findings' evidence re-read and quoted.
5. **Verdict & report** — the mechanical Verdict Model applied to the register:
   Ship / Ship with follow-ups / Fix first / Do not ship. A blocking verdict on a
   landed target escalates to the user — the plan never unmerges or rolls back
   unilaterally, and never edits the target at all.

> For the audit method itself, see **code-auditor** (`SKILL.md` and its
> `references/severity-model.md`).
> For the register line grammar and the mechanical verdict derivation, see
> **references/register-format.md** in this plan.
> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).

## Milestones

| # | Gate | Evidence |
|---|------|----------|
| m1 | Scope freeze | scope.md: target, base, file count, style basis |
| m2 | High-severity sweeps | register sections: Correctness, Security, Performance, Types & Contracts |
| m3 | Lower-severity sweeps | all seven register sections present |
| m4 | Ranking & verification | bundled validator passes; top-3 evidence quoted in run log |
| m5 | Verdict & report | report verdict == derived verdict; escalation disposition recorded |

## Standing rules this plan encodes

- **Evidence or silence** — no file:line plus a read-and-verified snippet, no finding.
- **Reports, never fixes** — the plan never edits the audited code; fixes are an
  explicitly-requested follow-up.
- **Blocking verdicts escalate** — Fix first / Do not ship on a landed or merged target
  waits for the user's explicit hold/unmerge/rollback/fix-forward decision.
- **Verdicts are mechanical** — the derivation comes from the register, not the mood of
  the run; `unverified` findings never count.
