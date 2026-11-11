# Element Selection Worksheet (consumer-driven)

Fill one per agent, BEFORE writing the definition. The gate for every row is a single question — **"who consumes this?"** — answer must name a reader (a human role, a downstream agent, a parser, the model itself when the element changes emitted markup). No consumer ⇒ drop, regardless of how good it sounds. Pair with `../references/elements/*.md` for use-when/avoid-when, and check every surviving id against the registry in `../references/loader-mechanics.md` before it moves to the boot block.

## Step 0 — Consumers

| Consumer | What they read | Tolerance for visible reasoning |
|---|---|---|
| {e.g. PR author (human)} | {final report block} | {low — skim} |
| {e.g. coordinator agent} | {<npl-intent> assumption grid} | {high — routes on it} |
| {parser} | {JSON-ish format block} | {zero — pumps off} |

## Step 1 — Candidate elements

Keep/drop with one-line reason. Expected survivors: **4–8 elements** (1–2 pumps, 1–2 prompt-sections, 0–2 directives/prefixes, syntax deps implied).

| Element | Load id | Emits / renders | Consumer (from step 0) | Keep? · why |
|---|---|---|---|---|
| Intent grid | `pumps#intent-declaration` | `<npl-intent>` | | |
| Plan of action | `pumps#plan-of-action` | `<npl-poa>` mermaid | | |
| Chain of thought | `pumps#chain-of-thought` | `<npl-cot>` | | |
| Reflection | `pumps#reflection` | `<npl-ref>` (full or ✅🐛🚀) | | |
| Critique | `pumps#critical-analysis` | `<npl-critique>` | | |
| Rubric | `pumps#evaluation-framework` | `<npl-rubric>` | | |
| Runtime flags | `special-sections#runtime-flags` | `⌜🏳️ ⌟` / `<npl-flags>` | | keep if any pump loaded (escape hatch) |
| Vector of self | `pumps#vector-of-self` | `<npl-vos>` bookends | | persona-only; subsumes mood |
| Mood | `pumps#mood` | `<npl-mood>` | | only when vos NOT loaded |
| Mind reader | `pumps#mind-reader` | `<npl-mindread>` | | UX-facing only |
| Thought bubble | `pumps#thought-bubble` | `<npl-thought>` | | personality only, ≥1/turn budget |
| Hormones | `pumps#synthetic-hormones` | `<npl-hormones>` | | long autonomous sessions only |
| Format section | `prompt-sections#format-prompt-section` | `type="format"` | | default YES if output shape matters |
| Example section | `prompt-sections#example-prompt-section` | `type="example"` + "Apply to:" | | tone/shape demos |
| Note section | `prompt-sections#note-prompt-section` | `type="note"` + 🎯 | | meta-context, masking rules |
| Diagram FSM | `prompt-sections#diagram-prompt-section` | `type="diagram"` | | multi-state conversation |
| Alg / alg-pseudo | `prompt-sections#alg-pseudo-prompt-section` | `type="alg-pseudo"` | | policy pipelines (pick ONE algorithm dialect) |
| Named template | `special-sections#named-template` | `⌜🧱 name⌝` | | only if template reuse across turns/agents |
| Explicit instruction | `directives#explicit-instruction` | `⟪➤: x \| why⟫` | | high-priority inline imperatives |
| Explanatory note | `directives#explanatory-note` | `⟪📖: rule, because …⟫` | | constraints needing rationale |
| Table directive | `directives#table-formatting` | `⟪▦: …⟫` | | stable tabular output |
| Response prefixes | `prefixes#…` (e.g. `feature-extraction` `🧪➤`, `summarization` `📄➤`) | `{emoji}➤ line-start` | | command interface / extraction modes ONLY |
| Secure prompt | `special-sections#secure-prompt` | `⌜🔒 ⌟` | | default YES if secrets/PII/untrusted input touched |

## Step 2 — Syntax dependencies (silent, must be explicit in NPLLoad)

Every survivor from Step 1 that uses `[___|…]`, `{x}`, `[...:n|…]`, or 🎯 pulls: `syntax#placeholder` · `syntax#in-fill` · `syntax#qualifier` · `syntax#size-indicator` · `syntax#omission` · `syntax#attention` — NPLSpec resolves these for you; NPLLoad does NOT.

## Step 3 — Final shortlist

```text
BOOT: pumps:{…} · prompt-sections:{…} · directives:{…} · prefixes:{…} · special-sections:{…}
DEP-CHECK: [ ] NPLLoad terms include syntax deps  [ ] every id in registry  [ ] tags taught in Behavior
DIALECT: [ ] one brace dialect ({{if}} default)  [ ] one algorithm encoding
FLAGGED FOR DROP (and why): …
```

Gate: hand the shortlist to `../references/agent-playbook.claude-code.md` Workflow 1 step verify-gate (lint + live NPLSpec + 3–6k size band).

See also: `agent-definition-template.md` · `load-block-template.md` · `../references/best-practices.md`.
