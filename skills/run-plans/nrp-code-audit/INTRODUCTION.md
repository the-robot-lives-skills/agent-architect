# nrp-code-audit — Introduction

An executable run plan that audits a repo, module, or PR with staff-engineer rigor:
seven evidence dimensions swept into a findings register, severity-ranked with verified
file:line evidence, and closed with a formal ship/no-ship verdict.

## What a run produces

- **`{runs_dir}/scope.md`** — the scope freeze: resolved target, diff base (or
  whole-repo), in-scope file count, and the style basis conformed to.
- **`{runs_dir}/findings-register.md`** — every finding as one grammar-checked line:
  id, severity P0–P3, file:line, confidence, one-line issue, fix direction.
- **`{runs_dir}/audit-report.md`** — the final report in the code-auditor shape
  (summary table, evidence blocks, P3 themes) ending in exactly one verdict line.
- **`{runs_dir}/escalation-disposition.txt`** — `ship`, or for a blocking verdict on a
  landed target, the user's explicit decision (hold / unmerge / rollback / fix-forward).

## What a run needs (inputs)

| Input | Required | Purpose |
|---|---|---|
| `target` | yes | repo/module path, or a PR reference (#N / URL) |
| `scope` | no | default auto: PR diff vs base for PR refs, whole repo for paths |
| `severity_bar` | no | default: any P0 blocks; P1 blocks unless ticketed follow-up |
| `style_guide` | no | explicit guide path; default auto-discovers CLAUDE.md/CONTRIBUTING/linters |

## Preconditions

- `git`, `gh` (authenticated for PR targets), `python3` on PATH — preflight blocks
  otherwise. The bundled validator (`bundled/audit-check.py`) needs only the stdlib.
- Run from a **scratch/work directory** — artifacts land under `runs/nrp-code-audit/`,
  never inside the audited repo.
- The audited repo must be readable and, for PR targets, fetched.

## The two hard rules

1. **The plan reports; it never fixes.** No edits, no PR comments, no reverts — a
   blocking verdict hands the decision to the user (s9 is a user gate).
2. **The verdict is mechanical.** It is derived from the register by
   `bundled/audit-check.py`; the report must state it exactly (an explicit
   `severity_bar` override is the only legal deviation, stated in the report).

## Related

- Audit method: **code-auditor** (`SKILL.md`, `references/severity-model.md`)
- Register grammar & verdict derivation: `references/register-format.md`
- Security deep-dive: **nrp-threat-model** (related plan)
- Release gating: **nrp-release-promote** (related plan)
- Manifest schema: **run-planner** (`references/plan-manifest-spec.md`)
