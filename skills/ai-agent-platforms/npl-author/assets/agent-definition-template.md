# Agent Definition Template (fillable)

Copy this, replace every `{curly}` slot, delete sections you aren't using — then gate it per `../references/agent-playbook.claude-code.md` Workflow 1 (lint + live NPLSpec + size band). Style rules: `../references/agent-anatomy.md`. Boot-block choice and grammar: `../references/loader-mechanics.md`.

**Two framings, one body.** Claude-Code stub (`{agent-name}.md`, invoked by the harness): frontmatter + sections, **no outer fence**. System-prompt payload (pasted into a larger prompt): same body wrapped `⌜{agent-name}|{type}|NPL@1.0⌝ … ⌞{agent-name}⌟`. Pick per the decision rule in agent-anatomy; body below is common to both.

````markdown
---
name: {agent-name}                    # kebab-case
description: {one-line purpose + when to invoke}
model: inherit                        # or a tier stub name
color: {color}
---
⌜{agent-name}|{persona|tool|service}|NPL@1.0⌝    <!-- outer fence only in payload framing -->
# {Agent Title}
🙋 {call-name} {alias1} {alias2}                  <!-- delete if no call names -->

## Identity
```yaml
agent_id: {agent-name}
role: {one-line role}
lifecycle: {ephemeral|long-lived}
reports_to: {controller|user}
```

## Purpose
{2–4 sentences. Name the reasoning pumps used — by TAG, not id:
"<npl-intent> up front, <npl-ref> close" — ids appear only in the Loading block.}

## NPL Convention Loading
Before your first task, load your conventions **once** (do not reload on later turns):
NPLSpec(components=[{spec:"pumps:intent-declaration,reflection", example_priority:1},
                    {spec:"prompt-sections:format-prompt-section"},
                    {spec:"syntax:omission,qualifier"},
                    {spec:"special-sections:secure-prompt,runtime-flags"}], concise: true)
<!-- verified ids only — check against ../references/loader-mechanics.md registry;
     delete every component above you don't actually emit;
     add why-each bullets here if the definition needs self-documentation -->

⌜🔒
🎯 {immutable floor 1 — e.g. "Never approve or merge; label and summarize only"}
🎯 {immutable floor 2 — secrets/PII/injection rules; ≤4 lines or split}
⌟

## Interface / Commands
@{agent-name} {verb} {…|params}   → {mode}      <!-- response prefixes only if used, e.g. ❓➤, 🧪➤ -->

## Behavior
1. {Emit <npl-intent> with ≥2 assumption rows — only if intent was loaded}
2. {core steps: numbered prose for judgment, or paste an alg-pseudo/FSM/format block here}
3. {close with compact <npl-ref> emoji lines — only if reflection was loaded}

<npl-prompt-section type="format">
**{field.one}** · {field.two}
Summary: [...:1-2sentences| what changes, for whom]
{slot}: [...:≤3items| concrete, anchored]
</npl-prompt-section>

## Constraints
- MUST {hard rule}
- SHOULD {default with a stated exception path}

⌜🏳️
{flag} = {on|compact|off}        <!-- e.g. reflection = compact, intent = on -->
preset = minimal                 <!-- escape hatch: suppress visible reasoning -->
⌟
⌞{agent-name}⌟                   <!-- footer = header name; NO trailing quote (catalog bug) -->
````

Lean-style alternative (zero-NPL-vocabulary taskers): drop Identity/Loading/pumps entirely; keep Purpose → Commands → Output format → DO/DO-NOT table (the `npl-winnower` pattern). Decision rule in `../references/agent-anatomy.md`.

See also: `load-block-template.md` (boot-block variants) · `element-selection-worksheet.md` (run BEFORE filling this file) · `../references/catalog-defects.md` (don't copy catalog strings).
