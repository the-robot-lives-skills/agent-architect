# Ticket-as-Contract Convention

> The ticket is the specification. A well-formed ticket lets a cold reader —
> human or agent, any tier — know what, why, and done, without asking. This is
> the lead-side contract that `context-distill` (the assignee-side
> contextualizer) consumes. Plan E2 (AC2.1): epic→story→subtask, each ≤5
> points; plain-English lead on every ticket; AC doc per story.
>
> Status: conventions + existing tools only (plan D4). The server enablers
> (numeric `story_points`, merge-not-replace `custom_fields`, wired
> assignment notifications, wiki read path) are ticketed separately
> (AGENTK-189/198/199 and the live-param notes below); this doc designs around
> their absence, not their arrival.

## 1. Hierarchy and size

- **Epic → story → subtask.** Epics group a shippable outcome; stories carry
  acceptance criteria; subtasks are the execution units.
- **Every unit ≤5 fibonacci points.** The ladder is 1/2/3/5 (1 pt ≈ 1 ideal
  human hour, so 5 pts = a full ideal day). Anything a poker round scores
  >5 is a decomposition failure, not a big ticket: the lead/principal splits
  it before assignment.
- **Board hygiene gate:** a closed ticket with estimate >5 is a convention
  violation — the board query for it should return zero rows.

## 2. Ticket shape — the plain-English lead

Every ticket description is two zones separated by a `---` line:

```text
<LEAD — 3–6 lines, plain English>
What: the change/outcome, one sentence, no unexplained jargon.
Why: one sentence of motive a non-specialist follows.
Done: one sentence describing the observable end state.
---
<STRUCTURED DETAIL — steps, file pointers, ids, links, history>
```

- The lead is for **the owner and cold readers**; the detail below `---` is
  for agents and follow-ups. Owners read leads; agents skim lead + brief and
  expand detail on demand.
- Jargon rule: any term a fresh member couldn't parse from the ticket alone
  either gets a gloss in the lead or moves below the separator.
- This shape came from owner feedback on the AGENTK batch ("description weird
  + too terse") — terse-but-structured failed the human gate; both zones are
  required.

## 3. Acceptance Criteria doc per story

- One **Acceptance Criteria** doctype document per story, referencing the
  ticket. Author with `Document_Create` (shape probe via
  `DocumentType_Get` first — live shape can drift from develop code).
- **Linking has no ticket-link primitive:** `Document_Link` is doc↔doc only
  and `Ticket_Attach` accepts no document type. Do both live-safe moves:
  1. set the doc's **ref field → ticket** (the doctype's ticket reference);
  2. post a `Ticket_Comment` on the ticket pointing at the doc id/title.
- Write criteria testable and one line each (Given/When/Then or checkable
  statements). QA verifies against them verbatim; the contextualizer lifts
  them into the brief's AC checklist.

## 4. Subtask parent context

Every subtask carries, in its description lead zone:

- **2–3 lines of parent big-picture** — copy-forward, not a pointer: the
  reader must not need a second `Ticket_Get` to know why this exists; and
- **`parent_id` set** on the ticket record itself (hierarchy is machine-read
  from the field; the prose is for humans).

## 5. Estimates

- Record the estimate in **`custom_fields.estimate` as TEXT** (e.g. `"3 pts"`
  or `"3"`). There is **no live numeric `story_points` field** yet (AGENTK-199
  enabler).
- **Top-level `story_points` / `estimate` params on `Ticket_Update` are silent
  no-ops** — they return success and persist nothing. Never trust a success
  payload: estimate your writes through `custom_fields` only.
- Poker (S2.2) is the scoring ritual — landed as
  `foreman/references/planning-poker.md`: ≥3-member fibonacci votes on the
  `poker-<project>` PubSub channel, median tally, consensus recorded through
  this section's rules. On a roster too small for quorum, the lead sets
  estimates directly and says so in the ticket (rounds are why the roster may
  grow on demand).

## 6. `custom_fields` is REPLACE, not merge

Any `Ticket_Update` carrying `custom_fields` **overwrites the whole map**.

- Send **ALL keys every time** — the standing set is
  `kind`, `phase`, `epic_story`, `workaround`, `estimate` (omit one and it is
  gone).
- **Re-`Ticket_Get` after every custom_fields write** and diff the map. The
  success payload can lie.
- Pattern that has actually cost time: a status-only update that happened to
  include a partial `custom_fields` silently dropped the other keys; the dry
  run's later status updates survived only because they omitted
  `custom_fields` entirely.

## 7. Links

- Operational kinds: **`blocks` / `blocked_by` / `relates_to`**
  (`duplicates`, `parent_of`, `child_of` exist; use the big three unless you
  mean the others).
