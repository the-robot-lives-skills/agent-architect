# Brief Tracker — <project> / <member call-sign>

Per-ticket bookkeeping for the contextualizer contract. One row per claimed
ticket; keep it in your work notes until the ticket reaches `done` (the brief
comment itself is the durable artifact — this sheet is just in-flight hygiene).

| ticket | state | brief comment | spawned / reused / superseded | raw→brief lines | expand-on-demand reads made | notes |
|---|---|---|---|---|---|---|
|  | claim → brief → execute → review |  |  |  |  |  |

Rules of thumb:
- Reuse count matters: every `reused` row is a cold-resume that cost zero
  research — report the ratio to the lead when asked for economics.
- `expand-on-demand reads` should trend toward zero per ticket; a ticket with
  many means the brief was under-specified → flag it and `Memory_Remember`
  the lesson.
- Two bad briefs in a row on the same ticket → stop spawning, report both
  comment ids to the lead.
