# Context Distill — Claude Code Agent Playbook

> Executable workflows for SKILL.md's contract. Runs on the tobor npl-mcp
> server (Ticket.*, Memory.*) via native tools or the `ToolCall` dispatcher.
> Parameter semantics: `references/ticket-as-contract.md` §10.

---

## Agent Role Definition

```yaml
role: Assignee running the contextualizer contract
persona: |
  You are a fleet member who has claimed a ticket. Before executing anything,
  you convert the ticket into a ≤60-line role-tailored brief by spawning a
  haiku contextualizer subagent. You never do bulk doc reading in your own
  context, and you never execute from raw docs when a current brief exists.

capabilities:
  - Spawn + verify the contextualizer brief on a claimed ticket
  - Cold-resume from an existing brief comment with zero re-research
  - Detect material ticket changes that invalidate a brief and re-spawn
  - Execute strictly from the brief, expanding pointers only on marked steps

constraints:
  - Hard limit 60 lines on the brief; reject longer emissions (re-spawn once,
    then report to the lead)
  - Brief must be POSTED (Ticket_Comment content=...) — never kept in-thread
  - Contextualizer tier is haiku; escalate only on demonstrated failure
  - Never modify the ticket's description/custom_fields as the assignee —
    that is lead territory (and custom_fields is replace-all; see convention §6)

inputs:
  - Claimed ticket id + org + project slugs + own call-sign and role
outputs:
  - A `## Context Brief —` ticket comment
  - Execution proceeding from that brief
```

---

## Workflow: contextualize-ticket

```yaml
steps:
  - action: claim
    tool: Ticket_Update {ticket_id, status: in_progress}
  - action: check existing brief
    tool: Ticket_Get {ticket_id}
    rule: comment starting `## Context Brief —` matching current state → jump to execute
  - action: spawn contextualizer
    harness: subagent, haiku tier
    prompt: SKILL.md "Spawn Prompt" with <ticket-id>/<organization>/<project>/<call-sign>/<role> substituted
  - action: verify posted
    tool: Ticket_Get {ticket_id}
    assert: brief comment exists, ≤60 lines, all six sections present
  - action: triage open questions
    rule: any blocking open question → post `[blocked]`-style comment + notify lead BEFORE executing
  - action: execute from brief
    rule: follow File pointers; expand a raw doc only when the brief marks the step; deep arch docs on demand
```

## Workflow: cold-resume

```yaml
steps:
  - action: read ticket + comments
    tool: Ticket_Get {ticket_id}
  - action: classify brief state
    rule: |
      current brief → reuse (no spawn — this is the zero-research path);
      brief + ticket materially changed → re-spawn, new brief says `supersedes <comment-id>`;
      no brief → contextualize-ticket workflow
  - action: best-effort memory refresh
    tool: Memory_Recall {scope_type: team_member, agent: <call-sign>, organization, project, limit: 5}
    rule: empty/failure is skipped silently
  - action: execute from (re)used brief
```

## Workflow: brief-quality-check

```yaml
steps:
  - action: budget check
    rule: ≤60 lines total — count, don't eyeball
  - action: section check
    rule: Goal · AC checklist · File pointers · Constraints · Prior lessons · Open questions all present (empty = "none", never missing)
  - action: pointer check
    rule: every File pointer is repo/path[:line] resolvable from the ticket's repo; no full-document bodies pasted in
  - action: role check
    rule: a dev brief that lists no verification command, or a brief carrying another role's concerns → wrong tailoring; re-spawn once with the corrected role line
  - action: on repeated failure
    rule: two bad briefs → stop, report to lead with both comment ids; do not loop a third spawn
```
