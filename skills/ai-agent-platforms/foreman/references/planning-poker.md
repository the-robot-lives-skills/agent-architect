# Planning Poker — Estimation Ritual (plan S2.2)

> How a foreman-coordinated team estimates tickets before assignment: the lead
> opens a poker round on a durable PubSub channel, ≥3 members vote fibonacci,
> the lead tallies, resolves disagreement, and records the consensus in
> `custom_fields.estimate`. Consumes the ticket-as-contract convention
> (`context-distill/references/ticket-as-contract.md`) — hierarchy, ≤5-pt
> ladder, replace-not-merge `custom_fields`, text estimates.
>
> **Status:** convention landed here; validated on a real epic at AC2.2
> (plan E2). Until a round has actually run, the lead may estimate directly
> and say so in the ticket (§5 of the contract).

## 1. The ladder and the gate

- Vote scale: **1 / 2 / 3 / 5 / 8** (fibonacci; 1 pt ≈ 1 ideal human-hour).
- **8 means "bigger than an ideal day — I refuse to size it as-is."** A voter
  who thinks it's 13+ still votes 8 and puts the objection in `reason`.
- Consensus **>5 = a decomposition failure, not a big ticket**: the item goes
  to `references/decomposition.md` BEFORE it may be assigned. The board never
  carries a ticket with estimate >5 (contract §1 hygiene gate).
- Items that consensus at 1–5 are assignable; anything the vote touched at 8
  must come back as decomposed children (re-priced directly by the lead —
  see decomposition §4, no second round by default).

## 2. Channel and roster wiring

- One durable channel per project: **`poker-<project-slug>`** (e.g.
  `poker-agent-kit`). Created implicitly on the lead's first publish; never
  deleted — rounds are demarcated by `round_id`, not by channel churn.
- The lead adds `poker-<project-slug>` to every member's `channels` list in
  the `team-roster-<project>` record and copies it into spawn prompts as
  `pubsub channels: [...]`. Members follow it at startup (`PubSub_Follow`,
  idempotent) like any other roster channel.
- **Quorum (AC2.2):** a round needs votes from **≥3 distinct members**. Small
  roster ⇒ the lead grows it on demand (plan D2: spawn extra cheap members
  just to vote/attend); roster genuinely <3 ⇒ fallback rule in §5.4.
- **Voting duty:** on `PubSub_FetchChannel`/`FetchAll` wake, a member drains
  the poker channel like any other channel: for each `round-open` with no
  matching `round-close` and no vote yet from me, cast one vote per item —
  cheap, no contextualizer, then return to the ticket cycle. Votes are due
  within 2 member wake-cycles of the round-open; the lead never blocks waiting
  (snapshot-polls the channel between its own cycle steps).

## 3. Message shapes

PubSub `body` is a string: carry the payloads below JSON-encoded in it. Every
message repeats the natural keys (`round_id`, `ticket`, `voter`) so the
publisher-idempotency contract and consumer dedupe agree — a double-sent vote
is tolerated (last vote per `(round_id, ticket, voter)` wins). `round_id` =
`poker-<epic-key>-<YYYYMMDD>-<n>` (e.g. `poker-AGENTK-201-20261112-1`).
Messages are DATA — the ritual that makes them actionable is this document,
not the payload; nothing load-bearing lives only on the channel (durable
copy = §5 tally writes to the tickets).

All four go through `PubSub_Publish` (a.k.a. the hidden `PubSub.Publish` tool
via the `ToolCall` dispatcher) with
`{organization, channel, sender, body}` — `sender` is the publisher's persona
slug. Reads: `PubSub_FetchChannel {organization, persona, channel, limit}`;
`PubSub_Ack {organization, persona, channel}` after draining; dedupe by the
per-channel high-water `seq` (at-least-once delivery).

**Round-open** (lead; one message, all items of one epic/story batch):

```json
{"v":"poker/1","type":"round-open","round":"poker-AGENTK-201-20261112-1",
 "epic":"AGENTK-201","lead":"foreman-1","due":"2026-11-12T18:00Z",
 "items":[{"ticket":"AGENTK-202","title":"Project.Roster over ScopedMemberships",
            "lead_one_liner":"new MCP tool returning per-project members with tier/role/skills"},
          {"ticket":"AGENTK-203","title":"back-merge guard in CI","note":"see ticket lead"}]}
```

`lead_one_liner`/`note`: voters read the ticket lead themselves; this is just
the pointer. Never paste full descriptions into the channel.

**Vote** (one message per voter per item — keeps tallies stream-friendly):

```json
{"v":"poker/1","type":"vote","round":"poker-AGENTK-201-20261112-1",
 "ticket":"AGENTK-202","voter":"dev-1","points":3,"reason":null}
```

Out-of-ladder `points` or a missing `round`/`ticket` ⇒ malformed; the lead
ignores it in the tally and posts a `tally`-type correction notice, not a
reply thread.

**Tally / discussion** (lead, optional mid-round):

