# NPL Loader Mechanics — behavior, live id registry, dead ids, boot patterns

What this is: the authoritative account of how `NPLLoad` and `NPLSpec` (tobor NPL MCP) actually behave, the live component-id registry, the dead-id replacement table, the three idiomatic load postures, and the boot-block patterns an NPL agent definition should ship. Read it before writing or repairing any `## NPL Convention Loading` block, and re-check it whenever a load expression errors.

## The two loader tools

| | `NPLLoad(expression, layout?, skip?)` | `NPLSpec(components?, concise?, extension?, rendered?, xml?)` |
|---|---|---|
| Grammar | `section#id:+N` terms, space-separated; `-term` subtracts | `{spec: "section:id,id", component_priority: N, example_priority: N}` objects |
| Output | Per-component `### title (\`id\`)` + long prose + `**Syntax:**` + example **titles only** + labels + `*Requires: …*` line — **no framing** | `⌜NPL@1.0⌝ … ⌞NPL@1.0⌟` payload: Core Concepts preamble, per-section ```purpose``` block, syntax, example **bodies** (`thread` role/message delimiters; `xml: true` renders them as tags) |
| `requires` | **Listed, not loaded** — you must add deps yourself (e.g. `syntax#omission syntax#qualifier` beside `prompt-sections#format-prompt-section`) | **Resolved automatically** — asking `syntax:placeholder` also pulled in-fill, qualifier, size-indicator |
| Dedup | `skip: ["pumps", "syntax#placeholder"]` — bare **strings**, terms already loaded elsewhere | `rendered: [{spec: "pumps:intent-declaration"}]` — **objects, not strings** (live 2026-11-11: bare strings rejected with `Invalid arguments … not of type object at #/rendered/0`) |
| Incremental | subtraction + skip | `extension: true` → `⌜extend:NPL@1.0⌝ … ⌞extend:NPL@1.0⌟` appended to a spec already in context |
| `:+N` / `example_priority` | `:+N` caps which example **titles** are listed (verified: `pumps#reflection` listed 3 example titles; `pumps#reflection:+1` listed only the priority-1 one). It never renders bodies. | `example_priority: N` renders bodies for examples ≤ N |
| `layout` | `grouped` adds `## Section` headings; default flat | n/a |
| Errors | Loud and helpful: unknown component → `Component 'cot' not found in section 'pumps'. Available components: …` (full section list) | argument-shape errors are explicit too (see `rendered` above) |
| Role | Author-time study; an agent refreshing one element mid-task | The definition payload an agent runs on |

`NPLLoad` output has no `⌜NPL@1.0⌝` framing — it is a cheat-sheet read, not an injectable payload. Instructional entries (`pumps#pump-ordering`, `pumps#mode-registry`, …) load **only when named explicitly** on servers ≥ wave 1; whole-section loads exclude them, and older servers reject them as unknown components. Their guidance is inlined in this skill (response skeleton lives in [agent-anatomy.md](agent-anatomy.md)).

### Budget (measured, not estimated)

`NPLSpec` renders **section-level combined examples** (`categories[].examples` — the `*-combined` threads) even at `example_priority: 0`: they carry no priority field and cannot be suppressed. Those combined threads pull in pumps you did not ask for — a `planning-combined` thread emits a full `<npl-poa>` block even when you only requested intent + reflection, and `evaluation-combined` renders `<npl-critique>`/`<npl-rubric>` bodies. Auto-resolved syntax deps ride along too.

Measured payloads for `NPLSpec(components=[{spec:"pumps:intent-declaration,reflection",example_priority:1},{spec:"prompt-sections:format-prompt-section"}], concise:true)`: **~300 lines / 3–4k tokens** (coordinator probe) to **~350–400 lines / ≈5k tokens** (re-probe 2026-11-11, same set). Budget **3–6k tokens per boot payload** for a 2–4 pump + 1–2 section set — before any of your own definition text. Adding a third pump adds less than the first call (combined examples already rendered); whole-section requests multiply it. This is why component loads, not section loads, are the default posture ([best-practices.md](best-practices.md)).

## LIVE ID REGISTRY (authoritative — probed 2026-11-11 via the error trick; re-probe beats any doc)

