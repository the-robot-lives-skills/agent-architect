---
skill: foreman
version: 1.0
compatible_with: [claude-code, claude-teams]
---

# Foreman — Consumer Contract

The foreman is the topmost team-lead skill for an autonomous multi-agent software team. This document is the I/O contract for anything that wants to run it (an autonomous loop, a user session, a parent harness).

## Inputs

| Input | Required | Form | Notes |
|---|---|---|---|
| org slug | yes | string (e.g. `noizu-labs`) | Resolved from `$NPL_ORG` or stated by the consumer. The MCP layer does NOT expand env vars — resolve in shell, substitute literal slugs. |
| project slug | yes | string (e.g. `therobotdrafts`) | Resolved from `$NPL_PROJECT` or stated. All tickets/chat hang off this. |
| ticket backlog OR product idea | yes (one of) | ticket ids in npl-mcp, or a prose idea | Existing board → foreman takes over. Prose idea → foreman creates epic + seed tickets. |
| cycle goal (optional) | no | one line (e.g. "ship SSO fix, clear review backlog") | Forwarded to sdlc-engineer via the `sdlc-handoff` template. |
| signal source (optional) | no | description of where user reports arrive | Enables the triage member role. |
| cycle count / stop condition (optional) | no | integer or predicate | Autonomous-loop harness supplies; default is one cycle per invocation. |

## Outputs

| Output | Where it lands | Form |
|---|---|---|
| Managed ticket board | tobor npl-mcp | Tickets with status ladder `open → in_progress → review → done`; every `review→done` transition carries a QA approval comment. |
| Project chat room | tobor npl-mcp (`foreman-<project-slug>`) | Tagged coordination log: `[done]`, `[qa-approved]`, `[blocked]`, `[idle]`, `[filed]` (triage). |
| Member spawn prompts | member agents | Composed from `assets/instructions/*.md` templates + skill pointer + ticket ids + framework-contract excerpt. |
| Escalations | user | Tickets stuck ≥2 cycles, with findings comment trail cited. |
| Cycle status | consumer (stdout / chat) | ≤ ~15 lines: board counts, moved tickets, spawned/retired members, escalations. |

## Conventions

- **State authority is the MCP.** The foreman re-derives board state from `Ticket_List` + room refresh every cycle. No conversational memory is assumed to survive a cycle.
- **Foreman never approves, never codes, never reads source.** Inspection and implementation are delegated to members.
- **Members are disposable.** `[idle]` after qa-approval → terminate; fresh spawn next cycle.
- **Message tags are exact:** `[done] <ticket-id> one-line`, `[qa-approved] <ticket-id>`, `[blocked] <ticket-id> reason`, `[idle] <persona>`, `[filed] <ticket-id> one-line (<priority>)` (triage). QA rejection broadcasts are untagged messages naming the ticket.
- **Persona slug = assignee id** (`qa-1`, `dev-1`, `triage-1`); never reused mid-cycle.
- **Memory calls are best-effort** (system WIP): failure → skip silently, never block.

## Reading Order

1. `SKILL.md` — overview, philosophy, operating cycle.
2. `references/npl-mcp-protocol.md` — the exact tool surface (read before first cycle).
3. `references/agent-playbook.claude-code.md` — the executable workflows.
4. `references/team-framework.md` — topology patterns + spawn-prompt composition (when standing up a team).
5. `references/context-discipline.md` — budgets + teardown loop (before long autonomous runs).
6. `references/worked-example-therobotdrafts-cycle.md` — one full cycle end to end with real tool-call shapes.
7. `references/planning-poker.md` — estimation rounds (before assigning any un-estimated ticket).
8. `references/decomposition.md` — splitting >5-pt items + complexity→tier routing (before electing assignees).
9. `assets/instructions/*.md` — the role templates you will compose spawn prompts from.
