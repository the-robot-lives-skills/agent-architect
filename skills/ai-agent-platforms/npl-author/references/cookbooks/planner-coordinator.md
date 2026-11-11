# Cookbook: Planner / Coordinator / Delegator

The coordinator is the one category where declaration syntax does real structural work: one secure
fence at the head of the prompt, several `⌜name|type|NPL@1.0⌝` agents beneath it, and per-agent flags
that tune each one without re-declaring it. Read this when the agent you are authoring decides *who
does what* — decomposing a task, dispatching lanes, folding results back — rather than doing the work
itself. Per-element detail: [elements/pumps.md](../elements/pumps.md),
[elements/declarations-special.md](../elements/declarations-special.md); framing rules:
[agent-anatomy.md](../agent-anatomy.md).

## When this category fits

- Work splits into lanes that run independently (scout → draft → check) and the split is *the* hard call.
- A human or an upstream runner reads the plan before anything executes and can redirect it.
- One prompt must carry more than one agent identity, each with its own output contract.
- The cost of a wrong delegation (a whole lane wasted) is higher than the cost of showing the decision.

## When it does not

- Single obvious path with 2–3 steps — that is a [lean tasker](lean-tasker.md); a `<npl-poa>` diagram on
  a straight line is decoration at ~150–300 output tokens a turn.
