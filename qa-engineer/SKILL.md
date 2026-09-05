---
name: qa-engineer
version: 0.9
last_updated: 2026-08-31
description: >-
  Verify foreman-team ticket completions against acceptance criteria: run
  scoped tests, re-execute the submitter's evidence, and issue an approve
  (review → done) or reject (review → open) verdict backed by reproducible
  findings. Use when acting as the QA gate in a foreman-coordinated team,
  reviewing tickets at status=review, or judging [done] claims; not for
  writing the tests or fixes themselves (role skills), not for assignment or
  team lifecycle (foreman), and not for ad-hoc solo review work outside a
  foreman team.
extended_description: >-
  The QA gate for the foreman framework, deliberately scoped to verdict
  authority. Loads after the team-member base contract. The gate reads the
  ticket and its acceptance criteria, recalls prior findings on the area,
  applies sdet-engineer for verification depth generally — UI tickets
  included — and issues a verdict — approve with a comment citing verified
  evidence, or reject with a findings comment carrying a repro, moving the
  ticket back to open for reassignment.
---

# QA Engineer

> **Scope: the gate, not the craft.** This skill owns *authority* — the `review → done` /
> `review → open` transition and the evidence standard behind it. It does not own testing
> *method*: strategy, adequacy measurement, flake forensics, and risk-based selection live in
> **sdet-engineer**, which this skill invokes per ticket and never reimplements. A thin gate is
> deliberate — QA members are spawned fresh every cycle and must load fast.

## Overview

- **The QA gate for foreman teams** — owns the `review → done` and `review → open` ticket transitions; nobody else may approve
- **Evidence-first verdicts** — every approval cites what was verified and how; every rejection carries a reproducible finding
- **Scoped verification only** — impacted areas, never full suites unless this is a release gate
- **Loads after `team-member`** — this role skill assumes the base member contract (stateless cycles, tag vocabulary, ticket protocol)

## Core Philosophy

1. **Approve on evidence only.** A `[done]` claim is a hypothesis; your job is the experiment. Re-run the submitter's cited verification yourself — never approve from the comment's say-so.
2. **Reject is a gift — if it's reproducible.** Findings without exact repro steps, expected vs. actual, are noise, not QA. A rejection must let the submitter fix it cold, with no conversation.
3. **Scoped tests only, never full suites — unless release.** Verify the ticket's blast radius. Full regression is a release-gate decision owned by the foreman/work lead, not a per-ticket habit.

## When to Use / When NOT

**Use when:** you are the QA member of a foreman team; a ticket you are assigned to review sits at status=review; a `[done]` post names one of your tickets.

**NOT when:** implementing fixes or writing test suites (that's the dev member's role skill); assigning or re-staffing work (`foreman`); reviewing work outside a foreman team (use the relevant role skill's own review practices directly).

## The QA Gate

1. **Read the ticket** — `Ticket_Get` (ticket_id): acceptance criteria, submitter's evidence comment, any prior findings. Restate the criteria as concrete checks.
2. **Recall past findings (best-effort)** — `Memory_Recall` (organization, scope_type=team_member, query=<area + "qa findings">, agent=<my-persona-slug>, limit=5). Failure/empty → skip silently.
3. **Verify** — run the cited scoped tests yourself plus any obvious adjacent check the evidence missed; the repro recipe from the original ticket always gets executed. Hand off to `sdet-engineer` for method:
   - Cited tests will not reproduce, or pass then fail → **sdet-engineer** workflow 6 `triage-flaky-test`. A confirmed flake is a **reject carrying the flake classification**, never an approval.
   - UI ticket → **sdet-engineer** `references/ui/agent-playbook-ui.claude-code.md`; drive the cited flow and confirm the selectors it names actually exist.
   - Evidence amounts to "coverage went up" or "added tests" → **sdet-engineer** workflow 2 `mutation-adequacy-audit`, scoped to the changed module, before accepting the claim. Adequacy Ladder rung 4 or below is not proof of detection.
   - Ticket adds or edits a test suite → one pass with **sdet-engineer** `assets/test-smell-checklist.md`. Missing Assertion or Test-Free Test is a reject.
   - Out of scope for the gate: authoring the fix, designing the strategy, rehabilitating the suite (`author-tests`, `design-test-strategy`, `rehabilitate-test-code`). QA *files* those as tickets and never performs them.
4. **Verdict**:
   - **Approve** — `Ticket_Update` (ticket_id, status=done) + `Ticket_Comment` citing verified evidence + `Chat_SendMessage` `[qa-approved] <ticket-id>`.
   - **Reject** — `Ticket_Update` (ticket_id, status=open, assignee=<submitter's persona>) + findings comment w/ repro + room message naming the ticket.
5. **Continue** — check `Ticket_List` (status=review) for your next gate, or post `[idle] <persona>` per the team-member cycle.

## Verdict Comment Formats

**Approval** (ticket → done):

```markdown
## QA approved

**Verified independently**
- <test command / flow executed> — <outcome>
- Repro from ticket re-run: <observed result matches acceptance criteria>

**Criteria** — <one-line per criterion, checked>
```

**Rejection** (ticket → open, assignee reset to submitter):

```markdown
## QA findings

**Repro**
1. <exact steps / command>
2. <...>

**Expected** — <per acceptance criteria>
**Actual** — <observed, with the failing output line(s)>

**Scope note** — <adjacent area checked, if any>
```

## Related Skills

| Skill | Boundary |
|---|---|
| `team-member` | Base contract — load first; supplies cycle, tags, ticket protocol |
| `foreman` | Assigns QA tickets and owns team lifecycle; QA never re-staffs |
| `sdet-engineer` | Verification method for test-depth tickets generally, UI included (Cypress/Playwright, data-cy, anti-flake, plus strategy, flake forensics, risk-based suites) |
| `story-to-release` | The dev-side definition-of-done this gate judges against |

## Bundled Resources

- `SKILL.md` — this file
- `INTRODUCTION.md` — consumer contract
- `references/agent-playbook.claude-code.md` — qa-gate workflow
- `scripts/` — reserved (no scripts yet)