- A blocker child of an epic links **`blocks` → the epic** (the gap blocks
  epic completion; a tasker's intuition to flip this is wrong — the direction
  was confirmed on the dry-run batch).
- Parentage is expressed by `parent_id`, not by a link kind.

## 8. Assignment notification (workaround in force)

Server-side `ticket_assigned` dispatch is fixed on develop but not yet
released live (AGENTK-189). Until it is, the assign step is **both**:

1. `@mention` the assignee's call-sign in the team room, **and**
2. a `Notify` DM to the assignee.

An assignment with neither is an assignment nobody got.

## 9. Role-tailored reading protocol

| Reader | Reads | Expands |
|---|---|---|
| Owner | ticket lead (+ day-page in wiki) | on demand only |
| Lead | leads + board fields | detail when grooming |
| Contextualizer | ticket + AC + parent lead + doc SUMMARIES | never whole docs (pointers into the brief instead) |
| Executor | the posted brief | marked steps only, then deep arch docs on demand (R18) |
| QA | AC doc + evidence comment | brief as map |

Wiki reads hit the same discipline: until the `Wiki_PageGet` read path ships
live (AGENTK-198), read day-pages via the web UI or ask the page's creator
for a report — writes work fine.

## 10. Field notes — live-verified params (2026-11-11)

Verified against the live endpoint during E0/E1 (re-corrected memory
`reference_tobor_tool_param_gotchas`):

- `Ticket_Comment` → param is **`content`** (not `body`).
- `Ticket_Create` → full params work live: `description`, `project` (slug),
  `ticket_type`, `queue_id`, `parent_id`, `assignee`, `reporter`,
  `custom_fields`. An earlier "extras rejected" report did NOT reproduce —
  don't pre-minimize your creates.
- `Ticket_Update` accepts `project` and `project_id` (cross-project move
  efficacy still unproven — don't rely on it; re-file instead).
- `Document_Link` is doc↔doc only; `Ticket_Attach` has no document type → use
  §3's double-link pattern.
- `Instruction_Create` → param is `body` (contrast with Ticket_Comment).
- `Chat_SendMessage` → `room_id`, `sender`, body param.
- Top-level `story_points`/`estimate` = silent no-ops; `custom_fields`
  REPLACE (see §6); always re-Get to verify any write that matters.
- Tobor working tools can be **enabled-but-hidden** in a client's native
  listing — reach them via the `ToolCall` dispatcher; a missing tool from
  `ToolSearch` is not a missing capability.

## 11. Follow-up stubs — now landed

Both E2 siblings of this convention are defined as foreman references; this
section records where they resolved the questions left open here.

- **poker-ritual (plan S2.2) → `foreman/references/planning-poker.md`.**
  Estimation rounds on the durable `poker-<project>` PubSub channel
  (`PubSub_Publish`/`Follow`/`FetchChannel`/`Ack`, existing tools only): lead
  posts round-open with the item list; ≥3 distinct members vote fibonacci
  1/2/3/5/8 (8 = "decompose me"); lead tallies by median (between-ladder
  rounds up), one discussion round on spread ≥2, disclosed lead/principal
  call after; consensus lands here via §5 (`custom_fields.estimate` TEXT)
  and §6 (full key set, re-Get diff). Open questions resolved: vote-cast
  format = one JSON `vote` message per voter per item (§3); tie-break =
  median-round-up → discussion → disclosed call (§4); quorum <3 = grow the
  roster on demand, else lead-direct estimate marked no-quorum (§5.4).
  Anything >5 goes to decomposition before assignment — never assigned as-is.
- **decomposition-playbook (plan S2.3) → `foreman/references/decomposition.md`.**
  Lead/principal splits >5-pt items along AC-criterion / artifact-touched /
  interface-seam axes into contract-shaped ≤5-pt children (plain lead, AC
  carried down, parent big-picture copy-forward, `parent_id`); the role-lead
  posts a capacity/complexity note before electing the assignee, and
  complexity routes to seniority/tier (architectural→principal/fable,
  complex→staff/opus, moderate→senior/sonnet, routine and easy-but-long→
  engineer/haiku, delegated down). Escalation on demonstrated failure
  bubbles one rung up. Open questions resolved: no re-poker after a split
  (lead prices children directly; a new round covers only ≥2-member disputes);
  subtask-vs-story boundary = a child needs its own AC doc when its Done is
  externally verifiable beyond the parent's steps (§3.1). Validation of a
  full round on a real epic is AC2.2 — the ritual and playbook are defined
  now, exercised on the next live estimation batch.