Load with `section#id` (NPLLoad) or `section:id` (NPLSpec). Names below are exact; hyphens are part of the id.

| Section (11/7/10/15/16/5/13) | Component ids |
|---|---|
| `syntax` | placeholder · in-fill · qualifier · size-indicator · attention · highlight · infer · omission · literal-string · conditional-logic · prompt-section |
| `declarations` | npl-declaration · agent-declaration · persona-agent-declaration · tool-agent-declaration · service-agent-declaration · framework-extension · agent-extension |
| `directives` | explicit-instruction · explanatory-note · table-formatting · diagram-visualization · todo-task · section-reference · template-integration · temporal-control · interactive-element · identifier-management |
| `prefixes` | question-answering · translation · classification · entity-recognition · sentiment-analysis · conversation · summarization · topic-modeling · text-to-speech · speech-recognition · text-generation · code-generation · image-captioning · word-riddle · feature-extraction |
| `prompt-sections` | example-prompt-section · note-prompt-section · diagram-prompt-section · syntax-prompt-section · format-prompt-section · template-prompt-section · alg-prompt-section · alg-pseudo-prompt-section · artifact-prompt-section · handlebars-instructions · algorithm-specification · iterative-annotation · formal-proof · symbolic-logic · higher-order-logic · symbolic-latex |
| `special-sections` | agent-declaration · secure-prompt · runtime-flags · named-template · npl-extension |
| `pumps` | intent-declaration · plan-of-action · chain-of-thought · mode-of-thought · reflection · critical-analysis · evaluation-framework · thought-bubble · mood · vector-of-self · mind-reader · synthetic-hormones · runtime-flags |

Section names are file slugs: `prefixes` (yaml `name:` is singular `prefix` — load by the plural), `special-sections` (yaml `name: special-section` — load the plural), `prompt-sections` (not "prompt sections"). Dual ids: `agent-declaration` exists in `declarations` (XML-wrapped `<npl-declaration type="agent-definition">` form) **and** `special-sections` (raw `⌜…⌝` form) — the section prefix picks the view; same for `pumps#runtime-flags` vs `special-sections#runtime-flags`, and `special-sections#npl-extension` ≡ `declarations#framework-extension`.

## Dead ids & wave-1 aliases → replacement (found in older agents; verify with a probe, then replace)

The pump aliases below resolve on servers ≥ wave 1 (load fine, but prefer canonical — the canonical id is what you write); they error on older servers. `tangent`/`panel` have no equivalent: errors everywhere. <!-- npl-lint:ignore-start -->

| Reference found | Status | Live canonical | Notes |
|---|---|---|---|
| `fences` | legacy alias | `prompt-sections` | legacy alias of prompt-sections on servers ≥ wave 1; never write it |
| `pumps#cot` | alias | `pumps#chain-of-thought` | tag is `<npl-cot>` — the **tag** is not the id; prefer canonical |
| `pumps#critique` | alias | `pumps#critical-analysis` | tag `<npl-critique>` |
| `pumps#rubric` | alias | `pumps#evaluation-framework` | tag `<npl-rubric>` |
| `pumps#npl-intent` | alias | `pumps#intent-declaration` | tag `<npl-intent>`; MCP tool docs themselves cited it — tag-as-id |
| `pumps#tangent` | dead | drop, or `pumps#thought-bubble` with a `<tangent>` subtag | no tangent pump exists |
| `pumps#panel` | dead | `pumps#synthetic-hormones` (panel = its full form) | no panel pump exists |
| `npl-load c "pumps.cot,syntax.omission,…" --skip {@npl.loaded}` CLI | dead | `NPLLoad` / `NPLSpec` | pre-MCP resolver, no binary ships; sections `agent`/`formatting`/`instructing` don't exist. Rewrite, don't port. |
| shorthand `prompt-sections#format`, `#example`, `#note`, `#diagram`, `#alg-pseudo` | unknown | `format-prompt-section`, `example-prompt-section`, `note-prompt-section`, `diagram-prompt-section`, `alg-pseudo-prompt-section` | the `-prompt-section` suffix is part of the id |
<!-- npl-lint:ignore-end -->

