# Decomposition Playbook — Splitting >5-pt Items (plan S2.3)

> What happens after a poker round closes an item at 8 (or the lead scores a
> direct estimate at 8): the lead/principal splits it into ≤5-pt units, each
> written to the ticket-as-contract shape, then the role-lead annotates
> capacity/complexity and elects assignees by the complexity→tier ladder.
> Companion: `references/planning-poker.md` (the gate that triggers this
> doc); contract: `context-distill/references/ticket-as-contract.md`.
>
> **Status:** convention landed; validated on a real epic alongside the first
> poker round (AC2.2).

## 1. When to split

- Poker consensus 8 (any vote that could only be expressed as "≥8") — always.
- Lead-direct estimate at 8 (quorum fallback) — always.
- A ≤5 item mid-execution that a `[blocked]` comment shows is really two
  units (assignee proposes, lead performs the split) — opportunistic.
- Never split to dodge review: subtasks must each leave the board in a
  QA-verifiable state on their own AC.

## 2. Split axes (pick one primary, per item)

| Axis | Use when | Shape of children |
|---|---|---|
| **By AC criterion** | the story's acceptance lines are independent and individually verifiable | one child per AC line + a thin integration child wiring them |
| **By artifact touched** | the work spans disjoint files/modules (CI vs chart vs code) | one child per artifact surface — children then run conflict-safe in parallel (no shared files; team-framework split rule) |
| **By interface seam** | producer + consumer of one new interface (API, tool, contract) | child A defines the interface + stub + doc; child B implements against it; child C integrates/tests |

Choose the axis that makes each child's "Done" one sentence (contract §2). If
two children must edit the same file, split along that file instead — merge
conflicts are a re-split signal, not a coordination plan.

## 3. Child ticket shape (contract-compliant)

Every child, at create time (`Ticket_Create` with `parent_id` of the split
parent, `ticket_type` per §3.1):

1. **Plain-English lead** (What/Why/Done) + `---` + detail zone — contract §2.
2. **2–3 lines of parent big-picture copied forward** into the lead zone —
   contract §4; the cold reader must never need a second `Ticket_Get`.
3. **AC carried down**: the parent's AC lines this child satisfies, verbatim
   and testable, in the child's AC set (story-level: AC doc, contract §3).
4. `custom_fields`: full standing set (`kind`, `phase`, `epic_story`,
   `workaround`, `estimate`) — estimate set per §4, `epic_story` pointing at
   the parent key.
5. The parent ticket gets a `Ticket_Comment`: split map (child keys, axis,
   order) — and stays `open`/unassigned until children are all ≤5.

### 3.1 Subtask vs story boundary (resolves the open spec question)

A child is a **story** (`user_story` + its own AC doc) when it needs its own
acceptance-criteria document — i.e. its Done is externally verifiable beyond
"the parent's steps continue" (its own QA gate, its own deploy, a consumer
outside the parent). Otherwise it's a **subtask** (`subtask`), inheriting the
parent's AC lines listed in the child lead. Rule of thumb: if you can't
write the child's AC in ≤3 checkable lines it's still a story — and if the
child's own estimate lands >5, it decomposes again (recursion terminates at
the ladder floor, 1 pt).

## 4. Re-poker after a split? (resolves the open spec question)

**No second round by default.** Poker priced the parent; the split's job is
to guarantee ≤5. The lead/principal sets each child's `estimate` directly
(lead-direct, marked in the estimate comment per planning-poker §5 step 4).
Exceptions:

- A child lands at 8 under the lead's own pen ⇒ it's not decomposed enough —
  re-split (§2 again), never re-vote a unit that refuses the ladder.
- Two+ members dispute the sizing/comment within a cycle of the split ⇒ the
  lead opens a **new** round containing only the disputed children.
- The split itself being wrong (axis dispute) is a lead/principal call — it
  goes back to the board, not the channel.

## 5. Electing assignees: capacity/complexity notes → tier routing

