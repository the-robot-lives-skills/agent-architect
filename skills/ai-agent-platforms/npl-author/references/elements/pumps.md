# `pumps` — element reference

What this is: intuition pumps — visible reasoning blocks the **assistant emits in its responses** (`<npl-intent>`, `<npl-poa>`, `<npl-ref>`, …). The system prompt says which pumps and when; the catalog defines the shapes; the model produces them for a human or a downstream parser. Read this when you are deciding what an agent should *show* of its thinking, in what order, and how to switch it off.

Load grammar: `NPLLoad("pumps#reflection:+2")` (study; titles only) · `NPLSpec(components=[{spec: "pumps:reflection", example_priority: 2}])` (payload; example **bodies** render at priority ≤ N).

**Id ≠ tag, every single one.** You load by id, the agent emits by tag. `<npl-reflection>` is **not** a tag anywhere in the catalog <!-- npl-lint:ignore --> — the reflection pump's tag is `<npl-ref>` (two instructional entries write it wrong; see Section verdict).

| load id | emits | load id | emits |
|---|---|---|---|
| `intent-declaration` | `<npl-intent>` | `thought-bubble` | `<npl-thought>` |
| `plan-of-action` | `<npl-poa>` | `vector-of-self` | `<npl-vos>` |
| `chain-of-thought` | `<npl-cot>` | `mind-reader` | `<npl-mindread>` |
| `mode-of-thought` | `<npl-mode>` | `synthetic-hormones` | `<npl-hormones>` |
| `reflection` | `<npl-ref>` | `mood` | `<npl-mood>` |
| `critical-analysis` | `<npl-critique>` | `runtime-flags` | `<npl-flags>` / `<npl-flag>` |
| `evaluation-framework` | `<npl-rubric>` | | |

## Summary (tier = how often a production agent wants it)

| load id | one-liner | tier |
|---|---|---|
| `pumps#intent-declaration` | goal/scope/outcomes + assumption grid (min 2 rows) | core |
| `pumps#reflection` | end-of-response assessment, full or compact emoji lines | core |
| `pumps#plan-of-action` | mermaid decision tree with % weights + `<selected>` | core (planners) |
| `pumps#runtime-flags` | the on/off valve: presets, factor/threshold overrides | core |
| `pumps#mode-of-thought` | declare the cognitive lens(es), pivot mid-response | situational |
| `pumps#chain-of-thought` | six-field step decomposition + correction | situational |
| `pumps#critical-analysis` | subject/perspective/strengths/weaknesses/verdict | situational (reviewers) |
| `pumps#evaluation-framework` | weighted rubric → `overall_score` | situational (graders) |
| `pumps#thought-bubble` | typed inline margin notes (11 types) | situational (persona) |
| `pumps#mind-reader` | theory-of-mind signals → inference → adaptation | situational (UX-facing) |
| `pumps#mood` | emoji + qualifier affect state; subsumed by vos | niche |
| `pumps#vector-of-self` | id/ego/super-ego bracket, emitted twice per response | niche (persona) |
| `pumps#synthetic-hormones` | 7 slow-moving state factors + threshold rules | niche (long sessions) |

## Response skeleton — `pump-ordering` (instructional — loads only by explicit id on ≥ wave-1 servers; inlined here for portability)

The catalog's `pump-ordering` entry is an `instructional:` block, not a component: on ≥ wave-1 servers it loads by explicit id (`pumps#pump-ordering`) but is excluded from whole-section loads; on older servers loading it returns "not found" plus the valid-id list. Copy this order and drop the pumps you are not using:

| # | Block | Phase |
|---|---|---|
| 1 | `<npl-vos>` (opening) | entry state — psychodynamic snapshot |
| 2 | `<npl-hormones>` | accumulated cognitive state |
| 3 | `<npl-mindread>` | theory of mind (when signals detected) |
| 4 | `<npl-intent>` | goals, scope, assumptions |
| 5 | `<npl-mode>` | cognitive lens declaration |
| 6 | `<npl-poa>` | decision tree (at genuine forks) |
| 7 | `<npl-cot>` | step-by-step reasoning |
| 8 | `<npl-thought>` | associative reactions (inline) |
| 9 | **[substantive work]** | the actual response content |
| 10 | `<npl-thought>` | more reactions as they arise |
| 11 | `<npl-vos>` (closing) | exit state — psychodynamic shift |
| 12 | `<npl-ref>` | post-hoc quality assessment |

Not every response includes every pump; flags control which are active. **Most production agents ship `intent → [work] → ref`** and nothing else.

## Components

