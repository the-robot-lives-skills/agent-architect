# `syntax` — element reference

What this is: the marker vocabulary every other NPL section assumes — substitution, generation, emphasis, escape, and the container tag. Read it when you are choosing how an agent expresses slots ("the user's name goes here", "generate two sentences here"), when a load line in another file points here, or when you are deciding whether a prompt needs `🎯` or just a sentence. Most agents only ever need five of these eleven; the rest exist to be disambiguated from those five.

Load grammar: `NPLLoad("syntax#placeholder")` (author study — prose, syntax, example **titles** only), `NPLSpec(components=[{spec: "syntax:placeholder", example_priority: 2}])` (runtime payload — example **bodies** render at priority ≤ N). Component ids are all priority 0, so a plain `NPLLoad("syntax")` shows example titles and nothing else; always publish a `:+1`/`:+2` form when you want a demo listed.

## Summary

| load id | one-liner | tier |
|---|---|---|
| `syntax#placeholder` | substitute a known value: `{user.name}`, `⟪term⟫`, `{x\|hint}` | core |
| `syntax#in-fill` | generate content: `[...:2-3sentences\| tone]` | core |
| `syntax#qualifier` | pipe-appended constraint on another marker (`\| formal tone`) | core |
| `syntax#size-indicator` | colon-appended length limit (`:3items`, `:2-5paragraphs`) | core |
| `syntax#prompt-section` | the `<npl-{type}>` / fenced container vocabulary | core |
| `syntax#attention` | `🎯` marks a non-negotiable instruction | situational |
| `syntax#omission` | `[___]` = content exists but was left out of the sample | situational |
| `syntax#highlight` | backtick emphasis on a term under discussion | niche |
| `syntax#infer` | `red, blue, ...` = continue the established pattern | niche |
| `syntax#literal-string` | `⟬…⟭` force exact output text | niche (escape emergencies) |
| `syntax#conditional-logic` | `{{if}} / {{foreach}} / {{unless}}` inside prompt bodies | niche (template agents) |

## Components

### `syntax#placeholder`
- **Emits/syntax:** `{term}` · `{}` (inferred) · `<term>` (formal specs) · `⟪term⟫` (when brackets conflict) · `{term|<qualifier>}` · `{term:<constraint>}`
- **Use when:** any templated agent I/O — user data, config values, per-run parameters. Dot-notation `{user.name}` is the workhorse.
- **Avoid when:** content must be *generated*, not substituted (that is `syntax#in-fill`); `<term>` collides with HTML/XML and with `npl-*` tags, so prefer braces outside syntax-definition blocks.
- **Pairs/conflicts:** pairs `syntax#qualifier`, `syntax#size-indicator` (via `:`), `syntax#conditional-logic`, `syntax#literal-string`; conflicts with HTML/XML false positives and with Handlebars `{{…}}` (which NPL reuses for conditional-logic).
- **Best example:** `multi-style-placeholder` (p2; body at `example_priority: 2`) — all four delimiter styles resolving inside one JSON template, including `{}` → `null`.
- **Gotchas:** four delimiters mean four ways to be wrong; `⟪ ⟫` is the escape hatch when `⟪…⟫` content contains braces.

### `syntax#in-fill`
- **Emits/syntax:** `[...]` · `[...:<size>]` · `[...|<qualifier>]` · `[...:<size>|<qualifier>]`
- **Use when:** prompting free-form slots — summaries, bios, recommendations — with size and tone control inline. The single most useful generation pattern in the catalog.
- **Avoid when:** the value comes from the caller (placeholder), or you are continuing an established list (infer). `...` inside prose risks false reads.
- **Pairs/conflicts:** pairs `syntax#qualifier` + `syntax#size-indicator` (both in its `require`); sibling confusion with placeholder/omission/infer.
- **Best example:** `in-fill-vs-placeholder` (p1) — the clearest teaching demo in the section; `sequential-in-fill` (p1) shows multi-slot sequencing; `in-fill-template` worth a `:+2`.
- **Gotchas:** load with `syntax#in-fill:+1`; the combined killer form is `[...:100-150words| formal tone, no jargon]`.

### `syntax#qualifier`
- **Emits/syntax:** `|<qualifier>` — e.g. `[...| formal tone]`, `{association| first word that comes to mind}`
- **Use when:** any in-fill/placeholder needing tone, format, count, or selection guidance; chains comma-separated constraints (`catchy, include benefit, under 10 words`).
- **Avoid when:** standalone (it needs a parent marker), or when it duplicates a global output-format block.
- **Pairs/conflicts:** the universal modifier — accepted by placeholder, in-fill, size-indicator, infer, omission; conflicts with nothing.
- **Best example:** `nested-qualifier` (p2) — chained multi-constraint qualifiers; `basic-qualifier` (p1) is the cleanest intro.
- **Gotchas:** `pumps#reflection`-style notes aside, this is the component `note`/`omission` sections hard-depend on; loading prompt-sections without it leaves `[…|…]` undefined for the model.

