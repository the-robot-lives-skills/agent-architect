# s10 — Feedback triage — route every signal

Goal: loop invariant 2 made mechanical — every signal (feedback item, alert,
experiment result, marketing datum) gets a destination. No black holes.

## Sources this stage triages

- Fresh signals that arrived **during** the cycle (support inbox, alerts fired, new
  issues) — the m1 inventory covered what existed before.
- Signals from this cycle's own shipping: dashboard observations from s9, guardrail
  movements, early user reaction to the release.

## Entry format (the gate greps this)

One entry per signal, starting `^- [sig-…]` (continue m1's id sequence, or use
`sig-f-…` for fresh signals), each carrying a `route:` field on the entry:

```markdown
- [sig-f-001] mobile users report saved-method prompt reappearing daily
  route: ticket:next-cycle (UX papercut; frequency low, severity low — queued)
- [sig-f-002] checkout p3 conversion up 4pp on treated cohort
  route: experiment:exp-001 (confirm at 2× sample before declaring victory)
- [sig-f-003] one-off typo report, fixed in docs during the window
  route: archived: resolved immediately, evidence in PR #412
```

Valid routes: **ticket:** (with target — existing backlog id or `next-cycle`),
**experiment:** (with hypothesis id — registered at s11), **archived:** (with reason).
If nothing arrived during the watch window, write `no new signals this cycle` as the
first line — the gate accepts that in place of entries, and honesty beats padding.

## Cadence note

One cycle's triage is a snapshot of a weekly ritual. If the pile-up pattern
(everything routed at cycle end, nothing weekly) shows here, that is itself a retro
finding — name it at s13.

> For the full triage pipeline (dedupe → tag → quantify → route) and close-the-loop
> SLAs, see **sdlc-engineer** (`references/feedback-systems.md`) — this plan's entries
> are that pipeline compressed to its durable record.