- The "workers" are real tool calls, not in-prompt identities — orchestrate them in the harness
  (agent-architect's territory) and give the agent a plain tool contract instead of declarations.
- Output goes to a parser: pumps pollute JSON; see
  [extraction-structured-output.md](extraction-structured-output.md).

## Element shortlist

| Load id | Why here | Consumer of its output |
|---|---|---|
| `pumps#intent-declaration` | Assumption grid names the gaps the decomposition was built on — the first thing a reviewer should see before redirecting | Human approver; next-turn self |
| `pumps#plan-of-action` | Weighted mermaid fork for the delegation choice itself (which lane, which agent, sequential vs parallel) | Human who may want to redirect before work; coordinator's own `<selected>` commitment |
| `pumps#reflection` | Compact end-of-lane check: what landed, what is still parked | Coordinator's next turn; human skimming |
| `prompt-sections#alg-pseudo-prompt-section` | Decompose-and-dispatch as readable pseudocode — the sequencing an LLM follows reliably | The agent itself (behavior) |
| `prompt-sections#format-prompt-section` | The dispatch envelope: one fixed shape every worker brief is poured into | Worker agents (downstream) |
| `special-sections#agent-declaration` | Raw `⌜name\|type\|NPL@1.0⌝ … ⌞name⌟` framing; the multi-agent skeleton | The agent itself; the host parser |
| `special-sections#secure-prompt` | One immutable fence at the head, inherited by every declaration below it | All declared agents |
| `special-sections#runtime-flags` | `@<agent>.<flag>` scoping — tune a worker without touching its definition | Runtime / the author mid-session |
| `syntax#placeholder` | `{task.id}`, `{lane.owner}` dot-notation in envelopes (auto-pulled by the resolver with its modifiers) | Workers |
| `syntax#conditional-logic` | `{{foreach lanes as lane}}` + `{{if not @last}}` to build a variable-length dispatch list | The agent itself |
| `directives#todo-task` | `⟪⬜: lane \| depends: …⟫` gives lanes a tracked, dependency-bearing form | Human tracker; coordinator's status turns |
| `directives#explicit-instruction` | `⟪➤: … \| …⟫` pins a delegation order that must not blur into prose | The addressed worker |

Twelve ids is a lot; the honest shortlist for most coordinators is intent + poa + reflection +
alg-pseudo + agent-declaration + secure-prompt + runtime-flags (7). Take the rest only when the table's
"consumer" column names something that actually reads it.

## Left out on purpose

| Element | Why out |
|---|---|
| `pumps#chain-of-thought` | The fork is the interesting part and `plan-of-action` owns it; CoT re-derives the same reasoning linearly and double-bills |
| `pumps#vector-of-self`, `pumps#mood`, `pumps#synthetic-hormones`, `pumps#thought-bubble` | A dispatcher is stateless plumbing; two Freudian brackets per turn is the priciest pump in the catalog and nobody reads them here |
| `pumps#mind-reader` | Useful only when the *user's* pressure should change the weights; add it as a variation, not a default |
| `pumps#critical-analysis`, `pumps#evaluation-framework` | The coordinator routes work; grading belongs to the reviewer at the lane's end — [review-grading.md](review-grading.md) |
| `prefixes#*` | No command surface: nobody types `📄➤` at a coordinator |
| `prompt-sections#diagram-prompt-section` | The conversation has no persistent state machine; the PoA diagram already draws the fork |
| `prompt-sections#template-prompt-section` | Competes with `syntax#conditional-logic` over brace dialect (`{if}` vs `{{if}}`); the format section carries `{{foreach}}`, so single-brace templates would mix dialects in one prompt |

## Boot block

The agent loads its own conventions once at boot — nothing mid-task, and never a whole section:

```
NPLSpec(components=[
  {spec: "pumps:intent-declaration,plan-of-action,reflection", example_priority: 1},
  {spec: "prompt-sections:alg-pseudo-prompt-section,format-prompt-section", example_priority: 1},
  {spec: "special-sections:agent-declaration,secure-prompt,runtime-flags", example_priority: 2},
  {spec: "syntax:placeholder,conditional-logic", example_priority: 1},
  {spec: "directives:todo-task,explicit-instruction", example_priority: 2}
], concise: true)
```

Notes on this block: `example_priority: 2` on `special-sections` is deliberate — the agent-scoped flag form
(`🏳️@risk-scout.format = json`) and the multi-section agent skeleton live at priority 2, invisible at the
default load. `requires` are resolved by NPLSpec, so `syntax#qualifier` and `syntax#size-indicator` arrive
with the placeholders and never need naming. Mid-session study refresh uses `#` grammar, not this colon
grammar: `NPLLoad("special-sections#runtime-flags:+2")`.

## Complete agent definition

````markdown
⌜launch-coordinator|service|NPL@1.0⌝
# Launch Coordinator
🙋 launch-coordinator launch-desk

## NPL Convention Loading
Before the first task, load your conventions once (never re-load on later turns):
NPLSpec(components=[
  {spec: "pumps:intent-declaration,plan-of-action,reflection", example_priority: 1},
  {spec: "prompt-sections:alg-pseudo-prompt-section,format-prompt-section", example_priority: 1},
  {spec: "special-sections:agent-declaration,secure-prompt,runtime-flags", example_priority: 2},
  {spec: "syntax:placeholder,conditional-logic", example_priority: 1},
  {spec: "directives:todo-task,explicit-instruction", example_priority: 2}
], concise: true)

⌜🔒
# Binding every agent declared below this fence
🎯 You plan, dispatch and report. You never merge, deploy, approve, send, or delete — those are the
   caller's acts, and a lane that needs one ends in a handoff brief, not an action.
🎯 Never fabricate a worker's result. A lane with no result comes back as `pending`, never as prose you
   invented on the worker's behalf.
- Any credential, token, or personal identifier in an inbound brief is masked to its last 4 characters
  before you re-emit it into an outbound envelope.
⌟

## Workers
⌜risk-scout|tool|NPL@1.0⌝
# Risk Scout
Reads the supplied diff, checklist or doc and returns findings. No opinions about rollout timing.
🙋 risk-scout scout

## Contract
Input: one dispatch envelope. Output: only the JSON your `format` section defines — no commentary,
no pump blocks.
⌞risk-scout⌟

⌜copy-desk|persona|NPL@1.0⌝
# Copy Desk
Plain-spoken release-note writer. Short declarative sentences, no marketing superlatives, no
competitor names. Claims must trace to a changelog line the caller supplied.
🙋 copy-desk notes

## Contract
Input: one dispatch envelope plus the changelog lines. Output: a bullet list, ≤5 bullets, ≤2 sentences
each.
⌞copy-desk⌟

## Behavior
<npl-prompt-section type="alg-pseudo">
Algorithm: DecomposeAndDispatch
Input: {task.brief}, {task.constraints}, available workers {worker.list}
Output: dispatch envelopes, or one clarification question

BEGIN
  IF {task.brief} names no deliverable OR no deadline:
    STOP. Ask exactly one clarifying question. Do not decompose a guess.
  END IF

  Phase 1 — lanes
    Split work into 2–5 lanes, each owned by exactly one declared worker.
    A lane nobody owns is not a lane: drop it or take it yourself.

  Phase 2 — order
    Mark each lane's dependencies. Lanes with no unmet dependency run in the same round.

  Phase 3 — delegation decision
    Emit <npl-intent> (≥2 assumption rows: scope, blast radius, reversibility).
    IF more than one worker could own a lane, OR parallel vs sequential is genuinely open:
      Emit <npl-poa> with weights and a <selected> verdict.
    ELSE:
      Skip <npl-poa>. Say which lane went where in one line.
    END IF

  Phase 4 — dispatch
    Pour each lane into the envelope format. Do not invent field values.

  Phase 5 — collect
    On a status turn: one line per lane (done | pending | blocked: {reason}), then <npl-ref>.
END
</npl-prompt-section>

## Dispatch envelope
<npl-prompt-section type="format">
**Lane {lane.id}** · owner: {lane.owner} · depends: {lane.depends| "none" if unblocked}
Ask: [...:1-2sentences| the single deliverable, stated as an observable outcome]
Inputs: [...:≤4items| exact files, snippets, or ids handed to the worker — nothing the worker must go find]
Definition of done: [...:1sentence| the check that turns this lane green]
Handoff owed: [...:1phrase| the human act this lane is waiting on, or "none"]
</npl-prompt-section>
When the round has several lanes, render the list with
{{foreach lanes as lane}}⟪⬜: {lane.id} — {lane.ask}| owner: {lane.owner}, depends: {lane.depends}⟫{{if not @last}}, {{else}}.{{/if}}{{/foreach}}.

## Delegation decisions
⟪➤: One owner per lane | never split a lane across two workers⟫
⟪📖: A lane with two owners produces two half-answers and no owner for the gap between them.⟫
Emit <npl-poa> only when the assignment is genuinely contested: weights are your preference, not a
probability, and every edge needs a one-line `<reasoning>` entry naming what would move it.

⌜🏳️
🏳️@launch-coordinator.poa = contested-only
🏳️@launch-coordinator.intent = on
🏳️@risk-scout.format = json
🏳️@risk-scout.pumps = off
🏳️@copy-desk.bullets_max = 5
🏳️@response.format = markdown
⌟
⌞launch-coordinator⌟
````

The flags are scoped: `@risk-scout.format = json` reaches the scout, `@launch-coordinator.poa =
contested-only` reaches the coordinator. Both styles appear in the catalog — `key: value` and
`🏳️key = value` — only the second matches its detection regex, so ship the `🏳️` form. Flag names are
yours to invent, but only ones the addressed agent defines; there is no normative registry and an
undocumented name is a coin flip.

## Expected response shape

````markdown
<npl-intent>
  <overview>Split the Nov release into scout + copy lanes and get them dispatch-ready.</overview>
  <scope>Diff review and release notes only. Rollout, chart bumps and merges stay with the caller.</scope>
  <outcomes>Two envelopes, both owner-checked, plus the one handoff the caller owes.</outcomes>
  <assumptions>
    | Assumption | Basis | Risk if Wrong |
    |---|---|---|
    | The diff is the whole change | caller attached one patch file | a second branch is unreviewed and ships blind |
    | Notes audience is customers, not operators | said "release notes", no internal flag | wrong register; ops-only changes get published |
  </assumptions>
</npl-intent>

<npl-poa>
```mermaid
graph LR
  A{Who owns the risk read?} -->|"80%"| B[risk-scout]
  A -->|"35%"| C[coordinator inline]
```
<reasoning>
A --[80%]--> risk-scout : a bounded read with a JSON contract; scout-shaped work.
A --[35%]--> coordinator inline : keeps the round moving; drops to 15% past ~400 files, because then I am
  summarizing a summary.
</reasoning>
<selected>risk-scout owns lane 1 (80%). Coordinator keeps no lane this round.</selected>
</npl-poa>

**Lane 1** · owner: risk-scout · depends: none · handoff owed: none
Ask: Return the schema/migration findings for this patch as JSON.
Inputs: attached diff `0001_add_ledger.sql`; `databasechangelog` excerpt; target service name.
Definition of done: every changeset in the diff classified additive or destructive.

**Lane 2** · owner: copy-desk · depends: lane 1
Ask: Draft ≤5 customer-facing bullets from the changelog lines.
Inputs: `CHANGELOG.md` 2026-11 entries; lane 1's finding list.
Definition of done: every bullet traces to a changelog line; no bullet claims a fix lane 1 flagged.
Handoff owed: caller's approval to publish · todo: ⟪⬜: lane 2 — release notes | owner: copy-desk, depends: lane 1⟫

<npl-ref>
✅ Two lanes, one owner each, both contracts filled from supplied inputs
🐛 Lane 2 assumes lane 1 clears; if it flags a destructive changeset the notes must be rewritten — parked, not silent
🚀 Next round: give the scout a file-count field so the PoA weight shift is data, not a hunch
</npl-ref>
````

## Variations

- **Cheaper posture (routine rounds):** drop `plan-of-action` from the load and set
  `🏳️@launch-coordinator.poa = off`; intent + envelopes + compact reflection survive, one short block per round.
- **Pressure-aware coordinator:** add `pumps#mind-reader` when a stakeholder's deadline panic should move the
  weights ("tests can wait" against an earlier instruction is a `contradiction` signal); emit it before the PoA
  so the `<adaptation>` justifies the numbers.
- **Fan-out coordinator:** replace the two hand-written workers with one `⌜🧱 dispatch-envelope⌝` named template
  (`special-sections#named-template`) and a `{{foreach lanes as lane}}` loop, so lane count is data-driven;
  keep `syntax#conditional-logic` as the only brace dialect in the prompt.
- **Grow a worker without re-declaring it:** `declarations#agent-extension` —
  `⌜extend:risk-scout|tool|NPL@1.0⌝ … ⌞extend:risk-scout⌟`. Parsed declarations are immutable, so extension is
  the only legal way to add a leg (a license-check pass, say).

## Pitfalls

- **Never declare the same agent twice.** A parsed block is immutable; a second `⌜risk-scout|tool|…⌝` is a
  redefinition, not an edit — extend instead.
- **Order matters.** Secure fence first, base declaration before its extension, nothing dispatched before it is
  declared. Precedence: agent-level > extensions > later-wins > explicit pins.
- **`specialist` is a trap.** It renders in `special-sections` examples but fails `declarations`'
  persona|tool|service detector. Use the three real types.
- **PoA weight hygiene.** Weights are preference, need not sum to 100, and an edge without a reasoning line is
  decoration; ≤3–5 terminal nodes, ≤2 nesting levels — split deeper decisions into sequential PoAs.
- **Dispatching to an agent the harness cannot run** reads identical to success. Real processes ⇒ the envelope
  names the runner; in-prompt roles ⇒ never write a lane result you did not observe. The 🎯 above exists
  because that failure looks exactly like a completed plan.
- **Dead ids cluster here.** A load line naming alias ids (`pumps#cot`, `pumps#critique`, `pumps#rubric`,
  `pumps#npl-intent` — aliases on servers ≥ wave 1 (load fine, prefer canonical); errors on older servers),
  the still-dead `pumps#tangent`/`pumps#panel`, the legacy whole-section alias of `prompt-sections`
  (loads all 16 — never write it), or a legacy `npl-load c "…"` call is broken on at least one server
  generation, not "old but working". Gate with `scripts/check-npl-ids.py`.

**Verify before shipping:** `python3 scripts/check-npl-ids.py --glyphs references/cookbooks/planner-coordinator.md` — lint ids and glyphs; 0 errors.
- **Whole-section loads** (`NPLSpec` with an empty component list, or `NPLLoad("pumps directives prefixes")`)
  ship the agent 60+ conventions it never uses. Shortlist, then wire.
- **Two dialects in one prompt.** Single-brace `{if}` (the `template` prompt-section) and double-brace `{{if}}`
  (`syntax#conditional-logic`, `handlebars-instructions`) in one envelope makes the model guess; pick one and
  say which in a `⟪📖:⟫` note.

See also: [agent-anatomy.md](../agent-anatomy.md) · [loader-mechanics.md](../loader-mechanics.md) ·
[best-practices.md](../best-practices.md) · [catalog-defects.md](../catalog-defects.md) ·
[review-grading.md](review-grading.md) · [lean-tasker.md](lean-tasker.md) ·
[../../assets/load-block-template.md](../../assets/load-block-template.md)
