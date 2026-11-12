# Agent Anatomy — declaration framing, sections, response skeleton, styles

What this is: the shape of an NPL agent definition — every declaration form and when it appears, the agent types, the house section sequence, where the `⌜🔒⌝` block goes, the canonical response order, and the decorated-vs-lean style decision. Read it when you are framing a definition (before choosing elements — that's [loader-mechanics.md](loader-mechanics.md) and the worksheet).

## Declaration framing — all live forms

Version string: use `NPL@1.0` (catalog examples saying `NPL@0.1` are stale; manifest version is 1.0). No stray trailing `"` — two catalog syntax strings carry one; do not copy it.

Load ids: framework framing = `declarations#npl-declaration`; raw agent fence = `special-sections#agent-declaration`; XML form + type prose = `declarations#agent-declaration`; extensions = `declarations#framework-extension` / `declarations#agent-extension`; flags fence = `special-sections#runtime-flags`; secure fence = `special-sections#secure-prompt`; named templates = `special-sections#named-template`.

```text
framework         ⌜NPL@1.0⌝  …payload…  ⌞NPL@1.0⌟
framework extend  ⌜extend:NPL@1.0⌝  …  ⌞extend:NPL@1.0⌟
agent             ⌜name|type|NPL@1.0⌝  …body…  ⌞name⌟
agent extend      ⌜extend:name|type|NPL@1.0⌝  …  ⌞extend:name⌟
secure            ⌜🔒  …hard rules…  ⌟          (inside an agent body or above it)
flags             ⌜🏳️  flag = value  ⌟
named template    ⌜🧱 template-name⌝  …  ⌞🧱 template-name⌟
alias             🙋 name alias1 alias2        (line directly under the agent header)
```

The `declarations` section also renders each of these inside an XML envelope, `<npl-declaration type="agent-definition">⌜…⌝ … ⌞…⌟</npl-declaration>` — that envelope is the **cataloging view**. In prompts you write the raw corner-bracket forms; load `declarations#*` for the type semantics, `special-sections#*` for the markup as authors use it. Precedence (from the `version-control-rules` instructional note): agent-level > extensions > later-wins chronologically > explicit `@with NPL@X.Y` pins; a parsed block is **immutable** — extend, never redeclare.

## Types — persona | tool | service (recommend these three)

| Type | Use when | Avoid when |
|---|---|---|
| `persona` | relatable expert voice or character with stable domain (senior dev, counsel, poet) | deterministic command output, machine-parsed responses |
| `tool` | simulate an interactive CLI/utility with a repeatable command/response contract | the tool is **real** and callable via MCP — never simulate what you can invoke |
| `service` | front an external system in prose (GitHub, vector DB, memory store); multi-agent nodes | pretending the simulation authorizes real calls |

A fourth type, `specialist`, appears in `special-sections#agent-declaration` (its `multi-section-agent` example uses `⌜code-reviewer|specialist|NPL@1.0⌝`). It passes both sections' detectors now — the `declarations#agent-declaration` regex was unified to accept `specialist` as of wave 1 (NPL #114) — but **ship the three canonical types** anyway: pre-wave-1 servers still reject `specialist`, and the typed variants below have no `specialist` slot. Load the typed variants (`declarations#persona-agent-declaration`, `declarations#tool-agent-declaration`, `declarations#service-agent-declaration`) only while *choosing* — they add one slot to the same fence, no new syntax.

## 🙋 aliases

One line under the declaration header: `🙋 triage pr-sort` — registers call names for the agent. It exists only in `special-sections#agent-declaration` (the raw form); nothing in the house agent corpus demonstrates it, so teach it from the catalog directly. Aliases beat inventing invocation prose.

## Standard sections (house order)

Claude-Code-style definitions in `agents/` all follow: frontmatter (`name`, `description`, `model`, `color`) → `# Title` → then, inside the declaration fence:

1. **`## Identity`** — fenced ```yaml``` block: `agent_id`, `role`, `lifecycle: ephemeral|long-lived`, `reports_to: controller` (+ `modes` for persona, `autonomy` for coordinators).
2. **`## Purpose`** — 2–4 sentences; name the pump set (`pumps#intent-declaration`, `pumps#reflection`, …) or workflow used.
3. **`## NPL Convention Loading`** — the boot block; exactly one short lead-in + one `NPLSpec`/`NPLLoad` call + why-each bullets. Patterns A/B in [loader-mechanics.md](loader-mechanics.md); copy-ready variants in `../assets/load-block-template.md`.
4. **`## Interface / Commands`** — `@agent verb …` examples or invocation→mode table; response-mode prefixes (`prefixes#question-answering` `❓➤`, `prefixes#feature-extraction` `🧪➤`) belong here if used.
5. **`## Behavior`** — the meat: `prompt-sections#alg-prompt-section` / `prompt-sections#alg-pseudo-prompt-section` for pipelines, `prompt-sections#diagram-prompt-section` FSM for flows, `prompt-sections#format-prompt-section` output block with `[…|…]` in-fill (`syntax#in-fill`).
6. **`## Constraints`** — MUST/SHOULD bullets (lean style substitutes a DO/DO-NOT table).

## ⌜🔒⌝ placement

Put `special-sections#secure-prompt` at the **top of the agent body**, right after the header line — before Identity/Behavior — so its immutability covers the whole prompt; one secure fence per agent (coordinators: one above all agents). Reserve it for hard floors: never-leak, never-approve, PII masking, injection resistance. Routine instructions do **not** belong there (immutability makes iteration expensive, and models weigh the fence oddly). Cost-control toggles go in `special-sections#runtime-flags`, not `⌜🔒⌝`.

## Response skeleton

The catalog's `pumps#pump-ordering` is instructional — loadable only by explicit id on ≥ wave-1 servers, excluded from whole-section loads — so the canonical order is inlined here:

`vos-open → hormones → mindread → intent → mode → poa → cot → thought → [work] → thought → vos-close → ref`

Keep the order, drop the pumps you aren't loading. Most production agents use `intent → [work] → ref`. Hard sub-rules: `<npl-mindread>` (`pumps#mind-reader`) fires *before* work so it can shape it; `<npl-vos>` (`pumps#vector-of-self`) bookends — opening before content, closing before `<npl-ref>`; vos **subsumes** `<npl-mood>` (`pumps#mood`) — never emit both; PoA and CoT don't double up on the same simple problem (fork vs linear).

## Decorated vs lean — decision rule

| | Decorated | Lean |
|---|---|---|
| Definition | full anatomy above; declaration fence; pumps named in Purpose; runtime-flags presets | frontmatter + command spec + output format + DO/DON'T table; **no** declaration fence, no `## NPL Convention Loading` |
| House exemplar | `npl-thinker`, `npl-persona` | `npl-winnower` (zero NPL vocabulary — the deliberate counter-example) |

Rule: **decorated when the agent's reasoning must be legible to a reader** (human reviewer, downstream agent consuming `<npl-*>` blocks, multi-turn persona with auditable state). **Lean when the only consumer is a parser or a one-line task** — decoration is pure token tax, and pumps pollute machine-parsed output. A decorated agent still ships `special-sections#runtime-flags` with a `preset:minimal` escape hatch so routine turns cost nothing.

## Should the definition file itself be wrapped in markers?

Decision, with evidence: the house corpus wraps **generated output**, not **definitions** — every live agent (`npl-author`, `npl-persona`, …) is a plain Claude-Code frontmatter+markdown file that *quotes* `⌜…⌝` inside templates it emits; none wraps itself. So:

- Claude-Code `.claude/agents/*.md` / skill stubs: **no outer fence**. Use the sections above; emit fenced declarations when the agent *produces* agents or prompts.
- Standalone NPL prompt payloads (pasted into a system prompt, shipped to a harness with no frontmatter convention): wrap the whole definition in `⌜name|type|NPL@1.0⌝ … ⌞name⌟` — that's what the fence is for.
- Pick one and be consistent: an unmarked definition that instructs others to mark is exactly the ambiguity auditors flag (see [catalog-defects.md](catalog-defects.md), cross-cutting).

See also: [loader-mechanics.md](loader-mechanics.md) (ids/grammar) · [best-practices.md](best-practices.md) (style budgets) · [agent-playbook.claude-code.md](agent-playbook.claude-code.md) (workflows) · fill-in form: `../assets/agent-definition-template.md` · per-component use/avoid detail: `elements/declarations-special.md`.
