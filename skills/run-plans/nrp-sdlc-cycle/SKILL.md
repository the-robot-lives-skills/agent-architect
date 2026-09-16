---
name: nrp-sdlc-cycle
description: >
  Executable run plan (noizu.run-plan/v1) that runs ONE full revolution of the
  sdlc-engineer continuous-improvement loop over a mature product repo — discover, plan,
  build, verify, release, operate, learn, experiment, grow — stage-gated by the loop's
  Exit Gates, producing the loop record plus the tickets, QA verdict, triage table, and
  retro each stage owes. Run it with the run-planner runner; do not execute milestones
  ad hoc.
---

# nrp-sdlc-cycle — SDLC Improvement Cycle

A gated, resumable run plan for the repeated pattern behind "we keep improving this
product ad hoc and every cycle forgets a stage": signals that never became tickets,
ship without telemetry, releases without a rollback check, feedback that rots unrouted.
This plan promotes **one revolution** of the sdlc-engineer loop, gate by gate, with
evidence at every stage. The ongoing loop itself remains **sdlc-engineer**'s job — this
plan is one turn of the crank, not the orchestrator.

The normative contract is `plan.yaml` (schema `noizu.run-plan/v1`). The runner validates
it, collects inputs, executes steps in order, enforces milestone gates, and supports
crash-safe resume.

## When to use

- A mature product is due a full improvement cycle and you want each stage's exit gate
  actually checked with evidence, not remembered fondly.
- A retrospective is owed and the team wants the loop record (per-stage verdicts) as
  the artifact of record.
- Do NOT use for: loop orchestration across many cycles (sdlc-engineer), a single
  story shipped end-to-end (story-to-release), or a bare develop-to-main promotion with
  no cycle around it (nrp-release-promote).

## What a successful run produces

All under `{runs_dir}`:

- `m1-signals-inventory.md` — >= 3 sourced signals (source, date, segment/frequency)
- `m2-tickets.md` — loop-ready tickets (Acceptance/Telemetry/Rollout/Kill each,
  provenance-tagged), gated by `bundled/ticket-gate.sh`
- `m3-build-state.md` — per-ticket outcome: merged PR + telemetry hook location, or
  deferred-with-reason
- `m4-qa-verdict.md` — QA verdict per shipped ticket with quoted evidence
- `m5-release-checklist.md` — Scope/Telemetry/Rollback/Changelog + the user-authorized
  release decision (promote now via handoff, or deferred-with-reason)
- `m6-operate-snapshot.md` + `m6-feedback-triage.md` — monitoring snapshot and a triage
  table with zero unrouted signals
- `m7-experiment-decisions.md`, `m7-cycle-retro.md` — hypotheses or none-with-reason;
  retro naming at least one loop improvement
- `loop-record.md` — the cycle's record: per-stage verdicts + what the next cycle inherits

## Inputs

- `repo_path` (required) — absolute path to the mature product repo checkout
- `cycle_focus` (optional, default "unstructured") — discover decides from the signals
- `signals_sources` (optional, default "repo issue tracker + support inbox + product
  analytics") — where discover pulls signals from
- `watch_window` (optional, default "until the next scheduled weekly triage") — the
  operate stage's observation span

## Milestones (9 stages compressed to 7)

| # | Milestone | sdlc-engineer stage(s) | Exit gate (short) |
|---|---|---|---|
| m1 | Discover — signal inventory | Discover | >= 3 sourced signals; segments quoted |
| m2 | Plan — loop-ready tickets | Plan | ticket-gate passes; provenance cited |
| m3 | Build — tickets to trunk | Build | PRs merged or deferred-with-reason; hooks in |
| m4 | Verify — QA gate | Verify | overall PASS with quoted evidence |
| m5 | Release — reversible rollout decision | Release | checklist + user-authorized decision |
| m6 | Operate & Learn — observe, triage | Operate, Learn | snapshot sections; every signal routed |
| m7 | Experiment, Grow & close the loop | Experiment, Grow | hypotheses/none + retro + loop record |

Compression is deliberate: Operate and Learn share one observe-and-triage milestone
(same watch window, same artifacts), and Experiment, Grow, and the retro share the
close-the-loop milestone (all three consume the triage table). Each sdlc-engineer Exit
Gate appears verbatim in a milestone's judge-checked criteria or as its `verify:` line.

## The gate

m2 runs `{plan_root}/bundled/ticket-gate.sh {runs_dir}/m2-tickets.md`: exit 0 only when
>= 1 `## Ticket` section exists and every one carries `Acceptance:`, `Telemetry:`,
`Rollout:`, and `Kill criteria:` lines. The script needs `awk` (required CLI utility;
BLOCKED_UTILITY + install hint when missing — the runner never installs unasked).

## How to run

Hand `plan.yaml` to the run-planner runner (or execute it step-by-step honoring every
gate's `verify:` evidence). Steps carry their own guides under `references/steps/`.
The m5 release decision step is `confirmation: user` — the plan never merges to main;
promotion is handed off.

## Related plans

- **nrp-release-promote** — handoff: executes the develop-to-main promotion the m5
  decision authorizes
- **nrp-test-hardening** — related: deepens verify when the m4 QA verdict exposes
  test-tier gaps
- **nrp-coverage-campaign** — related: verify-stage depth when the loop record calls
  for a coverage push next cycle

> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).
> For the loop model this plan executes one revolution of, see **sdlc-engineer**
> (`SKILL.md`, stage table and loop invariants).
