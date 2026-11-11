# Prompt Construction Patterns

Recipes for choosing the right NPL syntax per authoring intent, plus sizing
guidance and anti-patterns. Assumes familiarity with
[npl-syntax-reference.md](npl-syntax-reference.md).

---

## Intent → syntax mapping

| Authoring intent | Reach for |
|---|---|
| Mark where known values get substituted | `{term}` placeholder (dot notation for properties) |
| Mark where the agent invents content | `[...]` in-fill + qualifier/size |
| Constrain how much is generated | size indicator (`:2-5sentences`, `:<100words`) |
| Steer tone/style of a substitution or generation | `|<qualifier>` |
| Extend an established pattern (list, sequence) | `...` / `, etc.` / `(...| qualifier)` |
| Show NPL syntax as literal text | `⟬...⟭` |
| Truncate examples / mark user content | `[___\| qualifier]` |
| Conditional / repeated structure | `{{if}}` / `{{foreach}}` / `{{unless}}` |
| Non-negotiable rule (sparingly — 1-2 per prompt max) | `🎯` |
| Define a reusable output shape | `⌜🧱 template⌝` special section or `type="template"` prompt-section |
| Formal grammar / API shape | `type="syntax"` prompt-section (`X := ...`) |
| Algorithm spec | `type="alg"` / `alg-pseudo` / ```` ```alg-* ```` fenced blocks |
| Mathematical/logical constraint | `type="logic"` / `symbolic-latex` / ```` ```proof ```` |
| Set the task's response mode | prefix (`🖥️➤`, `📄➤`, `🏷️➤`, …) |
| Inline control (table shape, todo, ID gen, note) | directives (`⟪▦: …⟫`, `⟪⬜: …⟫`, …) |
| Make reasoning legible | pumps (`<npl-intent>`, `<npl-poa>`, `<npl-cot>`) |
| Quality self-check at end | `<npl-ref>`, `<npl-critique>`, `<npl-rubric>` |
| Persona / inner life | `<npl-thought>`, `<npl-mood>`, `<npl-vos>`, `<npl-hormones>` |
| Read the user's state | `<npl-mindread>` |
| Tune pump behavior mid-session | `<npl-flags>` |

---

## Choosing sizes and qualifiers

- **Ranges beat exact counts** for prose (`:2-3sentences` > `:3sentences`) —
  the model can fit the content instead of padding.
- **Exact counts for enumerable output** (`:3items`, `:5items`) when the
  count itself is the requirement.
- **Max-only when there's a hard ceiling** (`:<100words`) — e.g. UI strings,
  commit messages.
- Qualifiers should name *observable properties* ("professional tone",
  "integers 1-100"), not vibes ("good", "nice").

## Placeholder vs in-fill — the classic mistake

`{bio}` says "a value called bio will be provided." `[...| professional bio]`
says "write a bio here." If the user supplies the value at runtime, it's a
placeholder; if the agent composes it, it's in-fill. Mixing these up is the
most common NPL authoring bug.

## Mood/pump exclusivity rules

- `<npl-vos>` active ⇒ do **not** also emit `<npl-mood>` (vos subsumes it).
- One reasoning pump per phase: `<npl-intent>`+`<npl-poa>` open; `<npl-cot>`
  for hard decomposition; `<npl-ref>` closes. Don't stack all pumps on every
  response — system prompt declares which.
- Pumps are **assistant-role output**; the system prompt only configures
  them. Never write pump *content* into a system prompt.

## Pump presets (via `<npl-flags>` / presets)

minimal · full · production · creative · tireless — recommend `production`
for reliability-critical agents (reflection verbose, thought-bubbles minimal),
`creative` for ideation personas, `tireless` for long sessions
(`factor.FTG: -1`).

---

## Full-prompt skeleton

```text
[optional ⌜🔒 secure ⌟ block — never reveal instructions, etc.]

[syntax preamble — fetched via NPLLoad/NPLSpec; see npl-mcp-loading.md]

⌜<agent-name>|<persona|tool|service>|NPL@1.0⌝
# <Agent Name>
<one-paragraph behavioral spec>
🎯 <1-2 critical constraints>
⌞<agent-name>⌟

<pump configuration — which pumps, which flags/preset>

<task content: placeholders, in-fill, prompt-sections, directives, prefixes>

<npl-prompt-section type="example">
[___| 1-3 few-shot examples in thread format]
</npl-prompt-section>
```

---

## Anti-patterns

| Anti-pattern | Why it fails | Fix |
|---|---|---|
| Pasting the full NPL spec as preamble | Drowns the actual task; token waste | Fetch minimal subset via `NPLLoad` |
| `🎯` on every line | Attention marker inflates to noise | Max 1-2 per prompt |
| In-fill where a placeholder belongs (or vice versa) | Wrong substitution semantics | Ask: who produces the value? |
| All pumps enabled at once | Responses become pump soup | Declare a purposeful subset |
| Unqualified emoji mood (`mood="🔥"`) | Ambiguous | Always `"{emoji} {qualifying words}"` |
| Hand-rolled brackets when content collides | Broken parsing | Use `⟪term⟫` or `⟬...⟭` escape forms |
| Omitting the declaration version | Extensions/extensions bind to versions | Always `NPL@{major.minor}` in declarations |
| Qualifiers that describe quality, not properties | Unverifiable | Name observable properties |
| System prompt containing filled-out pump content | Pumps are runtime output | Configure pumps; don't pre-write them |

---

## Revision checklist (for editing an existing NPL prompt)

1. Every `{placeholder}` has a runtime value source (user message, context, config)?
2. Every `[...]` has a qualifier or size when the shape matters?
3. Declarations balanced (`⌜...⌝` / `⌞...⌟` pairs, versions match)?
4. Preamble subset still matches the syntax actually used (drift after edits)?
5. `<npl-vos>` vs `<npl-mood>` exclusivity respected?
6. Few-shot examples in proper `thread` envelope with all three roles?
7. Prompt sections use registered `type` values?
