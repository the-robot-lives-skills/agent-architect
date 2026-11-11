# NPL Best Practices — budgets, suppression, dialect, fabrication, anti-patterns

What this is: the rules that keep an NPL agent cheap, honest, and loadable — token budgets for loads, the suppression default, id/tag discipline, dialect consistency, the structure-vs-prose split, fabrication bans, and the anti-pattern list harvested from the house agent corpus with a fix for each. Read it before shipping any definition or boot block; re-read when an audit finds something odd.

## Token budgets

- **Component loads, not section loads.** Every component in the catalog is priority 0 ⇒ a bare `NPLLoad("pumps")` or `NPLSpec(spec "pumps:*")` <!-- npl-lint:ignore --> drags all 13 pumps (~10–15k tokens). The typical production set is 3–6 components. Whole-section loads are the #1 cause of stale, bloated boot blocks in the corpus.
- **Budget the boot payload honestly.** `NPLSpec(components=[{spec:"pumps:intent-declaration,reflection",example_priority:1},{spec:"prompt-sections:format-prompt-section"}], concise:true)` measures **~3–6k tokens** live (see Budget in [loader-mechanics.md](loader-mechanics.md)) — combined category examples are unsuppressible and pull in `<npl-poa>`/`<npl-critique>` bodies you didn't ask for, and resolved syntax deps ride along. Sanity gate: a boot payload over ~8k tokens means you're loading too much; under ~2k with pumps requested probably means `concise` ate your demos — check rendering.
- **Load once at boot; later turns assume loaded.** The dead `--skip {@npl.loaded}` handle becomes prose: *"call NPLSpec once before your first task and never again."* For a genuine second load, `NPLSpec(…, extension: true, rendered: [{spec: …}, …])` with **already-rendered specs listed in `rendered` as objects** (`{spec:"pumps:intent-declaration"}`, not bare strings — bare strings error out); `NPLLoad`'s `skip:` takes strings. Dedup never suppresses the category-combined examples — budget them once, on the first load.
- **`:+N` / `example_priority` tiers.** NPLLoad: no `:+N` = all example *titles*; `:+N` caps titles at priority ≤ N; bodies never. NPLSpec: `example_priority: 1` is the usual sweet spot — 2 only when the p2 demo *is* the pattern you're teaching (FSM, scoped flags, `formal-proof` requires 2 because its only example sits there).
- **Output pumps cost on every turn.** A visible `<npl-intent>` grid is 150–400 tokens per response; a full `<npl-vos>` bracket more. Judge a pump by *emission cost × turns*, not just load cost.

## Suppression is the production default

Pumps earn their keep only when a **consumer** reads what they emit — a human reviewing reasoning, a downstream agent parsing `<npl-critique>`, an eval harness. No consumer ⇒ don't load it, don't emit it. Every decorated agent ships `special-sections#runtime-flags` with presets so routine turns switch reasoning off without prompt surgery: `preset:minimal` ("just the work"), `preset:production`, plus per-pump `flag = off|compact|on|verbose` lines in `⌜🏳️ … ⌟`. Precedence: mid-conversation update > session invocation > persona defaults > system. For parser-consumed output, pumps pollute — turn them off and keep structure in `prompt-sections#format-prompt-section`.

## Ids are not tags

You load `pumps#reflection`; the agent emits `<npl-ref>`. All 13 pump ids differ from their tags (full map in SKILL.md § Ids vs tags). Three traps: (1) the catalog's own instructional text writes `<npl-reflection>` <!-- npl-lint:ignore --> — wrong, canonical is `<npl-ref>`; (2) MCP tool docs cite `pumps:npl-intent` — a tag used as an id (aliases heal it on ≥ wave-1 servers; errors on older; still write the canonical id); (3) prompt-sections ids end in `-prompt-section` (load `format-prompt-section`, render `<npl-prompt-section type="format">`) and `symbolic-logic` renders `type="logic"`. In every definition, teach the **tag** in the Behavior text and reference the **id** only in the Loading block.

## One brace dialect per agent

