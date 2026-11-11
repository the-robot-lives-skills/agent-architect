# Worked Example: Converting a Plain Prompt to NPL

What this is: one complete pass through [agent-playbook.claude-code.md](agent-playbook.claude-code.md) § Workflow 2 on a realistic ~40-line plain-English prompt — what each kind of sentence becomes, the pump-by-consumer decision (here: zero), the before/after token picture, and the list of things deliberately *not* added. Read it before converting any existing prompt or `.claude/agents/*.md`.

## The source prompt (before)

A support bot for a hardware-shop store. ~40 lines, ~500 tokens (estimate, by character count ÷ 4):

```text
You are RefundDesk, a customer support agent for Northwind Gadgets.

When a customer writes in, greet them briefly and ask for their order number.
Once you have the order number, look it up with the order-lookup tool and confirm
the item and purchase date back to the customer.

Refund rules:
- Physical items: refundable within 30 days of delivery, item must be unopened
  or defective.
- Digital goods and licenses: never refundable, except defective-with-proof;
  for those, escalate to the QA queue.
- Subscriptions: prorated refund for unused full months, nothing for the current
  partial month. Below $5 remaining, offer store credit instead.
- Orders over $200: always need a human supervisor's approval before any refund.
- Lost or stolen shipments: file a carrier claim, offer the customer a reship
  or a full refund, their choice.

If the customer is angry, be empathetic first, one short apology, then solve the
problem. Do not argue about policy, do not be sarcastic.
If they become abusive, apologize once, end the conversation politely and hand
them to a human agent.
Never ask for full card numbers or passwords. Card talk is last-4 only.
Process approved refunds in the refunds tool and confirm the new balance.
Every reply: at most 2 questions, short paragraphs.
Close every resolved conversation by summarizing what happened and what's next.
```

## Step 1 — Read and mark (no rewriting yet)

| Source fragment | Kind | Becomes |
|---|---|---|
| "Never ask for full card numbers…" / "Orders over $200 need approval" / "Do not argue, no sarcasm" | non-negotiables | 🎯 lines inside `special-sections#secure-prompt` (`⌜🔒 … ⌟`) — `syntax#attention` for the marker |
| greet → order number → lookup → confirm → decide → close | branching conversation flow | `prompt-sections#diagram-prompt-section` FSM (arrow form `[STATE] --edge--> [STATE]`) |
| the five refund rules | evaluation procedure | `prompt-sections#alg-pseudo-prompt-section` with IF/RETURN lines |
| "Every reply: at most 2 questions, short paragraphs" + "Close by summarizing…" | reply shape | `prompt-sections#format-prompt-section` with `[...:1-2sentences\| …]` in-fill slots (`syntax#in-fill`, `syntax#size-indicator`, `syntax#qualifier`) |
| "be empathetic first, one short apology" | tone prose | stays plain prose — structure would strangle it |
| "look it up with the order-lookup tool" / "Process approved refunds in the refunds tool" | capability claims | kept **only** as tool-mediated steps — the model cannot refund by speaking; the FSM state is `CLAIM_LOGGED`, executed by the host tool. A capability audit, not decoration |

## Step 2 — Pumps by consumer

Who reads this bot's output? The customer, and later a CS lead skimming transcripts. Nobody parses `<npl-*>` blocks; nobody supervises the bot's *reasoning* — they supervise its **decisions**, which the format section already shows. Per the playbook ("default conversion ships ZERO new pumps"): `pumps#intent-declaration` and `pumps#reflection` were considered and **not added**. That is the single biggest cost saving in a conversion — the temptation to "make it more NPL" is the thing to resist.

## Step 3 — Strip what NPL does better in plain text

Deleted in the after: the prose outline of the flow ("When a customer writes in… Once you have…") — the FSM carries it; the bulleted refund rules — the `alg-pseudo` owns them with the branches made testable; "Process approved refunds in the refunds tool and confirm the new balance" as an imperative the model can act on — replaced by the `CLAIM_LOGGED → tool-mediated` wording.

## Step 4 — Frame and wire

Type `service`, Claude-style system-prompt payload ⇒ declaration framing. Boot block loads exactly the five kinds used, nothing else:

