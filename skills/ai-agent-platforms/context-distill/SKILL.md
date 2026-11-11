---
name: context-distill
version: 1.0
last_updated: 2026-11-11
description: >-
  Turn an assigned ticket into a ≤60-line role-tailored context brief BEFORE
  execution: the assignee spawns a haiku contextualizer subagent that reads
  the ticket, its AC doc, the parent big-picture, linked-doc summaries, and
  team_member memory, then posts the brief as a Ticket_Comment — a durable
  cold-resume artifact the executor works from instead of raw docs. Use when
  a fleet member claims or resumes a ticket on a tobor npl-mcp team and the
  work involves more than a trivial one-line change; not for authoring
  tickets/estimates (ticket-as-contract convention) or coordinating the team
  (foreman).
extended_description: >-
  The contextualizer contract (plan E2, R13/R18/R24). Every execution
  pipeline stage consumes role-tailored slices: before touching code, the
  assignee delegates context assembly to a cheap haiku subagent whose inputs
  are the ticket id, the assignee's role/call-sign, a Memory_Recall over the
  member's team_member memories, and the persona knowledge-base index. The
  contextualizer reads summaries — never whole documents — and emits one
  structured brief (goal · AC checklist · file pointers · constraints · prior
  lessons · open questions) posted to the ticket via
  Ticket_Comment {ticket_id, content}. The brief is the cold-resume artifact:
  a member re-claiming a days-old ticket reads the existing brief instead of
  re-researching. The executor works from the brief and expands raw docs only
  on demand. Dry-run economics (AGENTK-193): ~60-line brief against ~400
  lines of raw context — a ~6–7x token reduction per stage.
---

# Context Distill

## Overview

- **Brief before build** — no assignee executes a claimed ticket until a ≤60-line context brief exists on the ticket
- **Haiku does the reading** — the contextualizer is a cheap-tier subagent; the assignee's own context is never spent on doc slogging
- **Summaries, not whole docs** — the contextualizer consumes leads, `.summary.md` digests, and first-H2 skims; full documents expand on demand only
- **The comment IS the artifact** — `Ticket_Comment {ticket_id, content: <brief>}`; a brief that lives only in the spawn transcript is lost at teardown
- **Cold resume for free** — next session, next member, same ticket: read the brief, skip the research
- **The ticket is the contract** — this skill consumes the ticket-as-contract shape (plain-English lead, AC doc, parent big-picture, `custom_fields.estimate`)

## Core Philosophy

1. **Context is a cost center.** Every raw doc read pays in the executor's (expensive) context. Shifting reads to a haiku subagent that emits a fixed-size brief makes the pipeline cost flat regardless of doc sprawl. Dry-run measured: ~60 brief lines vs ~400 raw lines (~6–7x).
2. **The brief is role-tailored, not a summary.** A dev brief names files and AC steps; a docs brief names sources and tone constraints. The same ticket yields different briefs per role — that is the point.
3. **Durable or it didn't happen.** The brief lives as a ticket comment, readable by the foreman, QA, and any future claimant. Never return the brief only "to the parent".
4. **Expand on demand, never by default.** Executors follow brief pointers into raw docs only when the brief marks a step needing the full text (deep arch docs are referenced, not inlined — R18).
5. **One brief per ticket state.** If a materially changed ticket (AC rewrite, re-scope) invalidates an existing brief, re-spawn and post a new one marked `supersedes <comment-id>`.

## When to Use This Skill

- **Claimed ticket, work pending** — status is `in_progress` (or you just moved it there) and the work is more than a trivial one-line change
- **Cold resume** — picking up a ≥2-day-old ticket: first check for an existing brief comment; re-spawn only if none exists or the ticket materially changed
- **Re-scoped ticket** — after the lead edits description/AC, regenerate before continuing execution
- **Handoff** — another member/your next session must continue: the posted brief is the handoff

**NOT for:**

- **Authoring or estimating tickets** — that is the ticket-as-contract convention (`references/ticket-as-contract.md`), owned by the lead
- **Trivial fixes** — if the ticket lead + AC fit in your head already, skip the spawn and say so in the work comment
- **The final evidence comment** — that belongs to the team-member cycle; this brief is input context, not proof of work
- **Being the contextualizer for your own spawn loop** — spawn it as a subagent; never do the reading "inline" in the executor thread

## The Contract

1. **Trigger** — assignee claims ticket (`Ticket_Update` status=`in_progress`).
2. **Check for existing brief** — `Ticket_Get` comments; a comment starting `## Context Brief —` for current ticket state ends step 3 (reuse it).
3. **Spawn** — a HAIKU-tier subagent (house stub lane, e.g. `npl-coder-qwen-haiku` / `team-*` per routing) with the Spawn Prompt below.
4. **Contextualizer reads, in order** — (a) `Ticket_Get <id>`; (b) the AC doc via the doctype ref / AC pointer comment; (c) `Ticket_Get <parent_id>` lead + big-picture only; (d) linked docs as SUMMARIES; (e) `Memory_Recall {scope_type: "team_member", agent: "<call-sign>", organization: "<org>", project: "<project>", limit: 5}`; (f) the assignee's persona KB index (entry titles only — full entries only when one is named).
5. **Contextualizer emits** — one ≤60-line brief per `assets/brief-template.md`, sections: goal · AC checklist · file pointers · constraints · prior lessons · open questions.
6. **Contextualizer posts** — `Ticket_Comment {ticket_id: "<id>", content: <brief>}` (the param is `content`).
7. **Assignee works from the brief** — expands raw docs only on marked steps. Blockers/ambiguities in "open questions" route to the lead before execution, not after.

