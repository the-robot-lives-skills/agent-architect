# Worked Example — AGENTK-193 (dry-run, 2026-11-11)

> The E0 dry-run that this contract was extracted from. Facts are from the
> session ledger `.tmp/sessions/2026-11-11-agent-kit-team-system.md`
> (monorepo) and plan `~/.claude/plans/update-for-agent-kit-we-immutable-river.md`.

## The ticket

- **AGENTK-193** (`a9dd9ff7…`), project `agent-kit`, org `the-robot-lives`,
  type task, child of epic "Agentic team system v1" (`b209b52f…`).
- Scope: version `~/.zshrc.aliases` into `dotfiles/zshrc.aliases` (symlink
  back) + add the `nplteam <call-sign>` launcher + `dotfiles/npl-bootstrap.md`
  — the monorepo's blocker #6 was itself the dry-run task (plan D5).
- Groomed by lead pm-1 (opus tier) **per the ticket-as-contract shape**:
  plain-English lead above `---`, parent big-picture,
  `custom_fields {kind, phase, epic_story: S0.4, estimate: "3"}`.
- Assigned to devops-1 (haiku tier) with the AGENTK-189 workaround: room
  @mention **and** `Notify` DM.

## The contextualizer pass

devops-1 (via `team-member` cycle step 5→6) spawned a haiku contextualizer
BEFORE touching a file:

- Inputs: ticket + epic-parent lead + plan §"Kickoff execution sequence"
  ranges (L180–215 as the big-picture source, read as summaries/ranges) +
  `Memory_Recall {scope_type: team_member, agent: devops-1, limit: 5}` +
  monorepo conventions pointer list.
- Output: a ~60-line role-tailored brief posted with
  `Ticket_Comment {ticket_id: a9dd9ff7…, content: <brief>}` — the param was
  discovered live to be `content`, and that gotcha is now in the convention's
  field notes.

Raw context an executor would have had to read: ~400 lines (plan sections +
convention doc + launcher spec). Brief: ~60 lines. **≈6–7x reduction** per
stage. Measured tokens: contextualizer ≈48.8k; the executing coder re-read
only two small ranges and cost ≈41.8k + ≈47.8k (devops-1 total ≈163.2k) —
the executor never read the plan whole.

## The execution pass

Working from the brief only: monorepo **main** (no worktree — HARD RULE),
`dotfiles/` created with the versioned aliases + bootstrap, symlink swapped,
CHANGELOG line appended. Commits `84d3be02` (files, explicit pathspec) and
`c0b6a1bd` (CHANGELOG via temp-index plumbing after the shared-index safety
gate fired on foreign staged edits). Evidence comment with both SHAs,
`status=review`, `[done]` in the room, wiki day-page entry with REMAINING.
The lead held the QA gate at owner sign-off (D6) — no self-approve.

## What this run changed in the contract

1. **`content` param** — recorded in field notes (this skill's spawn prompt
   states it; nobody has to rediscover it).
2. **Owner feedback "description weird + too terse"** → the plain-English
   lead + `---` + structured detail shape became REQUIRED on every ticket
   (convention §2; later back-applied as leads on 16 existing tickets).
3. **`custom_fields` REPLACE behavior** surfaced when a partial update
   dropped keys → convention §6's send-all-keys + re-Get rule.
4. **The brief's real payoff is the second day:** a cold claimant reads
   comment `## Context Brief —` and skips the entire ~400-line path again.

## Abridged brief (shape illustration — excerpted, not verbatim)

```text
## Context Brief — AGENTK-193 (devops-1, 2026-11-11)
Goal: dotfiles/zshrc.aliases + npl-bootstrap.md versioned, ~/.zshrc.aliases
symlinked back; nplteam <call-sign> launches team stubs; owner-verifiable.
AC checklist: [AC-002 refs] file pair committed · symlink correct · function
parses · bogus call-sign fails clean · bootstrap substitutes {{CALL_SIGN}}.
File pointers: ~/​.zshrc.aliases (source) · dotfiles/ (new home) ·
plan §Kickoff L188–210 (launcher + bootstrap text) · monorepo CLAUDE.md
§HARD RULE (main-only).
Constraints: monorepo = commit on main, NO worktree/branch · explicit pathspec
· CHANGELOG in touched repo · off-limits jass/gnp/lacrosse · no secrets.
Prior lessons: none (recall empty for devops-1 at run time).
Open questions: QA approver = owner per D6 — confirmed; none blocking.
```