After children exist and before assignment, the **role lead** (dev-lead,
qa-lead, … — the plan's assign step) enriches each child, then elects:

1. **Capacity/complexity note** posted as a `Ticket_Comment` before the
   assign step (or a line in the detail zone while grooming):
   - `complexity: routine | moderate | complex | architectural` — judged
     against what the child's Done actually requires, not its points;
   - `capacity: <member slugs + in-flight load>` — who could take it and
     what they'd be displacing (one ticket in flight is the member rule);
   - `constraints:` cross-repo access, posture, sensitive files, pairing
     needs.
2. **Elect by complexity → seniority/tier** (D1: personas carry tier NAMES;
   run-claude profile slots resolve the model — never provider ids here):

| Complexity | Role rung | Tier | Typical 1–5 pt work |
|---|---|---|---|
| architectural / hard planning & design | principal | `fable` | split maps, interface-seam definitions, cross-system plans |
| complex implementation / multi-file reasoning | staff | `opus` | new tool surfaces, schema-adjacent code, migrations |
| moderate | senior | `sonnet` | ordinary feature code, docs restructures, test authoring |
| routine execution — incl. **easy-but-long** | engineer | `haiku` | mechanical sweeps, step-by-step fixes, lookups, formatting |

3. **Delegate down, always.** An easy item that takes many hours still goes
   to haiku — cost per point sinks, velocity holds. Seniority is spent on
   judgment, never on patience.
4. **Escalation bubbles up on demonstrated failure, never on importance:**
   assignee posts a `[blocked]`/comment naming the failed attempts (error
   output, approaches tried) → lead re-spawns the same unit one rung up with
   the failure comment cited; the reverse (demotion when a higher tier
   over-thinks a routine unit) is allowed at the next reassign. Importance
   of the ticket is NOT an escalation reason — the parent big-picture line
   is where importance is recorded.
5. Assign with the workaround notification pair (contract §8): @mention in
   `foreman-<project>` + `Notify` DM, until `ticket_assigned` ships live.

## 6. Worked example — 8-pt story → ≤5-pt children

Parent `AGENTK-203` "Back-merge guard for chart repos" closed at poker 8 pts
(median with dissent; lead flagged decomposition). Axis: **interface seam** —
each surface meets the same guard contract.

| child | type | lead (What/Why/Done) | est | complexity → assign |
|---|---|---|---|---|
| AGENTK-231 | subtask | "Define the guard contract in `docs/` + a shared `gh-wait` check shape so every repo implements the same rule. Done: contract doc merged, one stub check passes." | 2 | architectural → principal/fable (defines the seam everything else hits) |
| AGENTK-232 | subtask | "Implement the chart-tag guard in CI for repo A per AGENTK-231's contract. Done: red PR demo on a stale tag." | 3 | complex → staff/opus |
| AGENTK-233 | subtask | "Same guard, repos B–D — mechanical copy of A's pattern. Done: green across three repos." | 3 | routine/easy-long → engineer/haiku (three files, zero judgment) |
| AGENTK-234 | **story** | "Guard results surface in the PM pane feed. Done: its own AC doc — externally verifiable beyond the parent's steps." | 2 | moderate → senior/sonnet |

Each child carries: copied 2-line big-picture ("release flow drifts when
bump-chart lands on main only; the guard makes the next promotion fail loudly
instead of silently"), AC lines from the parent, full `custom_fields` with
`estimate` + `epic_story: AGENTK-203`; parent comment: `split 8pts→2+3+3+2,
axis=interface-seam, order 231→232→233, 234 after 231`. No re-poker — lead
set child estimates (marked `lead direct — children of split AGENTK-203`).
233 is the delegation-down proof: 3 pts of pure patience at haiku, while the
seam definition sits with the principal.

## 7. Boundaries

- Splitting is a **lead/principal act**; members propose splits via comments
  but never re-parent tickets themselves (team-member scope rule).
- Children inherit the parent's epic linkage; parentage via `parent_id`,
  blockers via `blocks → epic` (contract §7).
- This playbook needs no server changes — `Ticket_Create`, `Ticket_Update`,
  comments, room + `Notify` are all live.