## The three load idioms (all verified live 2026-11-11)

1. **Narrow set** — enumerate exactly the components you use. `NPLLoad("pumps#intent-declaration pumps#reflection prompt-sections#format-prompt-section")`. Add the `syntax#…` deps the tool only *lists* for you. This is the default posture.
2. **Broad-then-narrow** — study a section, then re-load narrowed: `NPLLoad("syntax pumps directives")` <!-- npl-lint:ignore --> → later `NPLLoad("pumps#critical-analysis", skip: ["pumps"])`. Legitimate for author-time exploration only; never ship the broad first call in an agent definition (whole-section = the top source of stale/bloated boot blocks).
3. **Extension + rendered** — append to a spec already in context without re-rendering what's there: `NPLSpec(components=[{spec:"pumps:plan-of-action"}], extension: true, rendered: [{spec:"pumps:intent-declaration"},{spec:"pumps:reflection"}])`. `rendered` entries are excluded from output but count as known for example selection. Caveat: `rendered` suppresses *component* entries only — the unavoidable category-combined examples re-render anyway (see Budget).

## Boot-block patterns

- **A. Agent self-loads at boot (recommended).** The definition instructs: *Before your first task, call `NPLSpec(components=[{spec:"pumps:intent-declaration,reflection",example_priority:1},{spec:"prompt-sections:format-prompt-section"}], concise:true)` once — the returned `⌜NPL@1.0⌝` block is your convention vocabulary for this session. Do not load these again on later turns.* The agent pays the token cost once, in a fresh context, and the payload arrives framed.
- **B. Host pre-injects the payload.** The coordinator/user runs `NPLSpec` themselves and pastes the `⌜NPL@1.0⌝ … ⌞NPL@1.0⌟` block into the system prompt above the agent definition. Use when the agent has no MCP access, or when many agents share one payload. Keep the block verbatim; extend with `extension:true` rather than re-rendering.
- **C. Mid-task NPLLoad refresh of one element.** An unplanned element: `NPLLoad("pumps#reflection:+1")` to remind itself of prose+syntax (titles only, cheap), then emit by the tag. For a runtime payload addition, use idiom 3 instead.
- **Load once, mark loaded (replaces the dead `--skip {@npl.loaded}` idiom).** The old CLI minted a context handle so repeated loads were no-ops. No such handle exists now. Encode the rule in prose: *"load your convention set once at boot; on later turns assume it is already in context"*. For genuinely incremental loads, the live equivalents are `NPLLoad(skip: [terms])` (strings) and `NPLSpec(rendered: [{spec: …}])` (objects) — and remember the Budget caveat: dedup does not suppress combined category examples.

## Registry-probe trick

`NPLLoad("pumps#definitely-not-a-real-id")` <!-- npl-lint:ignore --> fails loudly and **lists every valid component id in that section** (verified: a bogus-id probe on the pumps section printed the live 13-pump registry; on ≥ wave-1 servers the pump aliases — `cot`, `critique`, `rubric`, `npl-intent` — now resolve, so probe with a never-aliasable id). Cheapest way to re-verify the registry against the running server; `scripts/check-npl-ids.py` can bake it. One probe per section settles any id dispute.

## Fallback when the MCP is unavailable

No tobor NPL server ⇒ (1) use this file's registry + [catalog-defects.md](catalog-defects.md) as the static authority; (2) read the full corpus at `npl/npl-full.md` in the NoizuPromptLingo checkout (generated from `conventions/*.yaml` by `npl-docs-regen`; structurally current; headings are cosmetic, load keys are the filenames); (3) hand-write the `⌜NPL@1.0⌝` block from the per-element forms in `references/elements/`. Ship fewer elements when you can't probe, and mark the boot block "unverified" for later re-gating.

See also: [SKILL.md](../SKILL.md) (loader table, id/tag table) · [agent-anatomy.md](agent-anatomy.md) (framing forms) · [best-practices.md](best-practices.md) (budgets in practice) · [catalog-defects.md](catalog-defects.md) (what the catalog gets wrong) · for single-prompt (non-agent) NPL loading, see prompt-engineer's `../../prompt-engineer/references/npl/npl-mcp-loading.md`.
