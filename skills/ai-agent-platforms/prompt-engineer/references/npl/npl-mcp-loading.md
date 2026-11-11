# NPL MCP Loading — Fetching Minimal Preambles

The core economics problem of NPL: a prompt written in NPL syntax only works
if the **consuming system understands the syntax**. Shipping the full
specification as a system-prompt preamble wastes thousands of tokens; shipping
none means `{user.name}` and `<npl-cot>` are ambiguous. The NPL MCP service
solves this with **context-aware loading**: fetch *only* the instruction
blocks for the syntax elements your prompt actually uses.

> Detection: the NPL MCP service is present when `NPLLoad` and/or `NPLSpec`
> appear in the available MCP tools (this session's server is exposed under
> the tobor MCP scope). Do **not** use `$NPL_PROJECT`/`$NPL_ORG` env vars as
> detection signals — those name the tobor session/project, not NPL tooling.

---

## The seven loadable section families

Both tools address components by the same taxonomy:

`syntax` · `declarations` · `directives` · `prefixes` · `prompt-sections` ·
`special-sections` · `pumps`

Within a family, individual components are addressable by name
(e.g. `syntax#placeholder`, `pumps#intent-declaration`, `pumps#chain-of-thought`).
Aliases (short forms like `pumps#cot` ≡ `pumps#chain-of-thought`) resolve on
servers ≥ wave 1 — prefer the canonical id. `instructional:` entries (e.g.
`pumps#pump-ordering`) load only when named explicitly; whole-section loads
exclude them.
See [npl-syntax-reference.md](npl-syntax-reference.md) for what each family
contains.

---

## Tool 1: `NPLLoad` — expression DSL

Loads NPL components by expression. Best for: pinning an exact, minimal
preamble into a system prompt.

**Parameters:**

| Param | Type | Meaning |
|---|---|---|
| `expression` | string (required) | Space-separated terms of `section[#component][:+priority]`, prefix `-` to subtract |
| `layout` | `yaml_order` (default) \| `classic` \| `grouped` | Output ordering strategy |
| `skip` | string[] | Terms already loaded elsewhere — excluded from output but treated as *known* (affects example selection) |

**Expression grammar:**

```text
term     := ["-"] section [ "#" component ] [ ":" "+" priority ]
section  := syntax | declarations | directives | prefixes |
            prompt-sections | special-sections | pumps
```

**Examples:**

| Expression | Loads |
|---|---|
| `syntax` | Entire syntax family |
| `syntax#placeholder` | Just the placeholder component |
| `syntax#placeholder:+2` | Placeholder with raised inclusion priority (more depth) |
| `syntax directives` | Two families in one expression |
| `syntax -syntax#literal-string` | Syntax family minus one component |

**Component names in expressions are NOT the tag names.** The convention
library names components descriptively — the pump that emits `<npl-cot>` is
loaded as `pumps#chain-of-thought`, not `pumps#npl-cot`. Verified against the
live service:

| Pump tag | Component name |
|---|---|
| `<npl-intent>` | `intent-declaration` |
| `<npl-poa>` | `plan-of-action` |
| `<npl-cot>` | `chain-of-thought` |
| `<npl-mode>` | `mode-of-thought` |
| `<npl-ref>` | `reflection` |
| `<npl-critique>` | `critical-analysis` |
| `<npl-rubric>` | `evaluation-framework` |
| `<npl-thought>` | `thought-bubble` |
| `<npl-mood>` | `mood` |
| `<npl-vos>` | `vector-of-self` |
| `<npl-mindread>` | `mind-reader` |
| `<npl-hormones>` | `synthetic-hormones` |
| `<npl-flags>` | `runtime-flags` |

Verified `syntax` components: `highlight`, `attention`, `placeholder`,
`in-fill`, `qualifier`, `size-indicator`, `infer`, `literal-string`,
`omission`, `conditional-logic` (the `{{if}}/{{foreach}}` constructs),
`prompt-section`.

Two more live-verified behaviors:

- **`Requires:` metadata** — each returned component lists dependencies (e.g.
  `in-fill` *Requires:* `syntax.qualifier`, `syntax.size-indicator`). These
  are informative, **not auto-loaded** — if the consuming system has never
  seen the modifier syntax, add those terms to the expression too.
- **`NPLSpec` spec-strings** select components within a family with a colon
  using the same descriptive names (`"pumps:intent-declaration,chain-of-thought"`).

**Rule of thumb:** every syntax element your prompt uses should have its
component in the expression; nothing else should be. Subtract
(`-section#component`) when you load a family but know one component is
irrelevant. Use `skip` when a *previous* `NPLLoad` call (e.g. an earlier
system-prompt section) already loaded components — pass those terms so this
call neither repeats them nor re-explains them in examples.

---

## Tool 2: `NPLSpec` — spec-block generation

Generates a versioned NPL specification block from the convention library.
Best for: a self-contained spec artifact — portable prompt files, framework
extensions, documentation.

**Parameters:**

