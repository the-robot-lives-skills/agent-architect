# INTRODUCTION — nrp-sdlc-cycle

Canonical I/O contract for this run plan.

## Inputs a run needs

| Input | Required | What it is |
|---|---|---|
| `repo_path` | yes | Absolute path to the mature product repo checkout the cycle runs over |
| `cycle_focus` | no | A theme, epic, or metric to improve (default: unstructured — discover decides from the signal inventory) |
| `signals_sources` | no | Where discover pulls signals from (default: repo issue tracker + support inbox + product analytics) |
| `watch_window` | no | The operate stage's observation span (default: until the next scheduled weekly triage) |

## Artifacts a run outputs

All run-scoped, under `{runs_dir}`:

| Artifact | Path | Gate |
|---|---|---|
| signal inventory | `{runs_dir}/m1-signals-inventory.md` | m1 |
| loop-ready tickets | `{runs_dir}/m2-tickets.md` | m2 (bundled ticket-gate) |
| build state | `{runs_dir}/m3-build-state.md` | m3 |
| QA verdict | `{runs_dir}/m4-qa-verdict.md` | m4 |
| release checklist | `{runs_dir}/m5-release-checklist.md` | m5 |
| operate snapshot | `{runs_dir}/m6-operate-snapshot.md` | m6 |
| feedback triage | `{runs_dir}/m6-feedback-triage.md` | m6 |
| experiment decisions | `{runs_dir}/m7-experiment-decisions.md` | m7 |
| cycle retro | `{runs_dir}/m7-cycle-retro.md` | m7 |
| loop record | `{runs_dir}/loop-record.md` | m7 (final) |

## Milestones

9 sdlc-engineer stages compressed to 7 milestones (Operate+Learn share
observe-and-triage; Experiment+Grow+retro share close-the-loop):

1. **m1 Discover** — >= 3 sourced signals; segments surfaced quoted
2. **m2 Plan** — every ticket loop-ready (Acceptance/Telemetry/Rollout/Kill) with
   signal provenance (bundled `ticket-gate.sh`)
3. **m3 Build** — every ticket merged to develop (PR recorded, telemetry hooks in) or
   deferred-with-reason
4. **m4 Verify** — overall QA verdict PASS with quoted acceptance evidence
5. **m5 Release** — checklist (Scope/Telemetry/Rollback/Changelog) + user-authorized
   release decision (`confirmation: user` step; promotion itself is a handoff)
6. **m6 Operate & Learn** — monitoring snapshot (SLOs/Alerts/Incidents) + triage table
   routing every signal (ticket / experiment / archived-with-reason)
7. **m7 Experiment, Grow & close** — >= 1 hypothesis or none-with-reason; grow record;
   retro naming >= 1 loop improvement; the loop record

## Failure & resume

Steps are idempotent except s4 (creates branches/PRs), s8 (records the user's release
authorization), and s12 (appends the Grow record) — resume re-verifies those via
`done_when` instead of re-executing. Gates repair twice then escalate; every escalation
comes back to a human.

## Skills leveraged (advisory, all with fallbacks)

sdlc-engineer (loop backbone; ref `SKILL.md`) · sdet-engineer (m4 qa-gate verdict) ·
foreman (optional fleet execution of the ticket set at m3). Absent skills degrade the
run and are logged; they never block it.

## Handoff

On COMPLETE the runner suggests **nrp-release-promote** when the recorded decision was
"promote now"; **nrp-test-hardening** / **nrp-coverage-campaign** are natural follow-ups
when the loop record calls for verify-stage depth next cycle.
