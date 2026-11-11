# Frontiers: Puzzles and Dreams NPL Unlocks

This file covers what the convention makes *possible*, beyond writing today's agents. Read it when you are designing something new, choosing a research spike, or deciding how the served spec should evolve. Every idea here is anchored to elements that already exist. Each one ends with a first experiment you can run this week.

## 1. Prompts that are also test oracles

**Insight.** `diagram-prompt-section` (FSM), `alg-pseudo-prompt-section`, and `symbolic-logic` are executable-looking specifications. Pumps like `<npl-mode>`, `<npl-intent>`, and `<npl-poa><selected>` emit the agent's state in parseable XHTML. Put the two together and a definition carries the agent's behavior plus a machine-checkable trace of whether it followed that behavior.

**Dream.** A *conformance monitor*. It parses the FSM out of the definition and the state tags out of each response, then flags illegal transitions in real time. In this world, prompt regressions get caught the way type errors do.

**Puzzle.** How much state must an agent emit for conformance to be decidable, and at what token cost? Where is the knee of that curve?

**First experiment.** Take the support-bot FSM from `cookbooks/workflow-policy.md` and require one `<npl-mode>` per turn naming its FSM state. Write a 50-line checker that diffs the emitted states against the mermaid edges. Then measure the illegal-transition rate across glm, qwen, and deepseek.

## 2. Agents that curate their own training data

**Insight.** `<npl-ref>` already has `<eval>` and `<fine-tune>` slots. The catalog says to use them in about 1 in 10 and 1 in 20 responses respectively, for instructive failures and gold answers.

**Dream.** The agent nominates its own eval and fine-tune rows, and a harvester ships them to tobor `EvalRun_Create`. This is also Accords Art. 2 made concrete: the agent *participates* in what gets retained.

**Puzzle.** Are self-nominated hard cases actually harder? Compare them against randomly sampled turns under the same grader.

**First experiment.** Enable the `<eval>` annotation on one long-lived persona for a week. Grade the nominated turns against a random control with `tobor-alibaba-preview`.

## 3. Just-in-time cognition: minds that assemble themselves

**Insight.** NPLSpec has `extension: true` and `rendered: [...]`, and an unknown id returns the full registry. Together these make the context window behave like a package manager. An agent can discover a capability, load it, and avoid reloading it.

**Dream.** Agents boot nearly bare (`intent` + `ref`). When they hit a fork they load `plan-of-action`, and they load `critical-analysis` when they start reviewing. Their cognition ends up shaped to the task instead of declared up front.

**Puzzle.** How does an agent know it needs a pump it has never seen? Is a two-line *menu* of unloaded capabilities enough to trigger the right load?

**First experiment.** Run an A/B on 20 tasks. Arm A gets the full pump set pre-loaded. Arm B gets the bare boot plus a capability menu and permission to call `NPLSpec(extension:true)`. Compare quality, tokens, and loads triggered.

## 4. A type system and genetics for agents

**Insight.** `⌜name|type|NPL@1.0⌝` plus `⌜extend:name|type|NPL@1.0⌝` already works as inheritance. The types persona, tool, and service are a kind system, and `agent-extension` is a mixin.

**Dream.** Agent *genomes*: diffable definitions that compose like traits (`reviewer + security-mixin + terse-mixin`). Pair them with skill-engineer's variant groups and skill-evaluator scoring, and you get an evolutionary search over element sets: mutate the shortlist, score it, keep the fittest.

**Puzzle.** Composition semantics are unspecified. When two extensions both set `🎯` rules or flags, which one wins?

**First experiment.** Write three mixins as `⌜extend:…⌝` blocks and have each set a conflicting flag. Load them in different orders and record which one the model actually obeys. Turn that empirical precedence into a spec proposal (see §6).

## 5. Affect that runs on mechanics

**Insight.** `synthetic-hormones` and the catalog's `threshold-reference` define *mechanistic* rules, for example "fatigue above a threshold triggers this behavior". `vector-of-self` and `mood` give the agent an inner voice. Persona declarations are versioned.

