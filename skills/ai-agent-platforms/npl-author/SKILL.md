---
name: npl-author
description: Write agent definitions, system prompts, and boot blocks in Noizu Prompt Lingua (NPL), pulling convention payloads from the npl MCP (NPLLoad / NPLSpec). Use this skill when the user wants to define a new NPL agent, convert a plain prompt or agent into NPL, choose which NPL elements (pumps, prompt-sections, directives, prefixes, declarations) an agent should use, write or fix an agent's "NPL Convention Loading" block, build a multi-agent coordinator or persona in NPL, or audit an NPL agent for stale ids and token bloat — even if they only say "make this agent use NPL" or mention ⌜⌝ declarations, <npl-intent>, or NPLLoad. Not for general prompt eval, compression, or hardening (prompt-engineer), agent architecture decisions (agent-architect), or SemText documents (sem-text-author).
---

# NPL Author

## Overview

NPL is a convention library of ~77 prompt elements in 7 sections, served on demand by the npl MCP. This skill teaches you to pick the few elements an agent actually needs, express the agent in them, and wire a boot block that loads exactly those definitions — nothing stale, nothing extra.

- **Crash course** — the 7 sections, the ~15 elements worth knowing by heart, and the id ≠ tag trap
- **Loader mastery** — when to use `NPLLoad` (author-time study) vs `NPLSpec` (runtime payload), with expressions verified against the live registry
- **Element judgment** — per-element *use when / avoid when*, so definitions earn every token
- **Agent anatomy** — declaration framing, sections, response skeleton, and a lean alternative
- **Cookbooks** — full agent definitions grouped by task category
- **Audit** — lint existing agents for dead ids, legacy grammar, and over-loading

## Core Philosophy

1. **Load the minimum, by verified id.** Most broken NPL agents copied a load line from an older agent. Every `section#id` you ship is checked against the live registry (`references/loader-mechanics.md`) or `scripts/check-npl-ids.py`.
2. **Suppression is the production default.** Pumps make reasoning visible, and every one costs output tokens on every turn. Add a pump only when a reader (human or downstream agent) consumes what it emits; ship `runtime-flags` so routine turns can switch them off.
3. **Ids are not tags.** You load `pumps#reflection`; the agent emits `<npl-ref>`. Teach the agent the tag, load by the id, and never mix them up.
4. **Structure beats prose for behavior, prose beats structure for judgment.** Use FSMs, `alg-pseudo`, and format sections for sequencing and output shape; use plain sentences with reasons for the judgment calls.
5. **Don't let the catalog teach fabrication.** Media prefixes (TTS, speech, image captioning), `temporal-control`, and `identifier-management` describe capabilities the model doesn't have. Use them only when a real tool backs them.

## When to Use This Skill

- **New NPL agent** — "write an agent that triages PRs using NPL"
- **Convert to NPL** — turn a plain-English prompt or `.claude/agents/*.md` into an NPL definition
- **Pick elements** — "which pumps should a planner use?", "do I need prompt-sections here?"
- **Boot block** — write or repair an agent's `## NPL Convention Loading` block or NPLSpec bootstrap
- **Coordinator / multi-agent** — several `⌜name|type|NPL@1.0⌝` agents under one secure prompt
- **Persona agent** — character with voice, vector-of-self, and mood
- **Audit** — find non-canonical or dead ids (`pumps#cot`, `pumps#tangent`), invented glyphs, legacy `npl-load` CLI lines, and whole-section over-loads <!-- npl-lint:ignore -->

> For prompt evaluation, compression, model-tuning and security hardening, see **prompt-engineer** (`references/npl/npl-mcp-loading.md`, `references/security/`).
> For deciding *what* an agent should do (tools, memory, orchestration topology), see **agent-architect**.
> For SemText `.html` documents with sem-* elements, see **sem-text-author**.

## Crash Course

### The 7 sections