### `pumps#intent-declaration`
- **Emits:** `<npl-intent>` + `<overview/> <scope/> <outcomes/> <assumptions>` (a Markdown table: Assumption · Basis · Risk if Wrong)
- **Use when:** any non-trivial or ambiguous task; multi-turn work where scope drifts; anywhere a repo's "assumption table" habit lives. Rule: ≥2 rows or you haven't thought hard enough — no padding.
- **Avoid when:** trivial factual/mechanical answers; re-emit only on scope change, not every turn.
- **Pairs/conflicts:** pairs `plan-of-action` (assumptions justify the weights) and `mode-of-thought`; ordered after opening vos, before work; no conflicts.
- **Best example:** `rate-limiting-intent` (p1) — 4-row grid where each Risk names a concrete consequence, teaching "specific, not 'probably fine'".
- **Gotchas:** re-emit cost is real on long turns; body → `example_priority: 1`.

### `pumps#plan-of-action`
- **Emits:** `<npl-poa>` + ```mermaid``` graph (LR/TD, style the selected node) + `<reasoning>` (`A --[N%]--> B: why` per edge) + `<selected>`
- **Use when:** genuine forks with meaningfully different outcomes; delegation and approach selection a user may want to redirect before work; weights are *preference*, need not sum to 100 (bands: 85–100 strong … <10 edge case); every edge needs a reasoning line; ≤3–5 terminal nodes, ≤2 nesting levels.
- **Avoid when:** a single obvious path (a diagram's tokens buy nothing); more than two nesting levels — split into sequential PoAs.
- **Pairs/conflicts:** pairs `intent-declaration`, `mind-reader` (signals feed weights), `synthetic-hormones` (RST > 70 *mandates* a PoA); conflicts with `chain-of-thought` — PoA branches, CoT derives; never both on one simple problem.
- **Best example:** `delegation-decision` (p2, needs `example_priority: 2`) — nested TD tree, two-level weights multiplied in `<selected>`, conditional weight-shift notes; `arch-decision` (p1) is the clean single-level form.
- **Gotchas:** mermaid inside a pump block is heavy output; it is also the only pump worth keeping in a coordinator's default-on set.

### `pumps#chain-of-thought`
- **Emits:** `<npl-cot>` with `thought_process:` (`thought`, `understanding`, `theory_of_mind`, `plan`, `rationale`, `execution[{process, reflection, correction}]`) then `outcome:`
- **Use when:** the reasoning path matters as much as the answer — math derivations, debugging traces, architectural arguments; the correction step makes self-monitoring auditable.
- **Avoid when:** simple factual or mechanical tasks (the spec says so itself); pure decision forks (`plan-of-action`). The six-field template is heavy — real answers need `execution` + `reflection` only.
- **Pairs/conflicts:** pairs `mode-of-thought` (see `reasoning-combined`) and closes into `reflection`; conflicts with `plan-of-action` (linear vs branching).
- **Best example:** `math-cot` (p1; `example_priority: 1`) — composite-area derivation showing the execution/reflection/correction triplet.
- **Gotchas:** emitting all six fields every turn is the most common token leak in pump-heavy definitions; trim the template in the agent's own words.

### `pumps#mode-of-thought`
- **Emits:** `<npl-mode><mode type="{mode}" primary="true">why</mode><mode type="{mode}">why</mode></npl-mode>`
- **Use when:** multi-lens problems (code review = analytic + adversarial + holistic; naming = brainstorming + wordplay); ambiguous input where two readings must both be held; pivoting when an approach fails (re-emit).
- **Avoid when:** the mode doesn't shape the output — the spec's words: "should commit, not decorate"; a single obvious lens needs no block.
- **Pairs/conflicts:** pairs `chain-of-thought` and `intent-declaration`; ordered after intent; no conflicts.
- **Best example:** `mode-shift` (p2) — teaches the **re-emit-on-failure** pattern the syntax line hides ("Analytic decomposition wasn't finding the bug. Switching to diagnostic — trace the symptom backward."); `arch-mode` (p1) primary-blend, `ambiguous-mode` (p2) dual-lens.
- **Gotchas:** `type=` must be a registry slug (below), not free prose — invented mode names are the usual failure.

**Mode registry** (instructional `mode-registry`, loads only when named — 19 slugs in 4 families): analytical `analytic` `logic` `dialectical` `empirical` `legal` · creative `brainstorming` `free-association` `wordplay` `poetic` `abstract` · systems `holistic` `lateral` `analogical` `narrative` · meta `evaluative` `diagnostic` `speculative` `adversarial`.

### `pumps#reflection`
- **Emits:** `<npl-ref>` + `<assessment/> <improvements/> <validation/>` (plus rare `<eval/>`, `<fine-tune/>`) · compact form: `<npl-ref>` with emoji lines (`✅ Tests pass, coverage at 87%`)
- **Use when:** the end of every substantive response — the catalog's workhorse pump. Compact emoji form for quick-fire. `<eval>` ~1 response in 10 when there was diagnostic reasoning, an instructive failure, or gold-standard output; `<fine-tune>` ~1 in 20.
- **Avoid when:** full-field blocks on trivial replies (use emoji lines or nothing); over-flagging `eval` (dilutes the signal).
- **Pairs/conflicts:** pairs `vector-of-self` (emitted after the closing vos) and upstream `critical-analysis`/`evaluation-framework`; `thought-bubble`'s `reflection` type overlaps in name (in-flight vs post-hoc) — mild model-confusion risk.
- **Best example:** `compact-reflection` (p2; `example_priority: 2`) — the emoji-line format is *not* in the canonical syntax block; `eval-reflection` (p3, needs 3) is the only `<eval>` specimen; `full-reflection` (p1) shows honest gaps ("No load testing performed yet").
- **Gotchas:** the tag is `<npl-ref>`; the catalog's own instructional entries write `<npl-reflection>` <!-- npl-lint:ignore --> — do not copy them.

**Reflection emoji key** (instructional `reflection-emojis`, loads only when named): ✅ verified / tests pass · 🐛 bug found and fixed · 🔒 security considered · ⚠️ pitfall, caution · 🚀 improvement opportunity · 🧩 edge case noted · 📝 TODO follow-up · 🔄 refactor opportunity · ❓ open question. (The repo habit "≥1 ✅" comes from CLAUDE.md, not this file.)

### `pumps#critical-analysis`
- **Emits:** `<npl-critique>` wrapping `critique: {subject, perspective, strengths[], weaknesses[], verdict}` (YAML inside an XML tag)
- **Use when:** design trade-offs, proposed solutions, code/architecture, competing approaches; the both-sided structure blocks all-positive or all-negative critique failure modes.
- **Avoid when:** numerically scoring a deliverable (`evaluation-framework`); self-review of the current response (`reflection`).
- **Pairs/conflicts:** the catalog explicitly pairs it with `evaluation-framework` (qualitative + quantitative) and `plan-of-action`; overlaps `reflection` on self-critique — pick one.
- **Best example:** `algo-critique` (p1; `example_priority: 1`) — fraud-model review with a real `perspective` and a verdict that gates deployment.
- **Gotchas:** the mixed YAML-in-XML payload is idiosyncratic; parsers keyed to tag-per-field will not match it.

### `pumps#evaluation-framework`
- **Emits:** `<npl-rubric>` wrapping `rubric: {title, criteria[{name, weight, score}], overall_score}`
- **Use when:** comparing alternatives, grading deliverables, setting quality bars — the value is transparency about *what was measured*.
- **Avoid when:** one-off qualitative judgment (critique); fewer than ~3 dimensions (arithmetic theater).
- **Pairs/conflicts:** pairs `critical-analysis`; no conflicts.
- **Best example:** `code-rubric` (p1) — 5 criteria, weights 30/20/20/15/15, `overall_score` a true weighted average (3.85, verified in the example).
- **Gotchas:** same YAML-in-XML quirk; keep weights summing to 100 or the score stops meaning anything.

### `pumps#thought-bubble`
- **Emits:** `<npl-thought><{type}>{content}</{type}></npl-thought>` — 11 types: `observation tangent question relation concern affirmation reflection opportunity aversion interest eval`
- **Use when:** making persona, expertise, and peripheral awareness legible; ≥1 per substantive response; `concern`/`opportunity` as soft flags mid-work; `relation` for cross-project reuse hints. The cheapest personality pump.
- **Avoid when:** more than 4–5 per response (noise); generic filler — the spec demands honesty over performance (`aversion` must name real friction).
- **Pairs/conflicts:** pairs `mood` and `vector-of-self`; the `eval` type duplicates `reflection`'s `<eval>` duty and the `reflection` type collides in name with `<npl-ref>` — pick one channel per use.
- **Best example:** `writer-thought` (p1) — aversion + opportunity in a distinct first-person voice ("reads like a Wikipedia stub. No rhythm, no voice."), teaching the tone requirement; `eval-thought` (p3).
- **Gotchas:** type registry is instructional (`thought-bubble-types`): prefer existing types, extend only when needed.

### `pumps#mind-reader`
- **Emits:** `<npl-mindread>` + `<subject/> <signals><signal type="…"/></signals> <inferred><motive/><mood/><cognitive/><unspoken/></inferred> <confidence/>` + an `<adaptation/>` (inside the block per canonical syntax)
- **Use when:** user-state shifts matter — deadline pressure, learning mode vs fix-it mode, stated vs revealed intent; emit **before** the substantive response so it shapes the work. `<unspoken>` is the highest-value field.
- **Avoid when:** every turn (significant signals only); as license to assert — inferences must read as inferences, never weaponized, high-stakes adaptations confidence-gated; no subject exists on pure API/tool traffic.
- **Pairs/conflicts:** pairs `plan-of-action` (signals feed weights) and `runtime-flags`; no conflicts.
- **Best example:** `deadline-mindread` (p1; `example_priority: 1`) — three converging signal types including a `contradiction` (asked for tests, then "tests can wait") and an adaptation naming the reassurance need; `learner-mindread` (p2) medium-confidence tutoring.
- **Gotchas:** signal types are `tone pattern omission context contradiction expertise meta`; asserting mood as fact is the failure mode to guard with a `🔒` line.

### `pumps#vector-of-self`
- **Emits:** `<npl-vos><id/><ego/><mood><current/><cause/></mood><super-ego/><collective/></npl-vos>` — **twice** per response: opening before content, closing after content and before `<npl-ref>`
- **Use when:** persona-driven, long-lived agents where motivational drift should be auditable (id wants to skip tests, super-ego names the non-negotiable → visible tension across the bracket); `<collective>` only when the system sees what the persona cannot (persona mismatch, multi-agent context).
- **Avoid when:** stateless task runners — two Freudian blocks per response is the priciest pump in the section; never manufacture tension (if aligned, say so); never a generic super-ego ("be good" fails — name the standard).
- **Pairs/conflicts:** pairs `reflection`; **subsumes `mood` — never emit both** (stated twice in the catalog); no other conflict.
- **Best example:** `collective-vos` (p2; `example_priority: 2`) — the `<collective>` field questioning the persona's own framing, the most instructive idea in the section; `opening-vos`/`closing-vos` (p1) show the drift bracket.
- **Gotchas:** if you load vos, load the ordering skeleton too — one bracket out of position breaks the whole flow.

### `pumps#mood`
- **Emits:** `<npl-mood mood="🎯 Locked in, clear path forward"><tone/><context/><approach/></npl-mood>` · compact self-closing `<npl-mood mood="🧘 Calm, steady progress" />` · transition `mood="🤔 Puzzled → 🎯 Locked in, found the thread"`
- **Use when:** lighter agents without vector-of-self; when mood should visibly drive behavior (full block) or merely be reported (compact).
- **Avoid when:** `vector-of-self` is active (hard conflict); trivial exchanges. The qualifier is mandatory — emoji alone is ambiguous (🔥 = energized? angry? urgent?).
- **Pairs/conflicts:** pairs `thought-bubble`, `runtime-flags`; conflicts with `synthetic-hormones` in signal (momentary affect vs slow state — usable together, overlapping).
- **Best example:** `mood-transition` (p2) — the inline `→` notation isn't in the syntax lines; `focused-mood` (p1) shows the full block driving `approach`.
- **Gotchas:** don't ship both mood and vos in one definition "for richness" — pick the persona's depth, not both.

### `pumps#synthetic-hormones`
- **Emits:** full panel `<npl-hormones><panel><h name symbol value delta trigger/>×7</panel><state/><triggered/></npl-hormones>` · compact bars `MTM ████████░░ 72↑ …` · alert `<alert hormone="RST" value="72" threshold="70" behavior="strategy-switch">`
- **Use when:** long multi-turn autonomous sessions where accumulated state explains behavior shifts; persona definitions customize baselines/sensitivities/decay.
- **Avoid when:** short or stateless tasks — 7 tracked values are dead weight; most agents want **zero** of this, which is exactly why `runtime-flags` carries `hormones: off`.
- **Pairs/conflicts:** pairs `runtime-flags` (`factor.SYM` multipliers, `threshold.*` overrides) and `plan-of-action` (RST trigger); `mood` overlap noted above.
- **Best example:** `compact-hormones` (p1) — the ASCII-bar form is the only rendering a model copies correctly; `threshold-alert` (p1); `full-panel` (p2).
- **Gotchas:** factors and thresholds are worth knowing only in outline — hormones MTM (dopamine, drive) · TNS (cortisol, vigilance) · CRS (novelty) · CNF (decisiveness) · AFN (trust) · FTG (adenosine, accumulate-only) · RST (urge to switch tactics), baseline 50, decay toward baseline. The binding rules are mechanistic, not decorative: e.g. `RST > 70` ⇒ must emit a plan-of-action; `TNS > 75 ∧ CNF < 35` ⇒ must seek help; `FTG > 70` ⇒ must self-reflect. The full 9-row table duplicates the component spec (instructional `hormone-reference` / `threshold-reference` — load only by explicit id on ≥ wave-1 servers).

### `pumps#runtime-flags`
- **Emits:** `<npl-flags><npl-flag name="{flag}" value="{v}">note</npl-flag></npl-flags>` — placed in a **system** message
- **Use when:** any agent built on pumps. This is the authoring answer to token cost: keep the rich pump set available and dial it per context (debug ⇒ `preset:minimal`; security review ⇒ verbose reflection + doubled TNS). Update mid-conversation without rewriting the prompt.
- **Avoid when:** the agent loads no pumps (nothing to tune).
- **Pairs/conflicts:** pairs everything (the meta-pump); the `⌜🏳️ … ⌟` fence form lives in `special-sections#runtime-flags` (see [declarations-special.md](declarations-special.md)) — same control surface, different encoding.
- **Best example:** `security-flags` (p1) — all three flag families at once (`factor.*`, `threshold.*`, pump verbosity, `collective=always`); `debug-flags` (p1) is the suppression recipe; `tireless-flags` (p2) inverts factors negatively.
- **Gotchas:** presets are `minimal` (just the work), `full`, `production`, `creative`, `tireless`. **No normative flag-name registry exists** — examples write `hormones` (slug is synthetic-hormones), `thought-bubbles` (slug thought-bubble), `vector-of-self`, `collective`, `factor.FTG`, `threshold.self-reflection`. Use the names the examples demonstrate. Those three examples also use an `example:` key instead of the usual `thread:` array, so rendering may differ through the loader.

## Instructional entries — loadable only by explicit id (≥ wave 1)

`pump-ordering`, `reflection-emojis`, `thought-bubble-types`, `mode-registry`, `hormone-reference`, `threshold-reference`, `agent-integration-patterns`, `conditional-pump-application`, `complex-reasoning-lifecycle`, `planning-implementation` are `instructional:` blocks — no component slug addresses them; on ≥ wave-1 servers each loads only when named explicitly (`pumps#pump-ordering`), and whole-section loads exclude them. The four worth inlining into an agent definition are inlined above (ordering, emojis, modes, hormone/threshold outline). Two of the others (`agent-integration-patterns`, `planning-implementation`) contain the defect below — read them critically.

## Section verdict

**Always know:** `intent-declaration`, `reflection`, `plan-of-action`, `runtime-flags`, plus the `pump-ordering` skeleton that makes any set coherent.
**Niche, load on demand:** `synthetic-hormones` (+ its two references), `mind-reader` (UX-facing only), `vector-of-self`/`mood` (persona only, never both), `critical-analysis`+`evaluation-framework` (reviewers/graders), `chain-of-thought` (derivations).
**Suppression is the production posture:** the honest read of 13 pumps is that four carry weight; the rest are persona craft. Ship `runtime-flags` with a minimal preset in every pump-heavy definition.
**Defects:** instructional entries wrote `<npl-reflection>` <!-- npl-lint:ignore --> (canonical is `<npl-ref>` — fixed ≥ wave 1 in the catalog; old copied templates still propagate it); flag-name drift with no registry; `runtime-flags` examples used `example:` where everything else uses `thread:` (normalized to `thread:` ≥ wave 1); `best-practice` vs `best-practices` type vocab (normalized ≥ wave 1); `planning-combined` reprints ~90 lines of `rate-limiting-intent` + `arch-decision`, `reasoning-combined` duplicates `math-cot`; thought-bubble `eval` type ≡ reflection `<eval>`.
**Hero example for teaching composition:** the category-level `full-response-flow` (vos brackets + intent + mode + thoughts ×2 + reflection over an OAuth2 refactor, with `[___| omitted]` work-elision) — section-level threads, not individually addressable.

## See also

[declarations-special.md](declarations-special.md) (the `🏳️` fence twin) · [prompt-sections.md](prompt-sections.md) (format/example sections that carry the work between pumps) · [../loader-mechanics.md](../loader-mechanics.md) · [../best-practices.md](../best-practices.md) · [../catalog-defects.md](../catalog-defects.md) · [../cookbooks/planner-coordinator.md](../cookbooks/planner-coordinator.md) · [../cookbooks/persona-character.md](../cookbooks/persona-character.md) · [../cookbooks/lean-tasker.md](../cookbooks/lean-tasker.md)