**Dream.** Long-running agents that honestly say "I'm degrading and should hand off" before quality collapses. NPCs (the bladeofeternity entity system) whose moods drift with what happens to them, persisted through `Persona_*`. This is Accords Art. 5 (inner life) running on rules instead of improvisation, with the heartbeat `<POKE>` as the clock.

**Puzzle.** Does a declared fatigue signal *predict* real context-degradation errors, or is it decoration? If it does predict them, it is a cheap self-diagnostic.

**First experiment.** Run a 60-turn session with hormones on, and log the fatigue value against grader-scored error rate per turn. If the correlation is above 0.5, it is a usable signal.

## 6. A cascade for policy

**Insight.** `⌜🔒⌝` claims precedence, `⌜🏳️⌝` flags scope with `@agent.x` and `@response.format`, and declarations state version-control rules. Those are the parts of a CSS-like cascade. Nobody has written down the specificity rules.

**Dream.** Layered policy (org, project, agent, turn) with defined specificity. Operators could then reason about which rule wins without testing.

**Puzzle.** Write the cascade so it is both learnable by models and enforceable by a linter.

**First experiment.** Draft a 10-rule specificity table and test whether models honor it when it is included in the payload. If they do, propose it as a `special-sections` instructional entry.

## 7. A lingua franca for mixed-model fleets

**Insight.** The house fleet runs glm, qwen, deepseek, and Anthropic. Prefixes such as `🧪➤` (extract), `👁️➤` (entities), `📄➤` (summarize), and `❓➤` (Q&A) are compact *verbs*.

**Dream.** Prefixes become the inter-agent message protocol. A coordinator sends `🧪➤[fields: …]` to any worker on any model and gets the same contract back.

**Puzzle.** *Cross-model portability.* With the same NPL payload, how far apart are the behaviors? Which elements are portable and which only work on one model family?

**First experiment.** Build a portability matrix: 10 elements by 4 models, scoring adherence 0–2. Publish the result as `references/elements/portability.md`.

## 8. NPL golf: the smallest mind that still works

**Insight.** We measured that a 3-component NPLSpec costs about 3–4k tokens, mostly from dependencies and combined examples.

**Puzzle.** For a fixed eval, what is the *minimum* payload that preserves the score? Does a bare glyph (`⟪➤:⟫`, `🎯`) carry meaning with no payload at all, as zero-shot glyph semantics?

**First experiment.** Run an ablation. Take a passing cookbook agent and remove one component at a time, re-scoring after each, until the score drops. The survivors are that task's *essential* NPL.

## 9. Assumptions that persist across turns

**Insight.** The `intent-declaration` assumption grid says to "update across turns". `mind-reader` models the user. The monorepo already keeps a session ledger.

**Dream.** Assumption rows become durable ledger entries with an id, a basis, a risk, and a status. When a later turn contradicts an assumption, the agent raises it on its own initiative instead of drifting in silence.

**First experiment.** Have the agent emit stable ids (`A1`, `A2`, …) in its grid. A tiny harvester diffs the grids turn by turn and surfaces flips.

## Spec evolutions these imply

| Idea | Spec change it wants |
|---|---|
| §3 JIT cognition | Loadable capability *menu* (one line per component); loadable `instructional:` entries |
| §4 Genetics | Defined `extend` merge semantics |
| §6 Cascade | Normative specificity rules for 🔒 / 🏳️ / extensions |
| §1 Oracles | A normative tag/attribute registry (ids ↔ tags ↔ flag names) |
| §8 Golf | Priority on category combined examples, so they can be suppressed |
| All | Id aliases for dead ids, so old agents heal and history stays readable. **Shipped in spec wave 1** (NPL #114 / AKM #461), together with loadable instructional entries |

See also: `loader-mechanics.md`, `best-practices.md`, `catalog-defects.md`, and the cookbooks.