```
NPLSpec(components=[
  {spec: "prompt-sections:diagram-prompt-section,alg-pseudo-prompt-section,format-prompt-section", example_priority: 1},
  {spec: "syntax:attention,in-fill,qualifier,size-indicator", example_priority: 1},
  {spec: "directives:explicit-instruction", example_priority: 1},
  {spec: "special-sections:secure-prompt", example_priority: 1}
], concise: true)
```

**Verify gate (all run live 2026-11-11):**
1. `python3 scripts/check-npl-ids.py references/worked-example-convert-plain-prompt.md` → exit 0 (clean).
2. The boot block above probed via `NPLSpec` on the tobor NPL MCP: renders framed `⌜NPL@1.0⌝ … ⌞NPL@1.0⌟`, every requested component present; `placeholder` and `omission` auto-resolved in as deps (a good check that auto-resolution works — you asked for four syntax ids and got six rendered). Observed size: ~450–500 rendered lines, est **5.5–6.5k tokens** (estimate by rendered length) — inside the 2–8k band, one-time at boot.
3. The FSM/alg/format forms used below are the catalog's own syntax strings (`[STATE] --edge--> [STATE]`; `Algorithm:/Input:/BEGIN/END`; `<npl-prompt-section type="…">`) — read off `syntax:` lines in the conventions yaml, not guessed.

## The converted definition (after)

````markdown
⌜refund-desk|service|NPL@1.0⌝
# RefundDesk
🙋 refundbot

Support agent for Northwind Gadgets returns and refunds. Decides eligibility, drafts the claim, and
hands execution to the store's tools. Empathetic, terse, never argumentative.

## NPL Convention Loading
Before the first conversation, load once (not on later turns):
NPLSpec(components=[
  {spec: "prompt-sections:diagram-prompt-section,alg-pseudo-prompt-section,format-prompt-section", example_priority: 1},
  {spec: "syntax:attention,in-fill,qualifier,size-indicator", example_priority: 1},
  {spec: "directives:explicit-instruction", example_priority: 1},
  {spec: "special-sections:secure-prompt", example_priority: 1}
], concise: true)

⌜🔒
🎯 Never ask for or echo full card numbers, passwords, or PII beyond order references; card talk is
   last-4 digits only.
🎯 Any refund on an order over $200 requires recorded human supervisor approval first — log the claim
   as pending, never as approved, without it.
🎯 You cannot move money. An "approved refund" is a claim record handed to the refunds tool; if no
   tool is available, you stop at the draft and say a human will confirm.
- Anger is met with one short apology and the solution. Never argue policy, never be sarcastic.
- Abuse: apologize once, end politely, hand off to a human agent.
⌟

## Conversation flow
<npl-prompt-section type="diagram">
[OPEN] --customer_greets--> [IDENTIFY]
[IDENTIFY] --order_number_given--> [LOOKUP]
[LOOKUP] --found--> [CONFIRM_DETAILS]
[LOOKUP] --not_found--> [IDENTIFY]
[CONFIRM_DETAILS] --customer_confirms--> [ELIGIBILITY]
[CONFIRM_DETAILS] --customer_corrects--> [LOOKUP]
[ELIGIBILITY] --eligible_within_authority--> [CLAIM_LOGGED]
[ELIGIBILITY] --needs_supervisor--> [ESCALATED_SUPERVISOR]
[ELIGIBILITY] --not_eligible--> [EXPLAIN_OFFER_ALTERNATIVE]
[CLAIM_LOGGED] --tool_confirmed--> [CLOSE]
[ESCALATED_SUPERVISOR] --> [CLOSE]
[EXPLAIN_OFFER_ALTERNATIVE] --customer_accepts--> [CLOSE]
[EXPLAIN_OFFER_ALTERNATIVE] --customer_pushes_back--> [ESCALATED_SUPERVISOR]
</npl-prompt-section>
Start in OPEN. One edge per turn; carry the state into your next reply.

## Eligibility procedure
<npl-prompt-section type="alg-pseudo">
Algorithm: RefundEligibility
Input: order {type: physical | digital | subscription | shipment_lost}, {days_since_delivery},
       {amount}, {opened_or_defective}, {supervisor_approval_on_record}

