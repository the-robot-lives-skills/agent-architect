---
skill: team-member
version: "1.0"
compatible_with: [claude-code, claude-teams]
last_updated: 2026-08-31
---

# Introduction — Team Member

## Summary

This skill is the base operating contract for any member of a
foreman-coordinated multi-agent SDLC team running on the tobor npl-mcp
server. It assumes the member is disposable and stateless across cycles: all
durable state lives in npl-mcp tickets, chat rooms, and memory. It defines
the member cycle (recall → join room → claim tickets → work with a role
skill → finish with evidence → answer the QA verdict → idle or terminate),
the ticket/chat/memory protocols, and the context-hygiene rules that keep
members interchangeable. It is always loaded *before* the member's role
skill (dev, qa, triage, or docs), which does the actual work.

## Input Contract

```yaml
inputs:
  arguments:
    - name: role_prompt
      type: composed prompt (from foreman assets or Instruction.Render)
      required: true
      description: >-
        The foreman's composed prompt naming: my persona slug, organization
        slug, project slug, room_id, my ticket ids, and the role skill(s) to
        apply.
    - name: role_skill
      type: skill name
      required: true
      description: >-
        The skill that executes the work (story-to-release,
        refactoring-engineer, qa-engineer + ui-test-engineer,
        site-walkthrough, technical-writer). Loaded after this contract.
  file_conventions:
    - no project files are owned by this skill; it operates through the
      tobor npl-mcp tool surface only
    - the member works in whatever repo/workspace its tickets reference
  context_expectations:
    - tobor npl-mcp MCP server connected (Ticket.*, Chat.*, Memory.* tools)
    - a live foreman-<project> chat room and at least one ticket assigned
      to my persona slug
    - no conversational memory is assumed across cycles — everything needed
      is re-derived from the MCP at cycle start
```

## Output Contract

```yaml
outputs:
  artifacts:
    - claimed tickets progressed along the status ladder
      (open → in_progress → review, QA owns review → done | open)
    - evidence Ticket.Comment per finished ticket (tests run + outcomes,
      files touched, how to verify)
    - chat messages using the tag vocabulary: [done], [blocked], [idle]
      (plus [filed] from triage members, [qa-approved] from QA members)
    - best-effort Memory.Remember entries (procedural | episodic) capturing
      reusable lessons
  side_effects:
    - ticket status transitions and comments in the foreman's project
    - messages in the foreman-<project> room
    - memory records scoped to team_member on my persona
  handoff:
    - finished tickets sit at status=review awaiting the QA gate
    - on an empty queue: [idle] posted, then termination — the foreman
      spawns fresh members as needed
```

## Conventions

```yaml
conventions:
  naming:
    - message tags are lowercase, bracketed, first token: "[done] TCK-123 one-line"
    - memory scope is always team_member with my persona as agent
  structure:
    - one ticket in flight at a time; claim → finish → next
    - evidence comments cite outcomes, never paste full logs
  anti_patterns:
    - reporting done without cited evidence (auto-reject)
    - approving one's own ticket (the QA gate is not optional)
    - relying on conversational memory across cycles
    - creating/assigning tickets or performing foreman actions
    - retry-looping or surfacing failures of the best-effort memory protocol
```

## Reading Order

| Order | File | Why |
|---|---|---|
| 1 | `INTRODUCTION.md` | contracts and conventions (this file) |
| 2 | `SKILL.md` | philosophy, the member cycle, quick starts |
| 3 | `references/ticket-and-chat-protocol.md` | exact tool names, params, tags, comment formats |
| 4 | `references/agent-playbook.claude-code.md` | executable workflows for each cycle motion |
| 5 | `references/worked-example-dev-member.md` | full lifecycle narrative before first real run |
| 6 | role skill | the work itself (dev / qa / triage / docs) |
