# `prompt-sections` — element reference

What this is: the tagged/fenced containers you put *inside* an agent definition to hold examples, output specs, state machines, policies-as-programs, and rule sets. Read this when you are deciding how to express a section of a prompt — "here is what good looks like", "answer in this shape", "these are the authz rules" — or when you are choosing between two components that do the same job in different encodings.

Load grammar: `NPLLoad("prompt-sections#format-prompt-section:+2")` (study; example titles only) · `NPLSpec(components=[{spec: "prompt-sections:format-prompt-section", example_priority: 2}])` (payload with bodies; verified live). All 16 components sit at priority 0; bodies are at p1–p2.

**Rendered tag:** `<npl-prompt-section type="…">` — the id and the `type=` value are *not* always the same. `symbolic-logic` renders `type="logic"`; `higher-order-logic` and `symbolic-latex` do match their own type. `formal-proof`, `algorithm-specification`, and `iterative-annotation` are **fenced**, not tagged.

## Syntax-section dependencies (load these with them)

Twelve of the sixteen hard-require primitives from `syntax` — every component except the four late-added ones (`handlebars-instructions`, `algorithm-specification`, `iterative-annotation`, `formal-proof`, which carry no `require:` list at all). The content/definition/algorithm components need `syntax#omission` + `syntax#qualifier` (the `[___|…]` bodies and `<term>` notation), `syntax#placeholder` (template/handlebars/format slots), and `syntax#attention` (`note-prompt-section` is the only component requiring `🎯`).

- `NPLLoad` **lists** requires but does not load them → write `prompt-sections#format-prompt-section syntax#omission syntax#qualifier`.
- `NPLSpec` **resolves** them automatically — verified live: asking for `prompt-sections:format-prompt-section` also rendered placeholder, in-fill, qualifier, size-indicator, omission. That is the correct behavior and a real payload multiplier: set `example_priority` per component (not globally optimistic) and pass `rendered: [...]` for what the agent already carries.

## Pick ONE brace dialect (before you choose any component here)

Three dialects compete, and the catalog gives no guidance:

| dialect | where it lives | form |
|---|---|---|
| single-brace | `prompt-sections#template-prompt-section`, `syntax#placeholder` | `{user.name}`, `{if x}…{else}…{/if}`, `{foreach coll as i}…{/foreach}`, `@last` |
| double-brace | `prompt-sections#handlebars-instructions`, `syntax#conditional-logic`, and embedded in `#format-prompt-section`'s own p2 example | `{{if x}}…{{/if}}`, `{{foreach metrics as m}}…{{/foreach}}` |
| mixed | `special-sections#named-template` — `{var.path}` data slots **plus** `{{if}}/{{foreach}}` control | documented behavior, deliberate |

Rule for authored agents: choose one dialect per agent, state it once in a `note` section (`🎯 Template control flow uses {{…}}; value slots use {…}`), and never load `template-prompt-section` and `handlebars-instructions` in the same definition — models mix them and produce unparseable output. If you need `named-template`'s mixed form, say so explicitly in that note.

## Summary

| load id | one-liner | tier |
|---|---|---|
| `prompt-sections#example-prompt-section` | `type="example"` few-shot I/O blocks, with an "Apply to:" line | core |
| `prompt-sections#format-prompt-section` | `type="format"` output layout with `[…\|hint]` / `[…:N-sentences]` slots | core |
| `prompt-sections#note-prompt-section` | `type="note"` meta-context + `🎯` never-do directives | core |
| `prompt-sections#diagram-prompt-section` | `type="diagram"` ASCII/Mermaid; FSM-as-behavior | core |
| `prompt-sections#alg-prompt-section` | `type="alg"` named `procedure` block — policy as program | core |
| `prompt-sections#alg-pseudo-prompt-section` | `type="alg-pseudo"` BEGIN/END pseudocode twin | situational |
| `prompt-sections#syntax-prompt-section` | `type="syntax"` BNF-ish grammar (`X := …`) | situational |
| `prompt-sections#template-prompt-section` | `type="template"` reusable parameterized layout (single-brace) | situational |
| `prompt-sections#symbolic-logic` | `type="logic"` predicate rules the model evaluates to verdicts | situational |
| `prompt-sections#handlebars-instructions` | bare `{{if}}/{{foreach}}/{{unless}}` in prompt body | niche |
| `prompt-sections#algorithm-specification` | fenced ` ```alg `/` ```alg-pseudo `/` ```alg-<lang> `/` ```alg-flowchart ` | niche |
| `prompt-sections#iterative-annotation` | fenced ` ```annotation `/` ```annotation-cycle ` refinement loops | niche |
| `prompt-sections#artifact-prompt-section` | self-describing deliverable (type + title + content) | niche |
| `prompt-sections#symbolic-latex` | `type="symbolic-latex"` score functions, piecewise decisions | niche |
| `prompt-sections#higher-order-logic` | `type="higher-order-logic"` quantification over predicates/sets | niche |
| `prompt-sections#formal-proof` | fenced ` ```proof ` Given/To Prove/justified steps | niche |

## Components

### `prompt-sections#example-prompt-section`
- **Emits:** `<npl-prompt-section type="example">` … `[___|example content]` … `</npl-prompt-section>`, then an explicit `Apply to:` line
- **Use when:** few-shot anchoring in a system prompt — `Input: "cat" → Output: "CAT"` mappings, tone and shape shown instead of described. The cheapest response-shaping device in this section.
- **Avoid when:** the pattern is purely structural (`format`); stacking many examples costs tokens a single `format` slot would save; weaker models may *continue* an example rather than apply it — hence the required "Apply to:" line.
- **Pairs/conflicts:** pairs `note-prompt-section`; requires `syntax#omission`; overlaps `format` when used to show layout.
- **Best example:** `example-with-application` (p1) — the trigger that makes examples executable; `multi-example-patterns` (p2) adds `[...]` filler inside example content.
- **Gotchas:** label every example's target; an unlabeled example is an invitation to imitate the sample verbatim.