### `syntax#size-indicator`
- **Emits/syntax:** `:<count><type>` (`:3items`) · `:<range><type>` (`:2-5paragraphs`) · `:<{max}<type>` (`:<100words`)
- **Use when:** token discipline in generated slots — exec summaries, haikus, bounded lists. Types: words, sentences, paragraphs, pages, lines, items, characters, stanzas, verses, custom.
- **Avoid when:** the slot already has an exact format spec (a `<npl-prompt-section type="format">` layout) — two length contracts confuse; avoid ranges where determinism is required.
- **Pairs/conflicts:** pairs in-fill + qualifier (`[...:100-150words| formal tone]`); no real conflicts.
- **Best example:** `size-with-qualifier` (p2) — three differently-sized, differently-toned slots in one report template.
- **Gotchas:** the third form's leading `<` in `:<{max}<type>` is a template marker, not a literal — write `:<100words`.

### `syntax#attention`
- **Emits/syntax:** `🎯 <instruction>`
- **Use when:** hard requirements inside otherwise-soft prompts — security musts, mandatory output sections (`🎯 Always include contact information`).
- **Avoid when:** everything is marked critical (its own description says use sparingly); stacked `🎯` lines dilute each other.
- **Pairs/conflicts:** pairs system prompts and the `note` prompt-section (which `require`s it); overlaps the `directives` section (an instruction with force) — pick one home per rule.
- **Best example:** `multi-attention` (p2) — three stacked `🎯` constraints enforced in generated code.
- **Gotchas:** its catalog `require:` list names the qualifier component, but no example uses one — treat `require:` entries as unreliable auto-generated metadata; NPLLoad will not load deps either way.

### `syntax#omission`
- **Emits/syntax:** `[___]` · `[___| <qualifier>]`
- **Use when:** abbreviating large payloads/logs inside few-shot examples while telling the model "don't hallucinate this part back"; token-saving in-doc structure sketches.
- **Avoid when:** the model should *generate* that spot (in-fill) or it is a real substitution (placeholder).
- **Pairs/conflicts:** pairs `syntax#prompt-section` (in its `require`) and qualifier; visually one glyph from in-fill (`[___` vs `[...`) — the classic model confusion.
- **Best example:** `omission-vs-in-fill` (p1) — the disambiguation the marker exists for.
- **Gotchas:** load `syntax#omission:+1`; every `prompt-sections` content component depends on this plus `syntax#qualifier`, so an agent loaded with `[___|…]` examples needs both or the annotation is noise.

### `syntax#highlight`
- **Emits/syntax:** `` `<term>` `` (double backtick = escaped literal)
- **Use when:** pinning the subject of a definition/comparison prompt (`Compare \`mutex\` vs \`semaphore\``).
- **Avoid when:** the prompt contains real code or Markdown — the catalog's own detection lists code blocks as false positives; emphasis is soft, use `syntax#attention` for a hard directive.
- **Pairs/conflicts:** prose prompts; `attention` is the stronger sibling; semantic collision with Markdown code spans is acknowledged in the entry.
- **Best example:** `multi-highlight-compare` (p2).
- **Gotchas:** its `require:` list names the placeholder component, but no example uses one; its p1 examples are trivial one-liners, so plain `syntax#highlight` (no `:+N`) is usually enough.

### `syntax#infer`
- **Emits/syntax:** `red, blue, ...` · `, etc.` · `, and so on` · `(...| <qualifier>)` / `(etc.| <qualifier>)`
- **Use when:** cheap few-shot elicitation — give the head of a pattern (HTTP methods, number series) and let the model complete; the guided variant steers *which* completions.
- **Avoid when:** nothing precedes it to continue (in-fill); prose ellipses make detection contextual and fragile.
- **Pairs/conflicts:** pairs qualifier and lists; conflicts conceptually with in-fill (generation vs completion).
- **Best example:** `qualified-infer` (p2) — parenthesized guided inference across three language lists.
- **Gotchas:** the example name collides with a syntax-variant name (harmless for loading, confusing when cross-referencing); niche — most agents never use it.

