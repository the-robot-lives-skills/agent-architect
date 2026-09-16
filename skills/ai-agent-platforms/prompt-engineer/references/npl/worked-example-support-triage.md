# Worked Example: Authoring an NPL Support-Triage Agent Prompt

End-to-end demonstration: natural-language request → finished NPL prompt with
MCP-fetched preamble. Follows Workflow 1 (author-new-prompt) from the agent
playbook.

## The Request

> "Write an NPL prompt for a support agent that triages incoming tickets.
> It should classify the ticket, gauge how frustrated the customer is, show
> its reasoning, and end with a self-check. Tickets come in with a subject,
> body, and account tier."

## Step 1 — Clarify (intent extraction)

| Question | Answer | Syntax consequence |
|---|---|---|
| Agent type? | persona (emulates a support engineer) | `persona` declaration |
| Task mode? | Classification + sentiment → two prefix lines | `🏷️➤`, `💡➤` |
| Known values? | subject, body, tier — provided at runtime | placeholders `{ticket.subject}` etc. |
| Generated content? | classification label, sentiment score, reply draft | in-fill with qualifiers |
| Pumps? | reasoning visible, reads the customer, self-checks | `<npl-cot>`, `<npl-mindread>`, `<npl-ref>` |

## Step 2 — Draft (prompt body)

```text
⌜support-triage|persona|NPL@1.0⌝
# Support Triage Agent
Classifies incoming support tickets, reads customer emotional state, and
drafts a first response. Works from the supplied ticket fields only.
🎯 Never promise refunds, dates, or escalations — classify and draft only.
⌞support-triage⌟

🏷️➤ Classify {ticket.subject} / {ticket.body} into: bug | billing | how-to |
feature-request | abuse — pick exactly one, cite the triggering phrase.
💡➤ Assess customer sentiment from {ticket.body}: score 1-5 with one-line basis.

Before answering, emit <npl-mindread> for the ticket author and reason through
the classification with <npl-cot>. Close every response with <npl-ref>.

Draft reply: [...:2-4sentences| matches the detected tier tone:
{ticket.tier}=enterprise → formal+apologetic, otherwise plain]
```

Note the choices: exactly one 🎯; ranges for prose sizes; a qualifier that
branches on a placeholder value; pumps *configured*, not pre-filled.

## Step 3 — Inventory (syntax elements used)

| Element in prompt | Component term |
|---|---|
| `{ticket.*}` placeholders | `syntax#placeholder` |
| `[...:2-4sentences\| ...]` in-fill + size + qualifier | `syntax#in-fill` (size/qualifier modifiers ride along) |
| `🏷️➤` / `💡➤` mode prefixes | `prefixes` |
| `<npl-cot>`, `<npl-mindread>`, `<npl-ref>` pumps | `pumps#chain-of-thought`, `pumps#mind-reader`, `pumps#reflection` |
| `⌜support-triage\|persona\|NPL@1.0⌝` declaration | `declarations` |

## Step 4 — Fetch the preamble (MCP)

```text
NPLLoad(
  expression: "syntax#placeholder syntax#in-fill prefixes declarations pumps#chain-of-thought pumps#mind-reader pumps#reflection"
)
```

→ instruction blocks for exactly those components (a few hundred tokens,
vs ~1,900 lines for the full spec). If this prompt joins a conversation that
already loaded the syntax family, add `skip: ["syntax#placeholder",
"syntax#in-fill"]` instead of re-fetching.

No MCP available? Hand-compact from
[npl-syntax-reference.md](npl-syntax-reference.md): lift the §1.2 placeholder
table, §1.3 in-fill table, the two prefix rows, §2.2 declaration form, and
the three pump skeletons.

## Step 5 — Assemble (final deliverable)

```text
<-- syntax preamble: NPLLoad output -->

⌜support-triage|persona|NPL@1.0⌝
# Support Triage Agent
... (body from Step 2)

<npl-prompt-section type="example">
thread
  role: user
  message: |
    ticket.subject="Can't export report", ticket.body="This is the THIRD time
    I've asked. Enterprise dashboards are broken for us!!!",
    ticket.tier=enterprise
  role: assistant
  message: |
    <npl-mindread>...frustrated repeat-contact — confidence: high...</npl-mindread>
    <npl-cot>...classification: bug (export path)...</npl-cot>
    Classification: bug (trigger: "Can't export report")
    Sentiment: 1/5 — repeated escalation language, exclamation marks
    Reply draft: "I'm sorry this export failure has hit your dashboards
    repeatedly — that's frustrating. I've routed this to the platform team
    as a bug with your enterprise context attached."
    <npl-ref>...</npl-ref>
</npl-prompt-section>
```

## Step 6 — Self-check (revision checklist)

| Check | Result |
|---|---|
| Placeholders have runtime sources | ✅ user message supplies `ticket.*` |
| In-fill sized/qualified | ✅ `:2-4sentences` + tier-branch qualifier |
| Declarations balanced + versioned | ✅ `⌜…⌝`/`⌞…⌟`, NPL@1.0 |
| Preamble matches used syntax | ✅ fetched post-draft, inventory-driven |
| vos/mood exclusivity | ✅ neither used |
| Thread example complete | ✅ |
| Registered section types | ✅ `type="example"` |

Done — the deliverable is the preamble + body + example, portable to any
system whose context can hold it.