| Section | What lives there | Count | Reach for it when |
|---|---|---|---|
| `syntax` | placeholders `{x}`, in-fill `[...:3sentences\| tone]`, qualifiers, attention 🎯, omission, `{{if}}` logic | 11 | Always — it's the grammar everything else assumes |
| `declarations` | `⌜NPL@1.0⌝` framework + `⌜name\|type\|NPL@1.0⌝` agent framing; persona/tool/service types; extensions | 7 | Defining or extending an agent |
| `special-sections` | `agent-declaration` (raw form + 🙋 aliases), `secure-prompt` ⌜🔒⌝, `runtime-flags` ⌜🏳️⌝, `named-template`, `npl-extension` | 5 | Hardening, flags, reusable output templates |
| `pumps` | visible reasoning blocks: `<npl-intent>`, `<npl-poa>`, `<npl-cot>`, `<npl-ref>`, … | 13 | A consumer needs to see the agent's reasoning |
| `prompt-sections` | `<npl-prompt-section type="example\|note\|format\|diagram\|alg-pseudo\|logic\|…">` | 16 | Few-shot, output shape, FSM behavior, policy-as-program |
| `directives` | inline `⟪➤: do X \| detail⟫`, `⟪📖: rationale⟫`, `⟪▦: table⟫`, `⟪📊: chart⟫` | 10 | Inline imperatives and output-shape pins |
| `prefixes` | response modes `❓➤` Q&A, `🧪➤` feature extraction, `👁️➤` entities, `📄➤` summarize, … | 15 | A command interface or extraction mode |

### The 15 elements to know by heart

| Element | Load id | Emits / syntax | One-line why |
|---|---|---|---|
| In-fill + qualifier + size | `syntax#in-fill syntax#qualifier syntax#size-indicator` | `[...:2-3sentences\| formal]` | The single most useful generation pattern |
| Placeholder | `syntax#placeholder` | `{user.name}`, `{x\|hint}`, `<term>`, `⟪x⟫` | Substitution of known values |
| Attention | `syntax#attention` | `🎯 never skip validation` | Marks a non-negotiable rule |
| Agent declaration | `special-sections#agent-declaration` | `⌜name\|service\|NPL@1.0⌝ … ⌞name⌟` | Framing for every agent |
| Secure prompt | `special-sections#secure-prompt` | `⌜🔒 … ⌟` | Immutable rules that win precedence |
| Runtime flags | `special-sections#runtime-flags` / `pumps#runtime-flags` | `⌜🏳️ … ⌟` / `<npl-flags><npl-flag name= value=/>` | The cost-control valve |
| Intent | `pumps#intent-declaration` | `<npl-intent>` with assumption grid | Makes gap-filling visible; best ROI pump |
| Plan of action | `pumps#plan-of-action` | `<npl-poa>` | Fork-heavy planning and delegation |
| Reflection | `pumps#reflection` | `<npl-ref>` (full or ✅🐛🚀 emoji lines) | End-of-response self-check |
| Critique + rubric | `pumps#critical-analysis pumps#evaluation-framework` | `<npl-critique>`, `<npl-rubric>` | Reviewer and grader agents |
| Example section | `prompt-sections#example-prompt-section` | `type="example"` + "Apply to:" | Few-shot anchor |
| Format section | `prompt-sections#format-prompt-section` | `type="format"` with `[...\|hint]` slots | Pins output shape |
| Diagram section | `prompt-sections#diagram-prompt-section` | `type="diagram"` mermaid FSM | Behavior as a state machine |
| Explicit instruction | `directives#explicit-instruction` | `⟪➤: do X \| detail⟫` | Inline imperative |
| Explanatory note | `directives#explanatory-note` | `⟪📖: rule, because …⟫` | Constraint with its reason |

### Ids vs tags (pumps)

| Load id | Tag the agent emits |
|---|---|
| `intent-declaration` | `<npl-intent>` |
| `plan-of-action` | `<npl-poa>` |
| `chain-of-thought` | `<npl-cot>` |
| `mode-of-thought` | `<npl-mode>` |
| `reflection` | `<npl-ref>` (never `<npl-reflection>` — one catalog entry has that typo) | <!-- npl-lint:ignore -->
| `critical-analysis` | `<npl-critique>` |
| `evaluation-framework` | `<npl-rubric>` |
| `thought-bubble` | `<npl-thought>` |
| `vector-of-self` | `<npl-vos>` |
| `mind-reader` | `<npl-mindread>` |
| `synthetic-hormones` | `<npl-hormones>` |
| `mood` | `<npl-mood>` |
| `runtime-flags` | `<npl-flags>` / `<npl-flag>` |