### `prompt-sections#note-prompt-section`
- **Emits:** `<npl-prompt-section type="note">` … `</npl-prompt-section>`, with `🎯` lines inside
- **Use when:** side-channel context (user preferences, sensitivity warnings) and never-do directives; keeps meta-instruction separate from the content the agent transforms.
- **Avoid when:** the rule must be enforced immutably (that is `special-sections#secure-prompt` — notes read as advisory); scattering many notes dilutes attention — consolidate.
- **Pairs/conflicts:** the only component that requires `syntax#attention`; pairs `example-prompt-section`.
- **Best example:** `multi-note-guidance` (p2) — shows the pattern to steal: `🎯 Never include raw credentials in responses.` + `🎯 Always mask PII (show only last 4 digits).` with a masked-profile reply proving it landed.
- **Gotchas:** `type="note"` content must never be echoed into output — say so if the model has done it.

### `prompt-sections#format-prompt-section`
- **Emits:** `<npl-prompt-section type="format">` with `<user.name>` / `{field}` slots and `[...|hint]`, `[...:1-2sentences]` in-fill targets
- **Use when:** pinning response shape — reports, cards, tables. The structured-output extractor's workhorse: length-bounded, semantically labeled slots.
- **Avoid when:** you need real conditional/iterative logic (escalate to `template`, or accept `{{foreach}}` inside format as its own p2 example does); trivial one-off output may need no tag at all.
- **Pairs/conflicts:** requires `syntax#omission` + `syntax#qualifier`; **conflicts with `template-prompt-section`** — same job, different weight, don't stack.
- **Best example:** `complex-format` (p2; `example_priority: 2`) — table skeleton + `{{foreach metrics as m}}` + `[...:1-2sentences]`, teaching that format can carry control structures.
- **Gotchas:** verified live, the catalog's canonical syntax string for this component renders wrapped in literal double quotes with a trailing `"` after `</npl-prompt-section>` — never copy that quote into an agent.

### `prompt-sections#diagram-prompt-section`
- **Emits:** `<npl-prompt-section type="diagram">` — ASCII box/arrows, trees, or Mermaid
- **Use when:** conversation and process flow as `[STATE] --event--> [STATE]` with "Start in X state" — FSM-as-behavior is the highest-leverage trick in this section; architecture and relationships cheaper drawn than described.
- **Avoid when:** linear steps (a numbered list is cheaper); render targets that mangle ASCII; don't also load a standalone diagram convention — Mermaid competes with `directives#diagram-visualization`.
- **Pairs/conflicts:** requires `syntax#omission` + `syntax#qualifier`; pairs `alg-pseudo-prompt-section` as the stepwise complement.
- **Best example:** `state-machine-conversation` (p1) — the 9-state pizza-order FSM ([GREETING]→[COLLECT_INFO]→[CONFIRM]→[PROCESS] plus error/escalate loops) driving a full multi-turn dialog.
- **Gotchas:** declare the start state explicitly; multi-style diagrams need `example_priority: 2`.

