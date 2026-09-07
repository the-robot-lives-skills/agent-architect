---
name: worked-example-therobotdrafts-cycle.md
skill: foreman
version: 1.0
---

# Worked Example — One Foreman Cycle on therobotdrafts

End-to-end realistic cycle: foreman bootstraps a team for a portfolio web app, sdlc-engineer hands it 3 tickets (1 bug, 1 task, 1 user_story), dev implements, QA rejects the bug once, dev fixes, QA approves, members go idle, foreman reports an 8-line cycle status. All slugs literal; tool-call shapes are exact.

## Setup

- org: `noizu-labs` · project: `therobotdrafts` · resolved via `echo $NPL_ORG` / `echo $NPL_PROJECT` (MCP does not expand env vars).
- Consumer asks the foreman: "run a cycle; goal = clear the SSO bug and ship the invoice-export story."
- Product idea context (for the epic): SSO login broken for new accounts; invoice export CSV feature wanted; a landing-page tweak queued from sdlc-engineer.

## 1. Bootstrap

```
Session_Create
  { organization: "noizu-labs", project: "therobotdrafts",
    title: "foreman therobotdrafts",
    description: "foreman coordination session", status: "active" }
→ session: "0f8a2c1e-..."

Chat_CreateRoom
  { organization: "noizu-labs", name: "foreman-therobotdrafts",
    project: "therobotdrafts", session_id: "0f8a2c1e-..." }
→ room_id: "rm-77aa..."
```

Epic + seed tickets (the 3 from sdlc-engineer plus the epic):

```
Ticket_Create { organization: "noizu-labs", project: "therobotdrafts",
  ticket_type: "epic", priority: "high",
  title: "Cycle 1: SSO fix + invoice export + landing tweak",
  description: "Parent epic for sdlc-engineer cycle-1 handoff." }
→ epic: "tk-epic-01"

Ticket_Create { organization: "noizu-labs", project: "therobotdrafts",
  parent_id: "tk-epic-01", ticket_type: "bug", priority: "high",
  title: "SSO login 500 for newly created accounts",
  description: "New Authentik accounts hit a 500 at the OIDC callback.
  sdlc-engineer notes: suspected entity-ref unwrap in the auth path
  (known bug family: unwrapped Entity.ref ok-tuples). Needs repro + fix
  + regression test." }
→ "tk-bug-01"

Ticket_Create { organization: "noizu-labs", project: "therobotdrafts",
  parent_id: "tk-epic-01", ticket_type: "task", priority: "medium",
  title: "Landing page: tighten hero copy + swap screenshot",
  description: "Per sdlc-engineer signal: hero CTA underperforms. Swap
  screenshot for current wizard UI, tighten copy to one line." }
→ "tk-task-01"

Ticket_Create { organization: "noizu-labs", project: "therobotdrafts",
  parent_id: "tk-epic-01", ticket_type: "user_story", priority: "medium",
  title: "As a subscriber I can export my invoices as CSV",
  description: "Billing page gains an Export CSV button; downloads the
  subscriber's invoice history (date, amount, status). Scope: subscriber-
  own invoices only." }
→ "tk-story-01"
```

## 2. Spawn dev-1

Foreman composes from `assets/instructions/dev-implement.md` + framework-contract excerpt (see playbook formula). Abbreviated spawn prompt:

```
...template body... apply skill story-to-release
org: noizu-labs
project: therobotdrafts
room_id: rm-77aa...
ticket_ids: tk-bug-01, tk-task-01, tk-story-01
worktree_directive: one worktree per ticket, from the submodule's own .git
...FRAMEWORK CONTRACT excerpt (topology, ticket protocol, chat protocol, memory)...
```

Spawned as persona `dev-1`. dev-1 joins and claims:

```
Chat_JoinRoom   { room_id: "rm-77aa...", persona: "dev-1", minutes: 5 }
Memory_Recall   { organization: "noizu-labs", scope_type: "team_member",
                  agent: "dev-1", query: "OIDC callback entity ref unwrap", limit: 5 }
Ticket_Update   { ticket_id: "tk-bug-01", assignee: "dev-1", status: "in_progress" }
```

## 3. dev-1 completes tk-bug-01

```
Ticket_Update   { ticket_id: "tk-bug-01", status: "review" }
Ticket_Comment  { ticket_id: "tk-bug-01", action: "add",
  content: "Fixed: OIDC callback unwrapped Entity.Ref before match; added
  normalize step + regression test. Evidence: tests 118 pass / 0 fail
  (mix test), files touched: lib/auth/oidc.ex, test/auth/oidc_test.ex." }
Chat_SendMessage { room_id: "rm-77aa...", sender: "dev-1",
  content: "[done] tk-bug-01 OIDC unwrap fix + regression test, 118 pass" }
Memory_Remember { organization: "noizu-labs", scope_type: "team_member",
  agent: "dev-1", content_type: "procedural", topic: "auth",
  content: "OIDC callback path: Entity.Ref must be normalized before match/1;
  raw ok-tuple refs break newly created accounts.", summary: "normalize Entity.Ref in OIDC callback" }
```

