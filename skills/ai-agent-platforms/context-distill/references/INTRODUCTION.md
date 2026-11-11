# Context Distill — Introduction (consumer contract)

Read this before SKILL.md. It declares what the skill consumes and produces.

## Inputs

| Input | Source | Required |
|---|---|---|
| Ticket id (key or UUID) | the assignee's claimed ticket | yes |
| Assignee role + call-sign | spawn prompt / roster record | yes |
| Organization + project slugs | session scope (`npl-scope`) / foreman spawn prompt | yes |
| Ticket lead + structured detail + `custom_fields` | `Ticket_Get` | yes |
| AC doc | doctype ref field on the Acceptance Criteria doc, or the pointer comment on the ticket | yes for stories |
| Parent big-picture | `Ticket_Get <parent_id>` lead | when parented |
| Linked docs | ticket comments / doc links — SUMMARIES only | optional |
| Prior lessons | `Memory_Recall {scope_type: "team_member", agent: <call-sign>, limit: 5}` | best-effort — empty/failure is skipped silently |
| Persona KB index | `Persona_Knowledge_Get` titles for the call-sign | optional (lead-side docs roles) |

## Outputs

- Exactly one durable artifact: a `Ticket_Comment {ticket_id, content}` carrying
  the ≤60-line brief (`## Context Brief — <ticket-key> (<call-sign>, <date>)`).
- Nothing else. The contextualizer does not edit tickets, does not start work,
  and returns only the comment id + a one-line verdict to the spawner.

## Conventions

- **Tobor tools via ToolCall dispatcher** where the client does not natively bind
  them (hidden-but-enabled listing policy); same shapes either way.
- `Ticket_Comment` param is **`content`** (not `body`).
- "Material change" = description/AC re-write, re-scope, or estimate bump —
  otherwise reuse the existing brief.
- Brief line budget is hard: ≤60 lines including headers.

## Reading order

1. `SKILL.md` — the contract (trigger, inputs, emission, posting, reuse rules)
2. `references/ticket-as-contract.md` — the lead-side shape this consumes
3. `references/agent-playbook.claude-code.md` — executable workflows
4. `references/worked-example-agentk193.md` — the dry-run end to end
5. `assets/*` — templates