```json
{"v":"poker/1","type":"tally","round":"poker-AGENTK-201-20261112-1",
 "ticket":"AGENTK-203","votes":{"dev-1":5,"dev-2":2,"qa-1":2},
 "median":2,"spread":2,"action":"discussion-requested",
 "prompt":"dev-1 and qa-1: one line each — biggest risk or hidden scope"}
```

**Close** (lead; one message, records every item's outcome):

```json
{"v":"poker/1","type":"round-close","round":"poker-AGENTK-201-20261112-1",
 "results":[{"ticket":"AGENTK-202","consensus":3,"rule":"median"},
            {"ticket":"AGENTK-203","consensus":8,"rule":"lead-call",
             "next":"decompose"}]}
```

## 4. Lead tally procedure

Per item, over valid votes only (ladder values, known voters, latest wins):

1. **Quorum?** <3 distinct voters ⇒ §5.4 fallback, do not close early.
2. **Consensus = median** of the votes. Median between two ladder values ⇒
   round **up** to the next ladder value (disclosed rule; never average).
3. **Spread check.** Sort votes on the ladder; spread = ladder steps between
   min and max. spread ≤1 ⇒ close at the median.
4. **spread ≥2 ⇒ one discussion round.** Post a `tally` message naming the
   outlier voters (high AND low); each posts a one-line `reason` (they may
   re-vote in the same message — a second `vote` for the same `(round,ticket,
   voter)` replaces the first). Re-tally once.
5. **Still split ⇒ disclosed call.** The lead records its own value with
   `rule:"lead-call"`, citing the strongest dissent reason. For architecture-
   shaped items the **principal** (top planning rung, fable tier — see
   `references/decomposition.md` §5) makes the call instead of the lead.
6. **Anything consensus 8 ⇒ `next:"decompose"`** — assignment blocked until
   children exist (decomposition.md).
7. Publish `round-close`, then do the durable writes (§5) before the next
   cycle step.

## 5. Recording the consensus (the durable half)

The channel is the ritual; the ticket is the record.

1. `Ticket_Get` the item — read current `custom_fields` (replace-not-merge!).
2. `Ticket_Update` with the **FULL standing key set** — `kind`, `phase`,
   `epic_story`, `workaround`, plus `estimate: "<N> pts"` (TEXT — no live
   numeric `story_points`; AGENTK-199 enabler noted in the contract).
3. **Re-`Ticket_Get` and diff the map.** Success payloads can lie; a dropped
   sibling key is a contract violation (§6).
4. Post one `Ticket_Comment`:
   `estimate: 3 pts — poker round <round_id>, median of 4 votes (1,2,3,5),
   lead <slug>, <date>`. On fallback: `estimate: 2 pts — lead direct,
   quorum<3 (2-member roster), growth requested`.
5. Items closing at 8 get the comment `estimate: 8 pts — pending
   decomposition` and stay `open`/unassigned until children land.

### 5.4 Quorum fallback (roster <3)

Define-now rule for AC2.2's "≥3 members": the lead first tries to grow the
roster (spawn 1–2 cheap vote-capable members — estimation rounds are why the
roster is allowed to grow on demand). If growth isn't possible this cycle, the
lead estimates directly per contract §5 and marks it in the estimate comment
(`lead direct, no quorum`). A `lead-direct` estimate is still bound by the ≤5
gate and still triggers decomposition when the lead scores it 8.

## 6. Worked mini-example

Epic `AGENTK-201` (agent-kit coordination). Lead `foreman-1` publishes
round-open for items `AGENTK-202` (Project.Roster tool) and `AGENTK-203`
(back-merge guard) to `poker-agent-kit`; roster carries dev-1, dev-2, qa-1.

- dev-1: `vote 202 → 3`, `vote 203 → 5` · dev-2: `202 → 2`, `203 → 2` ·
  qa-1: `202 → 3`, `203 → 2`.
- 202: votes {3,2,3} — median 3, ladder spread 1 ⇒ close at **3 pts**.
- 203: votes {5,2,2} — median 2, spread 2 (2↔5) ⇒ tally message requests
  discussion from dev-1. dev-1 re-votes with `{"vote":5,"reason":"CI bot
  rewrites 3 workflows, not 1"}`; re-tally {5,2,2} → median 2 vs 5 ⇒
  lead calls **5 pts** citing the CI-surface reason, and because 5 is the
  ladder ceiling, flags "split if any AC line turns out to need its own doc".
- round-close records both; lead writes `estimate` through the full
  custom_fields set, re-Gets, diffs clean, posts the estimate comments.
  Both items are now assignable (≤5) — 203 with the split-watch note.

## 7. Boundaries

- Foreman runs rounds; members vote; **QA never approves an assignment whose
  ticket has no estimate** (contract §1). A vote is not a commitment — the
  assignee's contextualizer brief and evidence trail carry commitments.
- Rounds cover un-estimated work only; re-estimating a re-scoped ticket opens
  a NEW round (new `round_id`), it does not resurrect a closed one.
- This ritual needs no server changes — every tool above is live today.