**Tag-name aliases.** Servers updated to spec wave 1 accept the tag name as an alias: `pumps#cot`, `#poa`, `#ref`, `#critique`, `#rubric`, `#intent`, and so on. Older servers reject them. Always publish the canonical id. `pumps#tangent` and `pumps#panel` have no equivalent. The legacy `npl-load c "pumps.cot,…"` CLI is dead. See `references/loader-mechanics.md` § Dead ids & aliases. <!-- npl-lint:ignore -->

### The two loader tools

| | `NPLLoad(expression)` | `NPLSpec(components=[…])` |
|---|---|---|
| Grammar | `section#id:+N`, space-separated, `-` subtracts | `{spec: "section:id,id", example_priority: N}` |
| Output | Long prose + syntax + example **titles only**, no framing | `⌜NPL@1.0⌝ … ⌞NPL@1.0⌟` framed payload with example **bodies** |
| `requires` | Listed, **not** loaded | **Resolved** automatically |
| Best for | You studying an element; an agent refreshing one element mid-task | The definition payload an agent runs on |
| Incremental | `skip: ["pumps#reflection", …]` (strings) | `extension: true` + `rendered: [{spec: "pumps:reflection"}]` (**objects**, not strings) → `⌜extend:NPL@1.0⌝` |

Rules: unknown ids fail loudly and list every valid id in that section, which makes a cheap registry probe. Instructional entries (e.g. `pump-ordering`, `mode-registry`) can be loaded **by explicit id** on wave-1 servers (`NPLLoad("pumps#pump-ordering")`). Whole-section loads never include them. This skill inlines the important ones so it still works on older servers. `:+N` in NPLLoad only caps which example titles are listed. To get example bodies, use NPLSpec with `example_priority`. <!-- npl-lint:ignore -->

