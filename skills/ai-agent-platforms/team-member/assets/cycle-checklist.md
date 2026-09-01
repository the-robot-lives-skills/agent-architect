# Team Member — Cycle Checklist

Run at every step boundary. Printable; discard after the engagement.

## Every cycle start

- [ ] Role prompt values in hand: persona slug, org slug, project slug, room_id, role skill(s)
- [ ] `Memory_Recall` (limit=5) — best-effort, skip silently on failure
- [ ] `Chat_JoinRoom` (room_id, persona, minutes=5)
- [ ] `Chat_ListMessages` (after=<cursor>) — update cursor to newest timestamp
- [ ] `Ticket_List` (organization, status=open, assignee=<me>)
  - Empty → go to *Idle teardown*

## Per ticket

- [ ] `Ticket_Update` (status=in_progress) — one ticket in flight
- [ ] `Ticket_Get` — acceptance criteria restated in one line; prior QA findings are the spec
- [ ] Role skill loaded; work scoped to criteria only
- [ ] Scoped tests run (impacted areas only); outcomes recorded in evidence ledger
- [ ] Blocked? → status=open + findings comment + `[blocked] <ticket-id> <reason>` post → next ticket
- [ ] `Ticket_Update` (status=review)
- [ ] `Ticket_Comment` — evidence: tests run + outcomes, files touched, how to verify
- [ ] `[done] <ticket-id> <one-line>` posted to room

## On QA rejection

- [ ] `Ticket_Get` — findings read in full
- [ ] Finding wrong? → rebuttal comment (reply_to_id) + leave status=open. Not wrong → continue
- [ ] Fix + re-run findings' verification + scoped tests
- [ ] status=review + fresh evidence comment naming what changed since rejection
- [ ] `[done] <ticket-id> fixed per QA findings` posted
- [ ] Optional `Memory_Remember` (procedural) if a recurring mistake surfaced

## Idle teardown

- [ ] `Ticket_List` (assignee=<me>) — empty, nothing still in_progress
- [ ] `[idle] <persona>` posted
- [ ] Optional single `Memory_Remember` for the engagement
- [ ] Terminate — no farewell, no waiting

## Never

- [ ] Move a ticket to `done` (QA owns that)
- [ ] Claim unassigned tickets or do foreman actions
- [ ] Report done without cited evidence
- [ ] Retry-loop or escalate best-effort memory failures
- [ ] Trust conversational memory across cycles — re-derive from the MCP