## 4. Foreman spawns qa-1 (audit sees a review ticket with no QA actor)

Same-cycle: `Ticket_List` shows `tk-bug-01` at `review`; room delta shows `[done] tk-bug-01` and no qa persona has acted. Foreman composes `qa-review.md`:

```
...template body... apply skill sdet-engineer (Workflow 7 qa-gate)
org: noizu-labs
project: therobotdrafts
room_id: rm-77aa...
ticket_ids: tk-bug-01
...FRAMEWORK CONTRACT excerpt...
```

Spawned as persona `qa-1`.

## 5. QA rejects tk-bug-01 (findings comment)

qa-1 reproduces on a fresh account; fix covers the unwrap but the regression test didn't exercise the *new-account* seeding path.

```
Ticket_Update   { ticket_id: "tk-bug-01", status: "open" }
Ticket_Comment  { ticket_id: "tk-bug-01", action: "add", author: "qa-1",
  content: "qa-rejected findings: fix works for pre-existing accounts but a
  newly created account still 500s — repro: sign up fresh → OIDC callback →
  500; logs point at account-seed race, not the unwrap. Expected: login
  completes. Reassign to dev-1; add a seeded-account test case." }
Chat_SendMessage { room_id: "rm-77aa...", sender: "qa-1",
  content: "tk-bug-01 rejected: new-account seed race still 500s — findings on ticket" }
```

## 6. dev-1 fixes; qa-1 approves

dev-1 (still live, has `tk-task-01`, `tk-story-01` queued) re-claims and fixes the seed race:

```
Ticket_Update   { ticket_id: "tk-bug-01", assignee: "dev-1", status: "in_progress" }
# ... fix + seeded-account test ...
Ticket_Update   { ticket_id: "tk-bug-01", status: "review" }
Ticket_Comment  { ticket_id: "tk-bug-01", action: "add",
  content: "Round 2: added account-seed await in callback path + seeded-account
  regression case. Evidence: tests 121 pass / 0 fail incl. new case
  'login as freshly seeded account'; files: lib/auth/oidc.ex, lib/accounts.ex." }
Chat_SendMessage { room_id: "rm-77aa...", sender: "dev-1",
  content: "[done] tk-bug-01 seed-race fix, 121 pass incl. seeded-account case" }
```

qa-1 verifies (fresh signup repro + test suite) and approves:

```
Ticket_Update   { ticket_id: "tk-bug-01", status: "done" }
Ticket_Comment  { ticket_id: "tk-bug-01", action: "add", author: "qa-1",
  content: "qa-approved: verified fresh-account signup → OIDC login completes
  end-to-end; 121/121 tests green; seeded-account regression case present." }
Chat_SendMessage { room_id: "rm-77aa...", sender: "qa-1",
  content: "[qa-approved] tk-bug-01" }
```

## 7. Members drain and go idle

- dev-1 finishes tk-task-01 and tk-story-01 the same way (both later `[qa-approved] tk-task-01` / `[qa-approved] tk-story-01`). Its board is empty → dev-1 posts `[idle] dev-1` and terminates.
- qa-1's review queue is empty → posts `[idle] qa-1` and terminates.
- Foreman records both as retired in the tracker; **sends them nothing** — messaging stopped agents resurrects them with stale context.

## 8. Foreman's cycle status (8 lines)

```
FOREMAN therobotdrafts cycle 1
board: open=0 review=0 done_total=3 (+epic open)
moved: tk-bug-01→done (rejected once, seed-race round 2); tk-task-01→done; tk-story-01→done
spawned: dev-1 (3 tickets), qa-1 (audit: stale review)
retired: dev-1 [idle], qa-1 [idle]
escalated: none
blocked: none
next: epic closure next cycle; sdlc-engineer handoff for cycle 2 backlog
```

## What made this work

- **QA gate held**: bug reached `done` only via qa-1's approval comment, after a rejection the foreman never had to adjudicate — the ticket protocol handled the loop.
- **Foreman budget**: ~10 tool calls total (session, room, 4 creates, 1 list, 1 delta, 2 spawns); it never saw a line of code, a diff, or a test log — only comments and tags.
- **Teardown**: both members terminated at `[idle]`; cycle 2 gets fresh `dev-2` / `qa-2` (or fresh `dev-1` in a later cycle) with zero accumulated context.
- **Reconstruction**: a foreman with no memory of this cycle could re-derive all of it from `Ticket_List` + the comment trails + room tags.