**Budget reality.** NPLSpec always renders the section-level combined examples (they have no priority, so `example_priority: 0` can't suppress them), along with every resolved dependency. Measured: `pumps:intent-declaration,reflection` plus `prompt-sections:format-prompt-section` produced about 300 lines, roughly 3–4k tokens. Count it once at boot, never per turn, and pass already-loaded parts in `rendered` when you extend.

### Minimal agent definition

```markdown
⌜pr-triage|service|NPL@1.0⌝
# PR Triage
🙋 triage pr-sort

## NPL Convention Loading
Before the first task, load your conventions once (don't reload them on later turns):
NPLSpec(components=[{spec: "pumps:intent-declaration,reflection", example_priority: 1},
                    {spec: "prompt-sections:format-prompt-section"}], concise: true)

⌜🔒
🎯 Never approve or merge. You label and summarize only.
⌟

## Behavior
1. Emit <npl-intent> with ≥2 assumption rows (risk, owner, scope).
2. Classify the PR: {bug|feature|chore|docs}; size: {S|M|L} by diff lines.
3. Output per the format section; close with a compact emoji <npl-ref>.

<npl-prompt-section type="format">
**{pr.number}** · {class} · {size}
Summary: [...:1-2sentences| what changes, for whom]
Risks: [...:≤3items| concrete, file-anchored]
</npl-prompt-section>

⌜🏳️
reflection = compact
intent = on
⌟
⌞pr-triage⌟
```

### Response skeleton (the catalog's `pump-ordering`; loadable by explicit id on wave-1 servers, inlined here for older ones)

`vos-open → hormones → mindread → intent → mode → poa → cot → thought → [work] → thought → vos-close → ref`. Keep the order and drop the pumps you aren't using. Most production agents use `intent → [work] → ref`.

## Agent Authoring Workflow

| Step | Do | Output |
|---|---|---|
| 1. Shape | Who reads the output? Human, downstream agent, or a parser? | Consumer list |
| 2. Pick | For each candidate element, ask "who consumes this?" No consumer ⇒ drop it | Element shortlist (usually 4–8) |
| 3. Frame | Declaration, 🙋 aliases, ⌜🔒⌝ secure block, sections | Skeleton |
| 4. Express | Sequencing → FSM/alg-pseudo; output → format section; judgment → prose with ⟪📖⟫ reasons | Body |
| 5. Wire | Boot block from the shortlist: NPLSpec for the payload; add deps NPLLoad won't resolve | Load block |
| 6. Gate | `scripts/check-npl-ids.py <file> --conventions <npl-conventions-dir>` (env `NPL_CONVENTIONS_DIR` is honored if set); one live NPLSpec of the block; size check | Verified agent |

> Full procedure with yaml steps: [references/agent-playbook.claude-code.md](references/agent-playbook.claude-code.md).

## Quick Start Guides

### Write a new NPL agent
1. Read the cookbook for its category (table below)
2. Copy [assets/agent-definition-template.md](assets/agent-definition-template.md)
3. Fill the [element-selection worksheet](assets/element-selection-worksheet.md), and drop every element that has no consumer
4. Write the boot block from [assets/load-block-template.md](assets/load-block-template.md)
5. Run `python3 scripts/check-npl-ids.py your-agent.md --conventions <npl-conventions-dir>` (env `NPL_CONVENTIONS_DIR` is honored if set; without it the baked-in registry is used, which goes stale when the spec changes)

### Convert a plain prompt to NPL
1. Mark the non-negotiables 🎯 and move them into ⌜🔒⌝
2. Turn step lists into `alg-pseudo` and conversation flows into a `diagram` FSM
3. Turn "respond like this" into a `format` section with in-fill slots
4. Add `intent` + `reflection` only if someone reads them. See [worked-example-convert-plain-prompt.md](references/worked-example-convert-plain-prompt.md)

### Audit an existing NPL agent
1. `python3 scripts/check-npl-ids.py path/to/agent.md --conventions <npl-conventions-dir>` finds dead ids, legacy grammar, and whole-section loads
2. Check emitted tags against the id/tag table above
3. Cut pumps with no consumer and add a `runtime-flags` minimal preset
4. Check [references/catalog-defects.md](references/catalog-defects.md) before copying any catalog example verbatim

### Study one element fast
`NPLLoad("pumps#plan-of-action")` gives the prose and syntax. For the bodies, use `NPLSpec(components=[{spec:"pumps:plan-of-action", example_priority:2}])`. Then read this skill's per-section notes in `references/elements/`.

## Cookbooks by Task Category

| Category | Core elements | Cookbook |
|---|---|---|
| Planner / coordinator / delegator | intent, poa, alg-pseudo, multi-declaration, runtime-flags | [cookbooks/planner-coordinator.md](references/cookbooks/planner-coordinator.md) |
| Reviewer / grader / QA | critique, rubric, reflection+validation, alg, format | [cookbooks/review-grading.md](references/cookbooks/review-grading.md) |
| Extractor / structured output | format, example, 🧪➤/👁️➤, ⟪▦⟫, named-template | [cookbooks/extraction-structured-output.md](references/cookbooks/extraction-structured-output.md) |
| Persona / character | persona declaration, vos, thought-bubble, mood, example | [cookbooks/persona-character.md](references/cookbooks/persona-character.md) |
| Conversation workflow / policy bot | diagram FSM, alg-pseudo, symbolic-logic, note 🎯 | [cookbooks/workflow-policy.md](references/cookbooks/workflow-policy.md) |
| Security-hardened assistant | secure-prompt first, attention, explicit-instruction | [cookbooks/security-hardened.md](references/cookbooks/security-hardened.md) |
| Research / report generator | 📄➤ summarize, 📊➤ topics, ⟪▦⟫, ⟪📊⟫, section-reference | [cookbooks/research-reporting.md](references/cookbooks/research-reporting.md) |
| Lean tasker (counter-example) | almost nothing: format + flags minimal | [cookbooks/lean-tasker.md](references/cookbooks/lean-tasker.md) |
| Living agent (persistent, self-initiating persona) | persona boot via MCP, vos, thought, hormones→hand-off, ref→journal | [cookbooks/living-agent.md](references/cookbooks/living-agent.md) |

**The life test.** Any state an agent emits (mood, hormones, vos, reflection) has to change a later decision. Otherwise it's theatre, and it breaks the Honesty axiom. NPL provides the legible half of an agent that seems alive; the MCP's persistence provides the other half. See [cookbooks/living-agent.md](references/cookbooks/living-agent.md).

## When NPL Is the Wrong Tool

- **Short single-purpose taskers.** A plain command spec with an output format and DO/DON'T table beats NPL decoration. `npl-winnower` is the house example.
- **Models that never saw NPL and get no payload.** Without a loaded spec, glyphs like `⟪➤:⟫` are noise. Always load, or don't use them.
- **Parser-consumed output.** Pumps pollute JSON. Put structure in a format section and turn pumps off with flags.
- **When the reader is a human skimming.** Heavy XHTML pump blocks hurt readability. Prefer compact emoji reflection.

## Reference Guide

| Task | Read |
|---|---|
| Any NPL agent work | `INTRODUCTION.md`, this file |
| Exact loader behavior, id registry, dead ids, boot-block patterns | `references/loader-mechanics.md` |
| Declaration framing, types, aliases, sections, lean vs decorated style | `references/agent-anatomy.md` |
| Per-element use/avoid/pairs/load | `references/elements/{syntax,declarations-special,pumps,prompt-sections,directives,prefixes}.md` |
| Token budgets, anti-patterns, choosing a brace dialect | `references/best-practices.md` |
| Catalog bugs to route around | `references/catalog-defects.md` |
| Task-category definitions | `references/cookbooks/*.md` |
| Research spikes, spec evolution ideas | `references/frontiers.md` |
| End-to-end walkthroughs | `references/worked-example-*.md` |

## Related Skills

- **prompt-engineer**: prompt lifecycle (generate, audit, compress, evaluate, harden). It carries its own NPL syntax reference and MCP-loading guide for single prompts.
- **agent-architect**: agent and multi-agent design decisions that come before NPL expression.
- **skill-engineer**: building skills, including NPL-aware skills and npl-mcp prompt stubs.
- **sem-text-author**: SemText documents, the other Noizu structured-text format.
- **skill-evaluator**: eval an NPL agent across scenarios once it's written.

## Bundled Resources

### References
- [INTRODUCTION.md](references/INTRODUCTION.md): consumer contract, read first
- [agent-playbook.claude-code.md](references/agent-playbook.claude-code.md): role + workflows (author, convert, audit, coordinator)
- [loader-mechanics.md](references/loader-mechanics.md): NPLLoad/NPLSpec behavior, live id registry, dead ids, boot-block patterns
- [agent-anatomy.md](references/agent-anatomy.md): declaration framing, types, 🙋 aliases, extensions, sections, response skeleton, lean style
- [best-practices.md](references/best-practices.md): budgets, suppression, dialect choice, anti-patterns from the agent corpus
- [catalog-defects.md](references/catalog-defects.md): known catalog bugs and their workarounds
- `elements/`: [syntax](references/elements/syntax.md) · [declarations-special](references/elements/declarations-special.md) · [pumps](references/elements/pumps.md) · [prompt-sections](references/elements/prompt-sections.md) · [directives](references/elements/directives.md) · [prefixes](references/elements/prefixes.md)
- `cookbooks/`: the 9 category files in the table above
- [frontiers.md](references/frontiers.md): puzzles and dreams NPL unlocks (oracles, self-curated evals, JIT cognition, agent genetics, mechanistic affect, policy cascade, fleet lingua franca, NPL golf), each with a first experiment
- [worked-example-code-review-agent.md](references/worked-example-code-review-agent.md): new agent, start to verified boot block
- [worked-example-convert-plain-prompt.md](references/worked-example-convert-plain-prompt.md): plain prompt → NPL, with what was deliberately left out

### Assets
- [agent-definition-template.md](assets/agent-definition-template.md): fillable definition skeleton
- [load-block-template.md](assets/load-block-template.md): boot-block variants (NPLSpec payload, NPLLoad refresh, extension)
- [element-selection-worksheet.md](assets/element-selection-worksheet.md): consumer-driven element picker
- [project-tracker.md](assets/project-tracker.md): authoring/audit tracker

### Scripts
- [check-npl-ids.py](scripts/check-npl-ids.py): lints `NPLLoad`/`NPLSpec` expressions against the catalog and flags dead ids or aliases, legacy grammar, and whole-section loads. `--glyphs` also checks directive and prefix glyphs and `<npl-*>` tags. Prefer `--conventions <dir>` over the baked-in registry, which goes stale when the spec changes.