### `syntax#literal-string`
- **Emits/syntax:** `⟬<text>⟭` (U+27EC / U+27ED tortoise-shell brackets; wrapper consumed, never printed)
- **Use when:** output must contain raw NPL syntax, braces, backslashes, or arbitrary punctuation (`⟬{user.name}⟭`, `⟬C:\Users\name\file.txt⟭`); documenting NPL itself.
- **Avoid when:** plain text has no conflicting markers — pure noise.
- **Pairs/conflicts:** needs nothing (the only component with an empty `require` — that independence holds); deliberately unambiguous, conflicts with nothing.
- **Best example:** `literal-special-chars` (p2) — three escape classes in one thread.
- **Gotchas:** the rare Unicode may round-trip badly on some tokenizers — the one syntax marker worth testing per target model; load `:+2`, or `:+1` for the two minimal demos.

### `syntax#conditional-logic`
- **Emits/syntax:** `{{if <c>}}[___]{{else}}[___]{{/if}}` · `{{foreach <coll> as <item>}}[___]{{/foreach}}` · `{{unless <c>}}[___]{{/unless}}`, with `@first` / `@last` / `@index`
- **Use when:** template-driven agents (reports, emails) whose sections appear only with data; join-style formatting (`{{if not @last}}, {{else}}.{{/if}}`).
- **Avoid when:** the agent is not a substitution template (most conversational agents) — the model must *interpret* these, and a real template engine may double-process.
- **Pairs/conflicts:** pairs placeholder (conditions read `{a.b}` values), in-fill and omission (block bodies); conflicts with external template engines; collides with the single-brace `template` prompt-section dialect.
- **Best example:** `nested-conditionals` (p2); `conditional-output-format` (p2) covers unless + if + foreach together.
- **Gotchas:** `@index` is documented but never exemplified; brace-dialect rule — pick one dialect per agent (see [prompt-sections.md](prompt-sections.md)).

### `syntax#prompt-section`
- **Emits/syntax:** `<npl-{type}>…</npl-{type}>` with types example, note, diagram, syntax, format, template, alg, logic · fenced variant ` ```npl-note … ``` `
- **Use when:** structuring a system prompt into semantic zones — few-shots, output specs, formal grammars. The primary scaffold for complex agent definitions.
- **Avoid when:** a plain Markdown header suffices and the type adds no semantics; avoid heavy nesting with conditional blocks (works, but doubles parsing load).
- **Pairs/conflicts:** pairs omission + qualifier (in its `require`); everything else renders inside these containers; **overlaps the `prompt-sections` catalog section** — this component is the *syntax* of the containers, whose *content conventions* load from `prompt-sections#*-prompt-section`.
- **Best example:** the category-level `containers-combined` (renders only on a whole-section `NPLLoad("syntax")` / `NPLSpec` of the section) — the only example using real tags (`<npl-syntax>`, `<npl-example>`, `<npl-note>`). <!-- npl-lint:ignore -->
- **Gotchas:** its own p2 examples `multi-section-types` and `nested-content-in-section` are **broken** — literal `<npl-{type}>` leaked unsubstituted into the thread bodies and the labels repeat it 3×. Load `syntax#prompt-section:+1` and skip those; re-teach from `containers-combined`. The backtick-container variant has no backing load id.

## Dead / don't do this

- Legacy CLI grammar `npl-load c "pumps.cot,…"` is dead <!-- npl-lint:ignore --> — the live tools are `NPLLoad` (`#`, `:+N`, `-`) and `NPLSpec` (`:`). Never ship a load block in the old form. Alias ids (`cot` → `chain-of-thought`, …) resolve only on ≥ wave-1 servers; canonical ids work everywhere.

## Section verdict

**Always know:** `in-fill` + `qualifier` + `size-indicator` (the generation trio — `[...:2-3sentences| tone, content]`), `placeholder` (substitution side, four delimiters), `prompt-section` (the container vocabulary).
**Load on demand:** `highlight`, `infer`, `literal-string`, `conditional-logic`, `omission` — mostly they exist so the agent can tell them apart from the big five.
**Defects to route around:** broken `prompt-section` p2 examples; bogus `require:` metadata on `highlight` and `attention`; `@index` unexemplified; example names colliding with syntax-variant names; `syntax#prompt-section` duplicating ground also held by the `prompt-sections` section. Workarounds live in [../catalog-defects.md](../catalog-defects.md).
**Note for the skill:** every component is priority 0 with example bodies at p1/p2, so skill demos must always show the `:+1`/`:+2` forms — a bare load reads as broken progressive disclosure.

## See also

[prompt-sections.md](prompt-sections.md) (the container types in full) · [pumps.md](pumps.md) (`🎯` vs pump blocks) · [directives.md](directives.md) (inline imperatives vs `attention`) · [../loader-mechanics.md](../loader-mechanics.md) (grammar + live id registry) · [../agent-anatomy.md](../agent-anatomy.md) · [../../scripts/check-npl-ids.py](../../scripts/check-npl-ids.py) · overlap check before duplicating: prompt-engineer skill, `references/npl/npl-syntax-reference.md`
