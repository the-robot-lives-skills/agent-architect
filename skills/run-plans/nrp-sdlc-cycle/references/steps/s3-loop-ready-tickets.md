# s3 — Convert signals to loop-ready tickets

Goal: the cycle's work set as loop-ready tickets — by construction, anything that
ships is observable and reversible.

## Ticket format (the bundled gate enforces this)

`{runs_dir}/m2-tickets.md`, one section per ticket. The four criterion lines are
**plain lines at column 0** (no bullets — the gate parses `Key:` at line start):

```markdown
## Ticket: tkt-001 — remember payment method at checkout
provenance: sig-003 (checkout drop-off, mobile web)
priority: P1 (frequency × severity worst in inventory)

Acceptance: returning mobile-web user's saved payment method is preselected at the
payment step; E2E test asserts the preselection end-to-end.
Telemetry: funnel event checkout_p2→p3 conversion by platform, emitted on step
advance; dashboard tile added before rollout.
Rollout: behind flag `checkout.saved_method`, enabled 10% mobile-web cohort first.
Kill criteria: conversion at p3 drops > 2pp vs control for 48h → flag off, ticket
reopened with the dashboard link.
```

The gate: `{plan_root}/bundled/ticket-gate.sh {runs_dir}/m2-tickets.md` exits 0 only
when every `## Ticket` section carries all four lines. `provenance:` lines must be at
least as numerous as tickets — every ticket cites the signal id that generated it
(loop invariant: evidence before enthusiasm; pet features pass the same gate).

## Grooming rules

- Derive tickets from the signal inventory; if a signal yields no ticket, don't invent
  one — it stays in the inventory for s10's triage.
- Order by priority (frequency × severity × segment fit with the cycle focus).
- Slice to one session-context chunk each; oversized tickets split with a parent
  reference.
- Provenance beyond signals is allowed (incident, experiment, retro) — tag it the same
  way: `provenance: incident-2026-09-02 (payment timeout spike)`.

> The canonical ticket format and grooming guidance live in **sdlc-engineer**
> (`references/discovery-personas-and-backlog.md`, asset
> `loop-ready-ticket-template.yaml`) — this guide restates the executable minimum.