| Param | Type | Meaning |
|---|---|---|
| `components` | list (empty = all conventions) | Each item: `spec` string (e.g. `"syntax:*"`, `"pumps:intent-declaration,chain-of-thought"`), optional `component_priority` (default 0), `example_priority` (default 0) |
| `rendered` | list | Component specs already rendered elsewhere — excluded from output but treated as known |
| `concise` | bool (default true) | Brief descriptions |
| `xml` | bool (default false) | XML tags for examples instead of fenced code blocks |
| `extension` | bool (default false) | Wrap in `⌜extend:NPL@…⌝` markers instead of definition markers |
| `component_priority` / `example_priority` | int (default 0) | Global defaults capping inclusion depth |

**Spec-string forms:**

- `"syntax:*"` — whole family
- `"pumps:intent-declaration,chain-of-thought"` — named components within a family

**When to set flags:**

- `extension: true` — when the block customizes NPL conventions for a project
  (pairs with `⌜extend:NPL@1.0⌝` declarations)
- `xml: true` — when fenced code blocks would collide with surrounding
  markdown code blocks
- `rendered` — same dedup role as `NPLLoad.skip`, for multi-block assembly

---

## Choosing between the tools

| Situation | Use |
|---|---|
| Building a system prompt; want the leanest preamble for exactly the elements used | `NPLLoad` with a tight expression |
| Assembling several preamble blocks across a multi-section prompt; need dedup + depth control | `NPLSpec` with `components` + `rendered` |
| Producing a portable spec artifact / framework extension document | `NPLSpec` (`extension: true`) |
| Quick "what does syntax X say" lookup while authoring | `NPLLoad` with a single `section#component` term |

---

## Investigating the Lingua via the service

The service isn't only for assembling preambles — it's the authoritative way
to **look up and verify** lingua elements while authoring. When this skill's
distilled reference and the live service disagree, the service wins.

### Single-element lookup

Load one component to get its full entry — description, syntax forms,
examples, `Labels:`, and `Requires:` dependency metadata:

```text
NPLLoad(expression: "syntax#literal-string")
```

Use this to (a) resolve an ambiguous element before using it, (b) verify a
component name before writing it into an expression, (c) check what
dependencies an element expects (`Requires:` — informative, not auto-loaded).

### Enumerating a section's components (the error trick)

Querying an invalid component name returns an error listing **every available
component in that section** — a cheap directory listing:

```text
NPLLoad(expression: "pumps#nonexistent")
→ Component 'nonexistent' not found in section 'pumps'.
  Available components: intent-declaration, plan-of-action, chain-of-thought,
  mode-of-thought, reflection, critical-analysis, evaluation-framework,
  thought-bubble, mood, vector-of-self, mind-reader, synthetic-hormones,
  runtime-flags
```

When you don't know the component name for a tag, enumerate first, then map
(e.g. `<npl-vos>` → `vector-of-self`).

### Depth control for study

- `section#component:+N` — raises example priority; use for deeper study of
  one element rather than leaner preambles.
- `NPLSpec(components: [])` — empty list returns **all** conventions. Fine
  for deep study of the framework; never for a preamble.

### Deep verification loop (authoritative authoring)

1. Draft with the local syntax reference.
2. For each element you're unsure about: `NPLLoad` that single component and
   compare against your usage.
3. If a load call errors, read the available-components list — you probably
   misnamed the component (tag name vs library name is the usual cause).
4. Only then assemble the final preamble expression.

The tobor MCP server also exposes generic discovery tools (`ToolSearch`,
`ToolSummary`, `ToolDefinition`, `ToolHelp`) for questions about the MCP
service itself rather than lingua content — use those for tool-level
troubleshooting.

---

## The preamble pattern

An NPL system prompt has two layers:

```text
[Layer 1 — syntax preamble]   ← fetched via NPLLoad/NPLSpec, minimal subset
[Layer 2 — your NPL prompt]   ← declarations, directives, pumps config, content
```

Assembly workflow:

1. Draft the prompt body using NPL syntax (see
   [prompt-construction-patterns.md](prompt-construction-patterns.md)).
2. Inventory every syntax element you used → map to section#component terms.
3. `NPLLoad(expression: "<terms>")` → receive instruction blocks.
4. Place fetched blocks as the preamble; your prompt follows.
5. If the target system already knows some NPL (prior preamble in the same
  conversation/file), pass those terms in `skip`/`rendered` instead of
  re-fetching.

**Worked micro-example** — prompt uses `{user.name}` placeholders,
`[...]` in-fill, and instructs `<npl-cot>` reasoning:

```text
NPLLoad(expression: "syntax#placeholder syntax#in-fill pumps#chain-of-thought")
```

→ returns instruction blocks for exactly those three; prepend to system
message. Total preamble ≈ a few hundred tokens instead of the full
~1,900-line spec.

---

## Fallback when MCP is unavailable

When neither `NPLLoad` nor `NPLSpec` is present:

1. Consult the local syntax reference bundled with this skill
   ([npl-syntax-reference.md](npl-syntax-reference.md)) to author correctly.
2. For the preamble, hand-write a compact gloss of *only the elements used*
   (the reference's tables are designed to be lifted: e.g. the placeholder
   table + in-fill table from §1).
3. Never paste the full spec as a preamble — a wrong-but-small preamble the
   model can absorb beats a right-but-huge one that crowds out content.