Three dialects ship: `prompt-sections#template-prompt-section` single-brace (`{if …}`, `@last`), `prompt-sections#handlebars-instructions` double-brace (`{{foreach … as …}}`), and `syntax#conditional-logic` (double-brace, core syntax). `prompt-sections#format-prompt-section` p2 examples embed `{{foreach}}`. Rule: **pick double-brace** (two catalog places vs one; matches the core-syntax element), use exactly one dialect in a definition, never load `template-prompt-section` and `handlebars-instructions` together, and pin the choice in a `prompt-sections#note-prompt-section` so the model can't drift mid-output.

## Structure beats prose for behavior; prose beats structure for judgment

Sequencing and policy → `prompt-sections#alg-prompt-section`/`prompt-sections#alg-pseudo-prompt-section` (pipelines, refusal branches, early returns); conversation flow → `prompt-sections#diagram-prompt-section` FSM (`[STATE] --event--> [STATE]`); output shape → `prompt-sections#format-prompt-section` with `syntax#in-fill` slots and `syntax#size-indicator` bounds; hard inline orders → `directives#explicit-instruction`. Judgment, tone, and trade-off reasoning → plain sentences with reasons, optionally annotated `directives#explanatory-note`. Don't pseudo-code a taste call; don't prose-spec a report layout. Keep rule sets for `prompt-sections#symbolic-logic` small (a handful of rules), and escalate to `prompt-sections#higher-order-logic` only when first-order genuinely can't state the constraint.

## Don't let the catalog teach fabrication

The model cannot synthesize audio, transcribe non-existent files, caption unattached images, fire timers, click UI, or mint real UUIDs — but the catalog's example threads for `prefixes#text-to-speech`, `prefixes#speech-recognition`, `prefixes#image-captioning`, `directives#temporal-control`, `directives#interactive-element`, `directives#identifier-management` all show it doing exactly that. Use those elements **only** as spec-emitters ("produce the JSON config the real TTS tool consumes") with the backing tool named in the definition, or don't load them. Same class: a `declarations#tool-agent-declaration`/`#service-agent-declaration` simulation must never stand in for a callable MCP tool — simulate only what genuinely isn't invokable, and say "simulated" in the body.

## Anti-patterns from the corpus (each: what it looks like → fix)

1. **Copy-pasted load expressions.** The `## NPL Convention Loading` block propagates stale ids (`pumps#critique`, alias forms, legacy section names) from agent to agent faster than anyone validates. → Generate loads from the live registry / `scripts/check-npl-ids.py`, never from another agent's file.
2. **Whole-section loads.** `NPLLoad(expression="syntax directives prefixes pumps")` <!-- npl-lint:ignore --> where 5 components suffice. → Narrow-set idiom; one consumer per element (worksheet).
3. **Mixed grammars.** Legacy `pumps.cot` dot/comma inside a modern MCP file <!-- npl-lint:ignore -->. → One grammar: `#` in NPLLoad expressions, `:` in NPLSpec specs; delete the pre-MCP CLI lines wholesale.
4. **Unmeasurable metric theater.** ">90% intent alignment" tables, weighted quality-gate grids with no gate behind them. → Delete; state the actual check or nothing.
5. **Fictional interfaces.** `@npl-author revise --enhance-pumps` flags that no tool parses; `.npl/meta/` publish paths with no backing writer. → Only document verbs the definition genuinely implements.
6. **Rotting sibling registries.** 22-row tables of agents where half don't exist. → Point at the agents directory or say nothing; never enumerate peers in a definition.
7. **Marker ambiguity.** A definition that instructs everyone else to use `⌜…⌝` while wearing none itself (or vice versa). → Apply the decision rule in [agent-anatomy.md](agent-anatomy.md) § Should the definition be wrapped; be consistent inside one repo.
8. **Pump-name-as-tag drift** (see § Ids are not tags) and **`<npl-{type}>` literal leakage** from the broken syntax examples. → Copy framing strings from this skill's templates, not from catalog example bodies.

See also: [loader-mechanics.md](loader-mechanics.md) · [catalog-defects.md](catalog-defects.md) · [agent-anatomy.md](agent-anatomy.md) · verify-gate mechanics in [agent-playbook.claude-code.md](agent-playbook.claude-code.md) · compression/eval lifecycle: `../../prompt-engineer/references/npl/npl-syntax-reference.md`.
