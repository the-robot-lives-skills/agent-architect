---
name: nrp-story-to-release
description: Executable run plan carrying one user story from intake to release — R1-R7 readiness gate, frozen precedence-ranked constraint checklist, persona-conscious build merged to develop, persona-by-criterion verification matrix to zero FAIL, then per-audience release notes, rollout strategy, and a handoff record for the develop-to-main hop. Use when shipping/implementing/verifying a user story end-to-end.
---

# nrp-story-to-release

Carries ONE user story from backlog to released, persona-verified software, gate by
gate, with quoted evidence at every hop. The manifest (`plan.yaml`,
`noizu.run-plan/v1`) is normative — this file orients; the runner executes from the
manifest.

## The pipeline (30 seconds)

1. **m1 — Intake & readiness gate.** Groom the story; every gate R1–R7 must pass or be
   explicitly waived with user consent logged. A story that can't be verified can't be
   shipped — this is the cheapest quality control in the pipeline.
2. **m2 — Constraint binding.** Style guide + persona expectations compiled into a
   frozen checklist; every constraint cites its precedence rank (1 acceptance criteria
   > 2 accessibility floor > 3 persona constraints > 4 style guide > 5 screen/component
   inventory > 6 platform conventions).
3. **m3 — Plan.** Criteria → screens → components → APIs, reuse-first, tasks citing
   constraint IDs.
4. **m4 — Persona-conscious build.** Feature branch, checkpoint per criterion, PR
   squash-merged to develop with CI green (**merge is user-gated**, s8).
5. **m5 — Verification matrix (hard gate).** One row per (persona × criterion); every
   row PASS or WAIVED-with-consent; waivers are user-gated (s10). No vibes — every
   verdict carries quoted evidence.
6. **m6 — Release.** Per-audience notes, changelog, rollout strategy, post-release
   checklist, release record.

The **develop→main hop is NOT executed here** — the run ends with a handoff record
naming **nrp-release-promote**, which owns that user-gated merge, the CI image/chart
lane, and ArgoCD verification.

> For the six-phase method in depth, see **story-to-release** (`SKILL.md`).
> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).

## Milestones

| # | Gate | Evidence |
|---|------|----------|
| m1 | Readiness gate R1–R7 | grooming.md: per-gate rows + READY verdict, waivers consented |
| m2 | Constraints frozen | constraints.md: rank-tagged bullets, Frozen: line |
| m3 | Plan honors constraints | plan.md: mapping table, every task cites C-IDs |
| m4 | Merged to develop | merged feature PR + CI green on origin/develop |
| m5 | Matrix zero FAIL (HARD GATE) | conformance.md: no FAIL rows, waivers quoted |
| m6 | Notes + record | ≥3 audience sections; ≥4 record sections; handoff named |

## Standing rules this plan encodes

- Waivers are never silent: a failed gate row or FAIL matrix cell ships only under
  explicit user consent recorded with who/when/why (s4, s10 — both `confirmation: user`).
- The persona is the acceptance test: a criterion is done when the linked persona would
  succeed at their expertise/device/patience, not when the code works.
- Style guides are constraints, not suggestions: deviations are logged against the
  frozen checklist, never silently absorbed; a wrong guide gets filed upstream, not
  forked locally.
- Feature PRs squash-merge into `develop`; `develop→main` is a separate, always
  human-gated hop owned by **nrp-release-promote**.
