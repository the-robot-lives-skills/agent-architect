---
name: context-discipline.md
skill: foreman
version: 1.0
---

# Context Discipline

How the team stays inside context budgets across arbitrarily long autonomous runs. The framework's central bet: **context is the scarcest resource, and the fix is architectural (teardown + reconstruction), not summarization.**

## Context budgets per role

| Role | Budget | Hard rules |
|---|---|---|
| foreman | smallest | ≤3 tool calls per ticket touched; ≤~12 calls per cycle; per-cycle output ≤ ~15 lines; never reads source/logs/diffs |
| sdlc-engineer | moderate | loop state re-derived from tickets + foreman handoff each cycle; findings land in tickets, not in its own history |
| dev member | large but bounded | 1–3 tickets per spawn; reads only its own tickets + referenced files; terminates on `[idle]` |
| qa member | bounded | works only tickets in `review`; scoped Recall (limit 5); terminates on `[idle]` |
| triage member | small | one signal source; converts reports → tickets; terminates when backlog drained |

The foreman's budget is smallest *because everything below it is disposable* — the foreman is the only long-lived agent, so the foreman is the only one that must stay small.

## What must NEVER enter the foreman's context

- **File contents** — source, configs, logs. Need to know if a file has X? Spawn a tasker/dev member; it writes the answer into the ticket.
- **Diffs** — code review is QA's job; the foreman reads QA's verdict comment, not the patch.
- **Raw build/test output** — members summarize evidence into `[done]` comments ("tests: 42 pass, files: a/b.ex, c/d.ex").
- **Prior cycles' narration** — the board IS the history. Ticket comments + room tags reconstruct everything; a foreman narrating last cycle's story is burning budget twice.
- **DM back-channels** — decisions belong in ticket comments; the room is a log of pointers, not a workspace.

## The [idle]/teardown loop

This is the anti-bloat mechanism, and it works only if every party holds up their side:

1. Member finishes ticket → `status=review` + evidence comment + `[done]` tag.
2. QA approves → `status=done` + approval comment + `[qa-approved]` tag.
3. Member checks its board: qa-approved ticket + no next assigned ticket → posts `[idle] <persona>` and **terminates itself**. It does not wait, hover, or offer help.
4. Foreman sees `[idle]` → records retirement in the tracker → **never messages that persona again**. Messaging a stopped agent resurrects it with stale context — the exact bloat the loop exists to prevent.
5. Next cycle needs that role → foreman spawns a **fresh** member from the role template. Fresh spawn cost: one template read + a handful of MCP reads. Accumulated-context cost: unbounded. This asymmetry is the whole argument.

Working members are exempt: a member still holding `in_progress` tickets at cycle end keeps running. Teardown applies to `[idle]` members only.

## How members self-limit

- **Read own tickets only**: `Ticket_Get` on assigned ids; `Ticket_List` filtered by assignee=self. Never broad-lists the board (that's the foreman's one read).
- **Scoped Recall**: `Memory_Recall {limit: 5, query: <current ticket topic>}` — never "recall everything about this project."
- **Evidence, not transcripts**: `[done]` comment carries the summary + what was verified, not the session log.
- **Block loudly, die cleanly**: stuck → `[blocked] <ticket-id> reason` and keep the ticket honest; finished → `[idle]` and terminate. A silent member is an orphan-generator.

## Compaction-by-reconstruction

When any agent's context grows, the framework's move is **not** to summarize history — it is to discard the context and reconstruct state from the durable substrate:

```
reconstructed_state =
    Ticket_List(org, project)                 # the board
  + Ticket_Comment list per ambiguous ticket  # the trails
  + Chat_ListMessages(room_id, after: last_seen)  # the deltas
  + Memory_Recall(team_member, topic, limit 5)    # WIP lessons
```

Rules of reconstruction:

1. **Re-derive, never recall conversation.** "What happened last cycle?" is answered by the board, not by anyone's memory of the meeting.
2. **The tracker file is a cache, not a source.** `assets/project-tracker.md` speeds up humans and gives the foreman a place to note last-seen cursors; on any disagreement, the MCP wins and the tracker is rewritten from it.
3. **Reconstruction is cheap by design.** Ticket and comment writes during the cycle are what make the next reconstruction possible — which is why skipping the comment trail is treated as a protocol bug, not a shortcut.
4. **Foreman compaction is automatic.** Because the foreman holds nothing but the current cycle's reads, a context-window boundary costs it nothing — the next cycle re-derives anyway. Members get the same property by teardown. Nothing in this framework ever needs a "conversation summary."
