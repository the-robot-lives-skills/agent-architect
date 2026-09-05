---
name: project-tracker.md
skill: foreman
version: 1.0
---

# Project Tracker Template

Team roster + ticket-board tracking template. Copy this file next to your work (e.g. `<project>/foreman-tracker.md`) and fill it in. **This file is a cache, not a source of truth** — on any disagreement, the tobor npl-mcp board wins and this file is rewritten from it. Its real jobs: carry the room's `last_seen` cursor across cycles, and give humans a one-glance roster.

```markdown
# Foreman Tracker — <project>

- org: <org-slug>            # literal, not $NPL_ORG
- project: <project-slug>
- session: <session-uuid>    # Session_Create result (reuse via Session_Get)
- room: <room-id>            # foreman-<project-slug>
- cycle: <n>
- last_seen: <ISO timestamp> # cursor for Chat_ListMessages after:
- updated: <ISO timestamp>

## Roster

| persona | role | skills applied | status | spawned (cycle) | retired (cycle) |
|---|---|---|---|---|---|
| dev-1 | dev | story-to-release | retired [idle] | 1 | 1 |
| qa-1 | qa | sdet-engineer | active | 2 | — |
| triage-1 | triage | site-walkthrough | retired [idle] | 3 | 3 |

Rules: status ∈ active | retired [idle] | lost (orphaned). Never reuse a
persona slug mid-cycle; successors increment (dev-2 after retired dev-1).
Never message a retired/lost persona.

## Board

| ticket | type | priority | status | assignee | notes |
|---|---|---|---|---|---|
| tk-epic-01 | epic | high | open | — | cycle-1 initiative |
| tk-bug-01 | bug | high | done | qa-1 | rejected once (seed race), round 2 approved |
| tk-task-01 | task | medium | review | dev-1 | awaiting QA |
| tk-story-01 | user_story | medium | open | — | unclaimed |

(Snapshot only — re-derive with Ticket_List each cycle.)

## Escalations / blocked

| ticket | reason | attempted levers | awaiting |
|---|---|---|---|
| tk-… | stuck 2 cycles in review | re-scope, reassign | user decision on X |

## WIP lessons (pointers only — full text lives in Memory/tickets)

- dev-1: OIDC Entity.Ref must be normalized before match (see Memory, tk-bug-01)
```
