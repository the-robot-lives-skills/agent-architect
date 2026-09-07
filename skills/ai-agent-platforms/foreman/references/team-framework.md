---
name: team-framework.md
skill: foreman
version: 1.0
---

# Team Framework — Deriving Multi-Member Agentic Teams

THE reference for deriving a multi-member agentic software team from this skill. Read when standing up, scaling, or debugging a team. The foreman's own workflows live in `agent-playbook.claude-code.md`; this doc covers the team as a system.

## Topology

```
user / autonomous-loop
   └── foreman            (top lead — minimal context, no code reads, no approvals)
        └── sdlc-engineer (work lead — runs the 8-stage improvement loop,
                           hands foreman a stream of scoped tickets)
             ├── QA member               (skill: sdet-engineer; approves/rejects `review` tickets)
             ├── dev members             (npl-tdd-coder / npl-tdd-tester executors;
             │                            story-to-release, refactoring-engineer skills)
             ├── triage member           (user reports → site-walkthrough → tickets)
             └── technical-writer        (documentation tickets)
```

Durable state lives ONLY in the tobor npl-mcp server (tickets, chat room, memory) + local skill files (role templates, tracker). Every agent assumes no conversational memory survives a cycle; each cycle re-derives state from the MCP.

## Topology patterns

| Pattern | Members | When to use | Tradeoff |
|---|---|---|---|
| **minimal** (2-member) | foreman + dev | solo-maintainer repos, tiny backlogs, spike work | No QA gate: dev's `[done]` goes straight to done? NO — even minimal runs a QA gate, or the pattern is not this framework. Minimum viable gate: foreman spawns qa-1 only when a ticket hits `review`. |
| **standard** (3-role) | foreman + sdlc-engineer + dev + qa | default for any product repo with users | QA gate always staffed; triage handled ad hoc by foreman creating tickets from user reports directly. |
| **full** (5-role) | standard + triage + docs | products with active user-report flow or docs debt | Two more spawn/teardown churn sites; use only when signal volume justifies. |

Scaling rule: add a role when the foreman itself starts doing that role's triage work manually two cycles in a row. Remove a role when its members go `[idle]` unanswered for 3+ cycles.

## Persona / call-sign conventions

- **Persona slug = assignee id.** `qa-1`, `dev-1`, `dev-2`, `triage-1`, `docs-1`.
- Numbered per role; **never reuse a slug mid-cycle** for a different agent. A retired `dev-1`'s successor is `dev-2` (or `dev-1` again only in a later cycle after tracker shows retired — prefer incrementing).
- `Ticket_Update assignee` uses the persona slug, so board state and room identity always agree.
- Memory call-signs (`Memory_Remember agent:`) use the same slug so lessons attribute to the member instance that learned them.

## Spawn-prompt composition formula

```
spawn_prompt =
  role_template            # Instruction_Render (if registered) OR read local
                           # assets/instructions/<role>.md  ← guaranteed path
+ "apply skill <X>"        # named skill pointer per routing table
+ ticket_ids               # explicit ids to claim/work
+ project + org + room_id  # slugs/substitutions, literals not env vars
+ framework_contract_excerpt  # verbatim from agent-playbook (topology, ticket
                              # protocol, chat protocol, memory protocol)
```

Role templates bundled with this skill:

| Template | Member | Params |
|---|---|---|
| `assets/instructions/dev-implement.md` | dev | `{{org}} {{project}} {{room_id}} {{ticket_ids}} {{dev_skill_pointer}} {{worktree_directive}}` |
| `assets/instructions/qa-review.md` | qa | `{{org}} {{project}} {{room_id}} {{ticket_ids}} {{qa_skill_pointer}}` |
| `assets/instructions/triage-report.md` | triage | `{{org}} {{project}} {{room_id}} {{signal_source}}` |
| `assets/instructions/sdlc-handoff.md` | sdlc-engineer | `{{project}} {{org}} {{cycle_goal}} {{signal_summary}}` |

Registration into the instruction store (`Instruction_List` / `Instruction_Render`) is an optional optimization; local file read is the guaranteed path. The foreman must never inline-invent a role prompt when a template exists.

## Member context lifecycle

```
spawn (fresh agent, composed prompt, zero history)
  → work (claim: Ticket_Update assignee+self, status=in_progress)
  → [done] (status=review + evidence comment + room tag)
  → qa-approved (QA flips to done + approval comment)
  → [idle] (member posts tag, no next assignment)
  → teardown (member terminates itself; foreman records retirement)
  → (next cycle) fresh spawn replaces it
```

Rules:

1. **Idle is self-declared and terminal.** The foreman never messages a member after `[idle]` — stopped agents must not be resurrected; messaging one resurrects it with stale context.
2. **Working members persist across cycles.** A member mid-ticket at cycle end keeps running; only `[idle]` members are replaced. Refresh nothing that is still working.
3. **Knowledge outlives the member** via three channels only: the ticket, the comment trail, `Memory_Remember`. Anything said only in a DM or remembered only in the member's context is lost — treat that as a bug when you see it.
4. **Orphan cleanup is the foreman's job.** If a member died with `in_progress` tickets: `Ticket_Update {status: open, assignee: ""}` + `[orphaned]` comment; next spawn claims fresh.

## Scaling rules

| Signal | Action |
|---|---|
| dev-1 is the assignee on >4 open tickets, or cycle latency grows from review-queue starvation | spawn `dev-2`, split the backlog across them (disjoint ticket sets — no shared tickets) |
| `review` tickets age ≥1 cycle with no QA actor | spawn/refresh `qa-1` with just the stale ids |
| user reports arriving faster than foreman can file them | promote to full topology: `triage-1` |
| same ticket rejected ≥2x by QA | stop the loop: escalate-blocked workflow (re-scope → split → reassign → user) |
| member's tickets all done and it keeps posting | it should have posted `[idle]` — this is protocol drift; audit, don't converse |

Parallelization: dev members work disjoint ticket sets in per-task worktrees (pass the directive via `{{worktree_directive}}`); QA is naturally serialized over the review queue; triage and docs are independent of dev.

## Failure modes and counters

| Failure | Symptom | Counter |
|---|---|---|
| **Orphaned tickets** | `in_progress` tickets whose assignee is a retired persona; no `[done]` ever arrives | Foreman audit each cycle: every `in_progress` ticket must map to a live member; orphans → reset to open + `[orphaned]` comment. Prevention: `{{ticket_ids}}` scoped small; members post `[blocked]` instead of going silent. |
| **Phantom QA approvals** | ticket at `done` with no approval comment, or approval from a non-qa persona | qa-gate-audit workflow: verify approval comment exists AND author is a qa persona AND it cites what was verified; else flip back to `review` + `[audit]` comment. |
| **Member context bloat** | long-lived members grow slow and drift; their summaries get vaguer | The `[idle]`/teardown loop IS the counter — enforce it. Never reward members for "staying helpful"; retire on idle. Fresh spawn re-derives from MCP at trivial cost. |
| **Zombie resurrection** | retired persona posts again after teardown | Ignore the message; audit the tickets it references. Never reply. Increment to a fresh slug for future work. |
| **Chat-as-state** | decisions living only in room messages | Decisions that matter get a ticket comment; room tags are pointers (`[done] <id>`), not records. |
| **Foreman scope creep** | foreman starts reading files, writing code, or approving | Hard invariant violation — see playbook invariants 1–3. If the team is too small to cover the work, change the topology, not the foreman's role. |