## Spawn Prompt (verbatim template)

```text
You are a contextualizer for ticket <ticket-id> (org <organization>, project
<project>). Assignee role: <call-sign> (<role>, e.g. dev / qa / docs).

Read, in this order — SUMMARIES, never whole documents:
1. Ticket_Get <ticket-id>: title, plain-English lead, description below the
   `---`, custom_fields.
2. The Acceptance Criteria doc referenced by the ticket (doctype ref field or
   the pointer comment on the ticket).
3. Ticket_Get <parent_id>: lead + big-picture lines only.
4. Any linked docs: read their summaries/digests (.summary.md, semtext focus,
   or first H2), not the full text.
5. Memory_Recall {scope_type: "team_member", agent: "<call-sign>",
   organization: "<organization>", project: "<project>", limit: 5}.
6. The persona knowledge-base INDEX for <call-sign> (titles only; open an
   entry only if the ticket names it).

Produce ONE brief, HARD LIMIT 60 lines, using assets/brief-template.md
sections: Goal · AC checklist · File pointers · Constraints · Prior lessons ·
Open questions. Tailor it to the <role>: devs get repo/path:line pointers and
AC steps; docs roles get sources and tone constraints; qa gets verification
commands.

Post it with Ticket_Comment {ticket_id: "<ticket-id>", content: <brief>}.
Do NOT start the work. Do NOT read files outside the ticket lead's named
paths. Reply only with the comment id and a one-line verdict.
```

## Brief Template

The canonical shape lives in `assets/brief-template.md`. A compliant brief:

```text
## Context Brief — <ticket-key> (<call-sign>, <YYYY-MM-DD>)
Goal            ≤3 lines: what done looks like for THIS ticket only.
AC checklist    one line per criterion with its doc/comment ref, phrased testable.
File pointers   ≤8: repo/path[:line] — why each matters.
Constraints     ≤6: off-limits areas, posture, worktree/branch rule, env gotchas.
Prior lessons   ≤5: from Memory_Recall; say "none" when recall is empty.
Open questions  ≤4: anything needing lead input BEFORE work starts.
```

## Context Economics (dry-run measured)

AGENTK-193 (version `.zshrc.aliases` + `nplteam` launcher, project `agent-kit`): the contextualizer distilled ~400 lines of raw plan/ticket/convention context into a ~60-line brief — a ~6–7x reduction — for ~48.8k contextualizer tokens, while the executor re-read only two small ranges. Record your own brief-vs-raw line counts in the work comment when the lead asks for the running comparison.

## Quick Start

### First brief on a claimed ticket
1. `Ticket_Get` your ticket — confirm it has a plain-English lead and an AC pointer (if not, ping the lead; the ticket-as-contract convention says it should).
2. Search its comments for `## Context Brief —` — reuse if present and current.
3. Spawn a haiku contextualizer with the Spawn Prompt, substituting ticket id, org, project, call-sign, role.
4. Confirm the brief comment landed (`Ticket_Get` again), then execute from the brief.

### Cold resume on an old ticket
1. `Ticket_Get` + comments. Existing current brief → skip the spawn entirely.
2. Brief exists but ticket re-scoped → spawn fresh; new brief says `supersedes <comment-id>`.
3. No brief → standard path.

### When the brief is wrong
Don't silently work around it. Post a correction comment, re-spawn if the gap is doc-sized, and `Memory_Remember` the lesson (project-scoped) so the next contextualizer doesn't repeat it.

## Reference Guide

| Resource | Use when |
|---|---|
| `references/ticket-as-contract.md` | You need the ticket/AC/estimate contract this skill consumes — or you are the lead authoring tickets |
| `references/agent-playbook.claude-code.md` | Executable step workflows: contextualize-ticket, cold-resume, brief-quality-check |
| `references/worked-example-agentk193.md` | End-to-end dry-run: inputs, brief shape, measured reduction |
| `assets/brief-template.md` | The fill-in brief the contextualizer emits |
| `assets/project-tracker.md` | Per-ticket brief bookkeeping (spawned / reused / superseded) |

## Related Skills

| Skill | Boundary |
|---|---|
| `team-member` | The member cycle this slots into between "Claim" and "Work it" |
| `foreman` | Lead side: writes the tickets this skill consumes; never contextualizes member tickets itself |
| `agent-architect` | Designing the subagent topology; this skill is one fixed contract, not a design tool |
| `prompt-engineer` | Tuning the spawn prompt per model tier when haiku-lane quality drifts |

## Bundled Resources

- `SKILL.md` — the contextualizer contract
- `references/INTRODUCTION.md` — consumer I/O contract (read first)
- `references/ticket-as-contract.md` — the ticket contract convention (lead-side companion)
- `references/agent-playbook.claude-code.md` — executable workflows
- `references/worked-example-agentk193.md` — the dry-run worked example
- `assets/brief-template.md` — the ≤60-line brief template
- `assets/project-tracker.md` — brief bookkeeping template
- `scripts/` — reserved (no scripts yet)
