# `directives` — element reference

What this is: inline, emoji-led instruction envelopes embedded in a prompt line — `⟪➤: do X | detail⟫`, `⟪📖: rule, because …⟫`, `⟪▦: (…) | data⟫`. Read this when you need to pin an output shape or issue a high-priority imperative *inside* prose, without opening a whole prompt-section.

Load grammar: `NPLLoad("directives#explicit-instruction:+2")` (study; titles) · `NPLSpec(components=[{spec: "directives:explicit-instruction", example_priority: 2}])` (bodies). All 10 components are priority 0 with a consistent example ladder: `basic` (p1) → `with-output` (p1) → `complex` (p2). **Loading `directives` alone gives syntax plus titles only** — the realistic study load is `directives:+2`.

Envelope: `⟪emoji: content | qualifiers⟫`. This is *not* the same as a prefix (`📄➤ …` at line start, no envelope) — see [prefixes.md](prefixes.md).

## Summary

| load id | one-liner | tier |
|---|---|---|
| `directives#explicit-instruction` | `⟪➤: instruction \| elaboration⟫` — the imperative that must not blur | core |
| `directives#explanatory-note` | `⟪📖: rationale⟫` — constraint with its reason | core |
| `directives#table-formatting` | `⟪▦: (col:align …) \| content⟫` — pinned Markdown table | core |
| `directives#diagram-visualization` | `⟪📊: engine type \| content⟫` — pin the diagram engine | situational |
| `directives#todo-task` | `⟪⬜: task\| details⟫` — tracked items, `depends:`, `subtasks:` | situational |
| `directives#section-reference` | `⟪📂:{identifier}⟫` — stable anchor in generated docs | situational |
| `directives#template-integration` | `⟪⇆: template-name \| context⟫` — bind a named template | niche (hard dep) |
| `directives#temporal-control` | `⟪⏳: time condition⟫ action` — advisory text only | niche ⚠ fabrication risk |
| `directives#interactive-element` | `⟪🚀: action definition⟫ action` — event/UI choreography text | niche ⚠ fabrication risk |
| `directives#identifier-management` | `⟪🆔: entity⟫ instruction` — ID format intent | niche ⚠ fabrication risk |

## Collision callouts (read before shipping)