### `prompt-sections#alg-prompt-section`
- **Emits:** `<npl-prompt-section type="alg">` — `name:` / `input:` / `output:` / `procedure X(params):` steps; multiple procedures per block
- **Use when:** encoding response *policy* as pseudo-executable code (classify → evidence → synthesize → fallback); the strongest instruction-as-program primitive; multi-phase processing.
- **Avoid when:** the policy fits in 2–3 bullets (prose is cheaper — models don't literally trace code); the steps must ACTUALLY execute (real code + tools); its fenced twin `algorithm-specification` duplicates it.
- **Pairs/conflicts:** pairs `alg-pseudo-prompt-section` (readable twin — **choose one**), `note` for guardrails.
- **Best example:** `alg-request-handler` (p1) — AnswerQuestion: classify qtype, empty-context ⇒ **refuse**, how-to ⇒ numbered steps, unclear ⇒ followup. The refusal branch is the pattern to steal; `:+2` adds the multi-procedure CodeReview.
- **Gotchas:** two algorithm dialects in one prompt = the model guessing; that applies across `alg` / `alg-pseudo` / `algorithm-specification`.

### `prompt-sections#alg-pseudo-prompt-section`
- **Emits:** `<npl-prompt-section type="alg-pseudo">` — `Algorithm:` / `Input:` / `Output:` / `BEGIN … END`, `IF/THEN/ELSE`, `FOR`, `WHILE`
- **Use when:** multi-branch conversational handling (intent→response ladders) where English-ish pseudocode reads better than `procedure`; validation pipelines with early returns; definitions a non-technical stakeholder must also read.
- **Avoid when:** loaded alongside `alg` (two dialects); pure rule sets (`symbolic-logic`); simple flows (`diagram` FSM).
- **Pairs/conflicts:** pairs `alg` and `symbolic-logic`; requires `syntax#omission` + `syntax#qualifier`.
- **Best example:** `complex-pseudo` (p2; `example_priority: 2`) — ValidateAndProcess: required-fields phase, type-check phase, early return on errors; the assistant's reply even narrates the early-return decision.
- **Gotchas:** the pseudo vocabulary is free-form — pin the keywords you use and stay inside them.

### `prompt-sections#syntax-prompt-section`
- **Emits:** `<npl-prompt-section type="syntax">` — `EMAIL := <local>@<domain>.<tld>`
- **Use when:** teaching a parser/generator agent a mini-language; constraining output to a formal pattern applied at generation; pairs naturally with two worked `example` blocks.
- **Avoid when:** you mean output *layout* (`format`); real programming-language grammars — a code fence plus examples is cheaper and better known.
- **Pairs/conflicts:** requires `syntax#qualifier` + `syntax#omission` (the `<term>`/`[...]` notation depends on them); pairs `example-prompt-section`.
- **Best example:** `multi-syntax-definitions` (p2) — layered DATE/TIME/DATETIME with optional `[:<SS>]`, then a parse trace showing application.
- **Gotchas:** `<term>` inside a syntax block is the one place angle-bracket notation is safe (see `syntax#placeholder`).

### `prompt-sections#template-prompt-section`
- **Emits:** `<npl-prompt-section type="template">` — `# {user.name}` / `**Role**: {user.role}`, single-brace `{if}`, `{foreach … as …}`, `@last`
- **Use when:** the same output shape over varying data (mail-merge, row tables, profile cards) with the data supplied inline in the prompt; conditional/nested iteration beyond `format`'s static layout.
- **Avoid when:** layout is static (`format`); the agent also uses `handlebars-instructions` — the brace-dialect clash above.
- **Pairs/conflicts:** requires `syntax#placeholder`; **conflicts with `handlebars-instructions`**.
- **Best example:** `complex-template` (p2) — `{if items}…{foreach items as i}{i.name}{if not @last}, {/if}{/foreach}{else}…{/if}`, the fullest template-semantics demo in the catalog.
- **Gotchas:** single-brace control here vs double-brace in `named-template` — an agent loading both needs the dialect note written down.

### `prompt-sections#symbolic-logic`
- **Emits:** `<npl-prompt-section type="logic">` — `∀x (Human(x) → Mortal(x))`, operators `∀ ∃ ∧ ∨ → ↔ ¬`
- **Use when:** auth/policy rules the model must **evaluate** against facts and return verdicts: `Authenticated ∧ Authorized → Allow; ¬Authenticated → 401; …→ 403` — more consistent than prose for pass/fail checks; precondition state modeling.
- **Avoid when:** sequential procedure (`alg-pseudo`); long quantifier nests (models drift); teams or models not logic-fluent (obfuscation with a token bill). Keep rule sets to a handful.
- **Pairs/conflicts:** pairs `alg` (rules vs flow complement) and escalates to `higher-order-logic`; overlaps it — no documented when-to-switch.
- **Best example:** `logic-behavioral-instruction` (p1) — the 3-rule authz ladder producing a traced "403 Forbidden"; `logic-state-description` (p1) cart/checkout evaluation; `:+2` for nested quantifiers.
- **Gotchas:** **id ≠ type** — load `symbolic-logic`, write `type="logic"`. The one trap in this file that a linter must catch.

### `prompt-sections#handlebars-instructions`
- **Emits:** bare `{{if <condition>}}` … `{{else}}` … `{{/if}}`, `{{foreach coll as item}}`, `{{unless}}` — **no enclosing tag**
- **Use when:** injecting conditional/iterative content into free-form generation without a full template block; sections keyed on known context (role, presence of data).
- **Avoid when:** the agent also uses `template-prompt-section` (dialect confusion); a real template engine downstream may parse these as *source* rather than instruction — verify per model.
- **Pairs/conflicts:** requires `syntax#placeholder` + `syntax#in-fill` (the only component here depending on in-fill); pairs `format` (complex-format embeds `{{foreach}}`); conflicts with `template`.
- **Best example:** `iteration-loop` (p1) — `{{foreach business.executives as executive}} - Name: {{executive.name}} … {{/foreach}}`.
- **Gotchas:** no thread example and **no p2 body exists** — `:+2` adds nothing; late-added component, so it carries no `require:` list (deps stated here are the ones that matter).

### `prompt-sections#artifact-prompt-section`
- **Emits:** canonical `<artifact type="{content-type}"> <title>…</title> <content>[___|artifact content]</content> </artifact>` — **but every example uses** ` ```artifact ` + `type:` / `title:` header lines
- **Use when:** instructing artifact-aware frontends (Canvas-style) which deliverable to emit, and writing type-routing rules ("graphics → type: svg").
- **Avoid when:** the consumer isn't artifact-aware — a plain fenced block is equivalent and more portable; never mix the XML and fence forms in one definition.
- **Pairs/conflicts:** pairs type params (`language: python`); conflicts with itself (syntax vs examples disagree).
- **Best example:** `multi-artifact` (p2) — routing rule plus paired code and SVG flowchart in one answer; teaches the *selection policy*, which the syntax line never does.
- **Gotchas:** catalog defect — canonical form and every example disagree; also missing from its category's `covers:` list.

### `prompt-sections#algorithm-specification`
- **Emits:** fenced family ` ```alg `, ` ```alg-pseudo `, ` ```alg-<language> `, ` ```alg-flowchart ` (Mermaid)
- **Use when:** Markdown-native prompts (docs/technical-writer agents) where plain backtick blocks are idiomatic, and the two exclusive variants: `alg-<language>` and `alg-flowchart` exist nowhere else.
- **Avoid when:** inside an NPL-tagged agent — a direct duplicate of `alg`/`alg-pseudo` tag blocks; two dialects loaded = ambiguity.
- **Pairs/conflicts:** pairs `iterative-annotation` (same fenced family); conflicts with `alg-prompt-section` and `alg-pseudo-prompt-section`.
- **Best example:** `binary-search-pseudo` (p1) — PROCEDURE/WHILE/IF-ELSE-IF inside ` ```alg-pseudo `.
- **Gotchas:** no p2 example; `alg-<language>` and `alg-flowchart` have **zero examples anywhere** in the catalog — you are the first; late-added component with no `require:` list.

### `prompt-sections#iterative-annotation`
- **Emits:** ` ```annotation ` with `original:` / `issues:` / `refinement:` · ` ```annotation-cycle ` with `iteration:` / `focus:` / `changes:` / `validation:`
- **Use when:** teaching a self-improvement pass — forces enumerating problems **before** rewriting (code-review fix loops, UX iteration); `annotation-cycle` for multi-round tracked refinement.
- **Avoid when:** one-shot edits (pure overhead); routine self-checks — `pumps#reflection` (or a `note`) usually beats it.
- **Pairs/conflicts:** pairs `algorithm-specification` and `format` (the refinement's output); competes with the reflection pump for the same duty.
- **Best example:** `code-refinement` (p1, only example) — JS `calculate()` with a no-validation issue list → hardened version; the three-field discipline is the lesson.
- **Gotchas:** `:+2` adds nothing; late-added, no `require:` list.

### `prompt-sections#formal-proof`
- **Emits:** ` ```proof ` — `Given:` / `To Prove:` / numbered steps each with `- [justification]`, `∎`-terminated
- **Use when:** forcing step-justified correctness arguments (algorithm termination, access-control invariants) — kills "it's fine because" hand-waving; auditor/verifier agents.
- **Avoid when:** routine explanation (invites fake formality); nearly every production agent never needs it.
- **Pairs/conflicts:** pairs `symbolic-logic` (inference rules) and `alg` (proving the algorithm).
- **Best example:** `direct-proof` — its **only** example, at priority 2, so `:+1` shows nothing. Fetch with `example_priority: 2`.
- **Gotchas:** the mandatory-priority raise is a cookbook trap: a load line copied from a sibling component yields an empty demo.

### `prompt-sections#higher-order-logic`
- **Emits:** `<npl-prompt-section type="higher-order-logic">` — quantification over predicates/functions/sets, `λ`, composition `∘`, type vars `α β`
- **Use when:** constraints first-order logic cannot state: pipeline composition (`∀stage ∀input (stage(input)=Error(e) → Halt)`), capability models (`CanPerform(op) ↔ ∃p ∈ RegisteredPlugins (p.provides(op))`).
- **Avoid when:** `symbolic-logic` suffices (the 95% case); the real risk is the model treating λ-notation as decoration instead of computing it.
- **Pairs/conflicts:** pairs `symbolic-logic` (start there, escalate only on a stated limitation); overlaps it without documented switching rules.
- **Best example:** `hol-behavioral-instruction` (p1) — Sanitize→Validate→Normalize→Transform with a halt-on-error rule, run as a numbered trace; `complex-hol` (p2) is Int↔String isomorphism — proof of cleverness, not practical.
- **Gotchas:** the heaviest academic element in the section; absent from its category's `covers:` list.

### `prompt-sections#symbolic-latex`
- **Emits:** `<npl-prompt-section type="symbolic-latex">` — `Score = α·TF-IDF + β·Freshness + γ·Authority`, piecewise decisions via `\begin{cases}`
- **Use when:** weighted ranking, threshold ladders, metric definitions — pins numeric semantics a paragraph of prose only approximates; models **compute** the formula (the example threads show exact arithmetic).
- **Avoid when:** trivial arithmetic; models shaky on LaTeX; when numbers drift, bound it in a `note` with a tolerance.
- **Pairs/conflicts:** pairs `symbolic-logic` (cases ≈ rules), `format` (reporting layout), `alg`.
- **Best example:** `complex-latex` (p2) — piecewise `grade(s)` with `Passing = {s ∈ Scores : grade(s) ≠ F}` applied to five scores; `latex-behavioral-instruction` (p1) ranks TF-IDF to B(0.75) > A(0.72) > C(0.65).
- **Gotchas:** backslashes and braces survive tokenization badly on some models — probe the target model before shipping a LaTeX-heavy definition.

## Section verdict

**Always know:** `example` (few-shot + "Apply to:"), `note` (`🎯` enforcement), `format` (slot-pinned output), `diagram` (FSM-as-behavior), `alg`/`alg-pseudo` (policy-as-program with refusal and early-return branches).
**Niche, load on demand:** `higher-order-logic`, `formal-proof`, `algorithm-specification` (only for the `alg-<language>`/`alg-flowchart` variants), `iterative-annotation` (reflection usually wins), `artifact` (only against artifact-aware frontends).
**Structural ambiguity to resolve in every agent:** three brace dialects; two algorithm encodings (tagged `alg`/`alg-pseudo` vs fenced ` ```alg `); `artifact`'s syntax contradicting its examples; `symbolic-logic` → `type="logic"`.
**Catalog housekeeping (why some demos look missing):** late-added components (`handlebars-instructions`, `algorithm-specification`, `iterative-annotation`, `formal-proof`) lack `require:` lists and use Title-Case `title:` fields; `covers:` lists skip 6 of 16 components; category-level combined examples (with `covers:`) are not individually addressable — they ride a whole-section load.

## See also

[syntax.md](syntax.md) (the deps above) · [declarations-special.md](declarations-special.md) (`named-template`, `secure-prompt` vs `note`) · [pumps.md](pumps.md) (`reflection` vs `iterative-annotation`) · [directives.md](directives.md) (inline shape pins vs section-level) · [../catalog-defects.md](../catalog-defects.md) · [../cookbooks/workflow-policy.md](../cookbooks/workflow-policy.md) · [../cookbooks/extraction-structured-output.md](../cookbooks/extraction-structured-output.md) · overlap check: prompt-engineer skill, `references/npl/npl-syntax-reference.md` § 5
