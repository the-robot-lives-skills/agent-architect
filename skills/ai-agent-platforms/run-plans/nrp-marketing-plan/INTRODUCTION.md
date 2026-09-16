# INTRODUCTION — nrp-marketing-plan

Canonical I/O contract for this run plan.

## Inputs a run needs

| Input | Required | What it is |
|---|---|---|
| `product` | yes | The product this marketing plan is for; the run's working directory should be its repo/project root |
| `audience` | yes | Primary audience in one sentence |
| `budget_note` | no | Budget constraint to respect (default: "unconstrained" — recorded in the plan when given) |

## Artifacts a run outputs

| Artifact | Path (relative to working directory) | Gate |
|---|---|---|
| positioning doc | `marketing/positioning.md` | m1 |
| channel plan | `marketing/plan.md` | m2 |
| (both, final) | re-verified | m3 |
| discovery notes | `{runs_dir}/context-notes.md` | step s1 |

## Milestones

1. **m1 Discovery & Positioning** — context gathered; positioning doc names audience,
   promise, and three proof points (runner quotes them)
2. **m2 Channel & Budget Plan** — ≥2 channel sections, each with Owner/Budget/KPI
   (bundled scorecard), plus three dated first actions
3. **m3 Review & Acceptance** — scorecard passes on the final plan; positioning still
   valid after channel-plan edits

## The scorecard gate

`bundled/scorecard.sh` (stdlib sh + awk) is the m2/m3 verifier: exit 0 only when ≥2
`## Channel` sections each list `- Owner:`, `- Budget:`, and `- KPI:`. Deleting any one
line flips the gate — that is the anti-vibes property. Requires `awk` (required CLI
utility; BLOCKED_UTILITY + install hint when missing).

## Failure & resume

All steps are idempotent (full rewrite, never append); a crash mid-milestone costs one
step, not the run. Resume re-verifies completed steps cheaply and continues at the first
incomplete step, gated by a plan.yaml fingerprint check. m2 gates repair twice then
escalate; every escalation comes back to a human.

## Skills leveraged (advisory, all with fallbacks)

marketing (positioning/channel frameworks) · content-generator (channel copy). Absent
skills degrade the run and are logged; they never block it.

## Handoff

On COMPLETE the runner suggests **nrp-landing-page**: the messaging is settled, and a
front-end marketing page is the natural next artifact.