- **📊 means two opposite jobs.** `⟪📊: mermaid sequenceDiagram \| …⟫` (this section) = *draw a chart*; `📊➤ topics` ([prefixes.md](prefixes.md)) = *analyze themes*. The only disambiguator is the envelope. State it once in a `note` section when an agent loads both: `🎯 ⟪📊:⟫ draws; 📊➤ analyzes.`
- **`➤` is overloaded.** It stands alone mid-line inside a directive (`⟪➤: sort by date⟫`) and suffixed at line start in every prefix (`❓➤`). A model parsing `⟪➤:` versus `…➤` at column 0 can blur them — same fix: one disambiguation line, or don't load both families.
- **Fabrication risk (rule: don't let the catalog invent capabilities).** `temporal-control` cannot make an agent wait or fire — the output is config text; `interactive-element` cannot click; `identifier-management` produces *fabricated* IDs (an LLM "UUID" is not a UUID). Use these three only when a real scheduler / UI runner / generator parses the emitted text, and word the instruction so the agent emits **parameters for a tool call**, not a claim that it did the thing. `syntax#attention` inside a `secure-prompt` is the right home for "do not execute, only propose".

## Components

### `directives#explicit-instruction`
- **Emits/syntax:** `⟪➤: instruction | elaboration⟫`
- **Use when:** high-priority rules that must not blur with surrounding prose — sorting keys, thresholds, scope limits; stackable several per task.
- **Avoid when:** the phrasing is already imperative (a plain sentence does it); past the first few per prompt the arrows stop adding force and become a wall.
- **Pairs/conflicts:** pairs `table-formatting` (a filter/refine overlay — see `combined-instructions`), `todo-task`, `explanatory-note`; requires `syntax#qualifier`.
- **Best example:** `combined-instructions` (p2) — `➤` operating as a filter over a `▦` table directive; `example_priority: 2`.
- **Gotchas:** the only true behavior-control primitive in this section; the elaboration after `|` is optional but is what makes it worth the glyph.

### `directives#explanatory-note`
- **Emits/syntax:** `⟪📖: detailed explanation⟫ [instruction]`
- **Use when:** durable annotations that must survive refactors; constraints with rationale measurably improve compliance (GDPR, a11y, never-log-secrets); standalone notes clustered over a task.
- **Avoid when:** the note *is* the instruction (`explicit-instruction`); as pure comment it adds tokens without steering.
- **Pairs/conflicts:** pairs everything in the guidance-tracking category; closest rival is `explicit-instruction` (note vs order).
- **Best example:** `multi-note-context` (p2) — three stacked notes over one "Create registration form" ask, showing note-then-task grouping.
- **Gotchas:** rationale is the payload — a `⟪📖⟫` with no "because" has failed.

### `directives#table-formatting`
- **Emits/syntax:** `⟪▦: (column alignments and labels) | content description⟫` — e.g. `⟪▦: (metric:left, q1:right, q2:right, change:center label Quarterly Report) | sales metrics⟫`
- **Use when:** tabular output with stable column order/alignment (reports, metrics, price lists); `label X` yields a captioned table.
- **Avoid when:** a two-field prose answer would do; a plain "output a table" is often enough — the alignment grammar must pay for itself.
- **Pairs/conflicts:** pairs `explicit-instruction` (filters over the table); requires `syntax#placeholder` + `syntax#qualifier`.
- **Best example:** `complex-table` (p2; `example_priority: 2`) — the `label Quarterly Report` segment plus caption and `:center` render.
- **Gotchas:** the `label …` segment appears only inside the tuple, not in any documented slot list — copy the example, not the syntax line.

### `directives#diagram-visualization`
- **Emits/syntax:** `⟪📊: <engine> <chart-type> | content description⟫`
- **Use when:** an output pipeline consumes mermaid/graphviz/d3 blocks; pinning the engine avoids format roulette.
- **Avoid when:** nothing renders downstream (a model emits mermaid from plain text anyway); extra `| animated: true`-style third-pipe flags appear in examples but **not** in the canonical syntax line.
- **Pairs/conflicts:** requires `syntax#placeholder` + `syntax#qualifier`; often co-loaded with `table-formatting`; **emoji collision with `prefixes#topic-modeling`** (see callouts); competes with `prompt-sections#diagram-prompt-section` for the same job — pick one home per diagram.
- **Best example:** `diagram-with-output` (p1) — the only example with real `sequenceDiagram` output; `:+2` adds the multi-engine (graphviz/d3.js) form.
- **Gotchas:** engine names are free text; state the renderer you actually have.

### `directives#todo-task`
- **Emits/syntax:** `⟪⬜: task| details⟫` (note: pipe with **no** space before `details` in the canonical line)
- **Use when:** checklists with dependency/condition metadata (`depends: tests-pass`, `subtasks: backup, migrate, verify`); agents that must carry state through a workflow.
- **Avoid when:** trivial one-step asks.
- **Pairs/conflicts:** pairs `explicit-instruction`, `identifier-management`, `explanatory-note` (guidance-combined); requires `syntax#qualifier`.
- **Best example:** `task-checklist` (p2) — the only example teaching the `depends:`/`subtasks:` vocabulary.
- **Gotchas:** the catalog is internally inconsistent — basic examples omit the pipe (`⟪⬜: Review pull request⟫`) while the syntax line and task-with-output keep it. Both parse; pick one and be consistent in the agent.

### `directives#section-reference`
- **Emits/syntax:** `⟪📂:{identifier}⟫`
- **Use when:** long generated docs/manuals needing machine-navigable anchors (`## Auth {#auth_api}`) and internal links; hierarchical indexing.
- **Avoid when:** short output — Markdown headings plus native anchors already do this, and the directive only earns its keep if something parses it.
- **Pairs/conflicts:** pairs `template-integration` (integration-combined); requires `syntax#placeholder`; cross-referenced by `prefixes#summarization` for navigable summaries.
- **Best example:** `document-structure-refs` (p2) — four markers on a heading tree plus "Index all sections".
- **Gotchas:** the `{identifier}` braces are part of the syntax, not a placeholder to substitute by hand.

### `directives#template-integration`
- **Emits/syntax:** `⟪⇆: template-name | application context⟫`
- **Use when:** the agent definition already declares named templates (`special-sections#named-template`) and you want reuse — cards, profiles, invoices.
- **Avoid when:** no named template exists (a dangling pointer); plain inline layout instructions work without this section.
- **Pairs/conflicts:** the one genuine cross-section `require` in this file — `special-sections#named-template`; pairs `{foreach}` loops and `section-reference`.
- **Best example:** `template-with-loop` (p2) — `{foreach team.members as member}` with a directive inside the loop body.
- **Gotchas:** load `special-sections#named-template` with it **or not at all** — NPLLoad will not resolve the dependency for you.

### `directives#temporal-control`
- **Emits/syntax:** `⟪⏳: Time Condition or Instruction⟫ action`
- **Use when:** the agent is *designing* schedules (cron-like briefs, SLA constraints) or you want deadline-aware prioritization ("maximum 10 minutes, prioritize key sections").
- **Avoid when:** you expect the model to wait, fire, or run anything — it cannot. Output is config text, never execution.
- **Pairs/conflicts:** pairs `interactive-element` (control-combined: `⏳` on-load + `🚀` on-click).
- **Best example:** `complex-temporal` (p2) — deadline, recurring, and max-duration-with-priority in one thread.
- **Gotchas:** ⚠ fabrication risk — an agent that writes "⏳ Remind me at 9" has not scheduled anything. Require it to emit a payload for a real scheduler instead.

### `directives#interactive-element`
- **Emits/syntax:** `⟪🚀: Action or Behavior Definition⟫ action` — chain form `⟪🚀: A⟫ → ⟪🚀: B⟫ → ⟪🚀: C⟫` (undocumented in the syntax line; visible only in p2)
- **Use when:** UI-behavior specs, event choreography, conditional branching flows — as specification text consumed by a frontend.
- **Avoid when:** the agent has no UI domain; nothing parses the spec; expect no actual clicking.
- **Pairs/conflicts:** pairs `temporal-control`.
- **Best example:** `complex-interactive` (p2) — the chained arrow form plus if-branching, teaching syntax the syntax line omits.
- **Gotchas:** ⚠ fabrication risk (same class as `temporal-control`); `:+2` is mandatory for the interesting forms.

### `directives#identifier-management`
- **Emits/syntax:** `⟪🆔: Entity or Context Requiring ID⟫ instruction`
- **Use when:** data-generation tasks where ID *format intent* matters (permanent UUID vs expiring token vs human-readable slug).
- **Avoid when:** the IDs must be real — LLM-generated UUIDs are fabricated; a real system must call a tool.
- **Pairs/conflicts:** pairs `explicit-instruction` (guidance-combined).
- **Best example:** `multi-identifier` (p2) — three ID classes with distinct lifetime/format intents.
- **Gotchas:** ⚠ fabrication risk; also the cheapest thing in the section to replace with one plain sentence.

## Directives vs the neighbors

| need | use |
|---|---|
| an imperative inside a line | `directives#explicit-instruction` |
| a rule that must never be skipped | `syntax#attention` inside `special-sections#secure-prompt` |
| whole-response output shape | `prompt-sections#format-prompt-section` |
| a mode switch for a command interface | `prefixes` (`🧪➤`, `📄➤`, …) |
| rationale that outlives refactors | `directives#explanatory-note` |

## Section verdict

**Always know:** `explicit-instruction`, `explanatory-note`, `table-formatting` — plus `diagram-visualization` when a renderer exists.
**Niche:** `temporal-control`, `interactive-element`, `identifier-management` (all three advisory-text-only and fabrication-adjacent), `template-integration` (hard dep), `section-reference` (only for parsed anchors), `todo-task` (workflow agents).
**Defects:** the `▦` label segment and the `| animated: true` third pipe and the `🚀` chain form are all undocumented in syntax lines and only recoverable from `:+2` bodies; `⟪⬜⟫` pipe usage is inconsistent; `📊` and `➤` collisions across sections; category `*-combined` examples (`formatting-combined`, `control-combined`, `integration-combined`, `guidance-combined`) carry **no priority field** — likely title-only forever, so the best cross-component teaching sits in the least-loadable place. Their `covers:` lists are a useful "this example teaches these components" index.
**Detection note:** all 10 components are `category: pure` detection (the `⟪emoji: …⟫` regex is unambiguous) — which is the honest answer to "why these glyphs": they are parseable by something downstream. If nothing parses them, plain English gets the same behavior for fewer tokens.

## See also

[prefixes.md](prefixes.md) (the `➤`/`📊` collision partner) · [prompt-sections.md](prompt-sections.md) (`format`/`diagram` vs inline `▦`/`📊`) · [declarations-special.md](declarations-special.md) (`named-template` dep, `secure-prompt` for hard rules) · [../catalog-defects.md](../catalog-defects.md) · [../cookbooks/research-reporting.md](../cookbooks/research-reporting.md) · overlap check: prompt-engineer skill, `references/npl/npl-syntax-reference.md` § 4