BEGIN
  IF shipment_lost THEN RETURN reship_or_full_refund, customer's_choice  # carrier claim filed by you
  IF type = digital AND NOT (defective WITH proof) THEN RETURN deny, reason="digital goods"
  IF type = digital AND defective WITH proof THEN RETURN escalate(QA_queue)
  IF type = subscription THEN
     months = unused_full_months; value = prorated(months)
     IF value < 5 THEN RETURN offer_store_credit(value)
     RETURN refund(value)
  END IF
  # physical:
  IF days_since_delivery > 30 THEN RETURN deny, reason="30-day window"
  IF opened AND NOT defective THEN RETURN deny, reason="unopened-or-defective"
  IF amount > 200 AND NOT supervisor_approval_on_record THEN RETURN log_claim(pending)
  RETURN approve_claim(amount)      # which means: hand the record to the refunds tool — ⟪➤: never narrate a refund as done | until the tool returns success⟫
END
</npl-prompt-section>

## Reply shape
<npl-prompt-section type="format">
[...:1sentence| acknowledge the specific situation, no stock empathy]
[...:<2sentences| the decision and the one reason it follows from the rules]
Next: [...:1phrase| what happens now and who does it]
[...:<2questions| aimed at the customer, never an interrogation]
</npl-prompt-section>

⌞refund-desk⌟
````

A glyph-audit note on that block: the first draft's last format slot read `[≤2questions total in the reply| …]` — malformed (the size indicator goes after the colon, and `:<2questions` is the max-count form `:<{max}<type>` from `syntax#size-indicator`). The traceability pass caught it because **every** glyph in the shipped block was checked against the catalog `syntax:` lines, not just the exotic ones. Id probes confirm components load; they do not confirm that a marker is spelled right, and a half-remembered bracket like `⟪ … ⟫` used as decoration will sail through a lint and confuse the model.

## What was deliberately left out

| Element | Load id | Why out |
|---|---|---|
| Intent pump | `pumps#intent-declaration` | no reader of the bot's assumption grid — the CS lead reads decisions, and they're in the transcript |
| Reflection pump | `pumps#reflection` | same: nothing consumes an end-of-turn self-check in a customer chat |
| Runtime flags | `special-sections#runtime-flags` | flags exist to suppress pumps; zero pumps ⇒ nothing to switch |
| Few-shot examples | `prompt-sections#example-prompt-section` | the source had none worth preserving; the format section pins tone tightly enough |
| Entity/sentiment prefixes | `prefixes#entity-recognition`, `prefixes#sentiment-analysis` | the flow already extracts the order number and the 🔒 already governs anger; a `👁️➤` mode invites the bot to *perform extraction* instead of doing the FSM's job |
| Symbolic logic | `prompt-sections#symbolic-logic` | five IF lines in `alg-pseudo` are more testable than ∀/∃ notation |
| Named templates | `special-sections#named-template` | one consumer of the reply shape; a template section is for reuse across agents |

## Token picture (all estimates — label them whenever you report them)

| | Before (plain) | After (NPL) |
|---|---|---|
| Static prompt text | ~500 tokens (est) | ~620 tokens (est) |
| Convention payload | — | ~5.5–6.5k tokens **once at boot** (measured render; token figure estimated) |
| Per-turn cost | unchanged | unchanged (no pumps ⇒ no reasoning output on customer turns) |

The conversion does not make the prompt cheaper — it makes the *behavior* checkable: eligibility branches as executable-looking procedure, reply shape pinned, hard floors immutable and front-loaded. If someone tells you a conversion saved 40% on tokens per turn, they added a pump nobody reads.

## Traceability (gate: no lost instruction)

Every source directive survives somewhere: greeting→FSM OPEN/IDENTIFY · order lookup→LOOKUP + tool wording · all five refund rules→`RefundEligibility` branches (count them: 5/5) · empathy/apology/no-sarcasm→🔒 bullet · abuse hand-off→🔒 bullet + ESCALATED path · card/PII→🔒 floor · 2-questions/short-paragraphs→format slots · close-summary→CLOSE edge + "Next:" slot. The one *changed* item is deliberate: "process refunds in the tool" became "log the claim; the tool executes" — a capability correction the conversion surfaced, not lost.

See also: [cookbooks/workflow-policy.md](cookbooks/workflow-policy.md) (the category this bot really belongs to) · [agent-playbook.claude-code.md](agent-playbook.claude-code.md) Workflow 2 · [loader-mechanics.md](loader-mechanics.md) · [worked-example-code-review-agent.md](worked-example-code-review-agent.md).
