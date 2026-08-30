---
name: npl-prompt-author
description: >
  Author, revise, and validate prompts written in Noizu Prompt Lingua (NPL)
  syntax, and assemble the minimal syntax preamble a target system needs to
  interpret them via the NPL MCP service. Use this skill when the user wants
  to write or structure an NPL prompt, define an NPL agent (persona, tool, or
  service), configure reasoning pumps (npl-intent, npl-cot, npl-ref),
  use NPL placeholders/in-fill/directives/prefixes, audit an existing prompt
  containing ⌜NPL@…⌝ or <npl-*> blocks, or fetch just the required NPL
  instructions using NPLLoad/NPLSpec — even if they don't say "NPL".
  Also trigger when users mention Noizu Prompt Lingua, prompt lingua,
  npl-declaration, intuition pumps, syntax preambles, or NPL@ version markers.
---

# NPL Prompt Author

Turn natural-language intent into precise NPL-syntax prompts — with
context-aware preambles that load only the syntax instructions the consuming
system actually needs.

## Overview

NPL (Noizu Prompt Lingua, NPL@1.0) is a structured prompt-engineering
framework: placeholders and in-fill for dynamic content, declarations for
agents and framework extensions, directives and prefixes for output control,
and reasoning pumps that make agent cognition legible. This skill provides:

- **Complete distilled syntax reference** — all eight section families
  (syntax, declarations, directives, prefixes, prompt-sections,
  special-sections, pumps, fences) with forms and semantics
- **MCP context-aware loading** — `NPLLoad`/`NPLSpec` usage: expression DSL,
  component terms, priorities, skip/rendered dedup, spec-block generation
- **Construction patterns** — intent→syntax mapping, sizing/qualifier
  guidance, pump exclusivity rules, full-prompt skeleton, anti-patterns
- **Audit & revision** — checklist-driven review of existing NPL prompts
- **Worked examples** — end-to-end authoring with preamble fetching

## Core Philosophy

1. **Minimal preamble** — a prompt written in NPL only works if the consuming
   system understands the syntax; load *only* the components used, never the
   full spec
2. **Substitution vs generation is sacred** — placeholders substitute known
   values; in-fill generates content; confusing them is the #1 authoring bug
3. **Pumps are runtime output** — the system prompt configures pumps; the
   agent emits them; never pre-write pump content
4. **Attention is scarce** — 🎯 markers, stacked pumps, and unqualified
   qualifiers all inflate to noise
5. **Declare versions** — declarations and extensions bind to `NPL@{major.minor}`

## When to Use This Skill

- **Authoring a new NPL prompt** — from a natural-language description of the
  desired agent or task behavior
- **Defining an NPL agent** — persona, tool, or service declarations, or
  extensions of existing agents
- **Fetching a syntax preamble** — the user needs the NPL instructions for
  specific syntax elements (via NPLLoad/NPLSpec MCP tools)
- **Auditing/revising an NPL prompt** — pasted content with NPL markers,
  malformed declarations, pump misconfigurations
- **Choosing syntax for an intent** — which placeholder form, pump, directive,
  or section type fits a given requirement

> For prompt compression, token budgets, and variant generation, see
> **prompt-optimizer** (`references/npl-compression-integration.md`).
> For embedding NPL prompts inside full skill scaffolds, see
> **skill-engineer**.

## Syntax Families at a Glance

| Family | Contains | Typical use |
|---|---|---|
| `syntax` | Placeholders, in-fill, modifiers, `{{if}}/{{foreach}}`, literals, omission | Dynamic content structure |
| `declarations` | `⌜NPL@⌝` framework + agent definitions/extensions | Agent identity, framework rules |
| `directives` | `⟪emoji: …⟫` (tables `▦`, diagrams `📊`, todos `⬜`, IDs `🆔`, …) | Inline output/behavior control |
| `prefixes` | `emoji➤` response modes (`🖥️➤` code, `📄➤` summarize, …) | Task mode declaration |
| `prompt-sections` | `<npl-prompt-section type="example|syntax|format|alg|logic|…">` | Tagged content blocks |
| `special-sections` | `⌜🔒⌟` secure, `⌜🏳️⌟` runtime flags, `⌜🧱⌟` templates, extensions | Highest-precedence control |
| `pumps` | `<npl-intent>`, `<npl-poa>`, `<npl-cot>`, `<npl-ref>`, `<npl-critique>`, `<npl-rubric>`, `<npl-mode>`, `<npl-thought>`, `<npl-mood>`, `<npl-vos>`, `<npl-mindread>`, `<npl-hormones>`, `<npl-flags>` | Legible reasoning & inner state |
| `fences` | ```` ```alg ````, ```` ```proof ````, ```` ```annotation ```` | Formal specs |

Full forms and semantics: [references/npl-syntax-reference.md](references/npl-syntax-reference.md).

## The Preamble Pattern

Every NPL system prompt has two layers — the fetched syntax preamble and your
prompt body:

```text
NPLLoad(expression: "syntax#placeholder syntax#in-fill pumps#chain-of-thought")
→ prepend returned instruction blocks, then your NPL prompt body
```

Component names are descriptive, not tag names (`pumps#chain-of-thought`, not
`pumps#npl-cot` — see the mapping table in the MCP reference). Decision table
for `NPLLoad` vs `NPLSpec`, `skip`/`rendered` dedup, fallbacks
without MCP: [references/npl-mcp-loading.md](references/npl-mcp-loading.md).

## Quick Start Guides

### Author a new prompt
1. Read [references/agent-playbook.claude-code.md](references/agent-playbook.claude-code.md) — Workflow 1
2. Draft per the skeleton in [references/prompt-construction-patterns.md](references/prompt-construction-patterns.md)
3. Inventory used syntax → fetch preamble → assemble → self-check

### Audit an existing prompt
1. Playbook Workflow 2 (parse → checklist → fix → resync preamble)
2. Apply the 7-point revision checklist in prompt-construction-patterns.md

### Preamble fetch only
1. Playbook Workflow 3 — derive `section#component` terms, call `NPLLoad`,
   report expression + preamble

### Look up / verify one syntax element
1. `NPLLoad(expression: "section#component")` — the service is authoritative;
   when the distilled reference and the live service disagree, the service wins
2. Unknown component name? Query any invalid name in that section — the error
   lists every available component (see the "Investigating the Lingua"
   section in [references/npl-mcp-loading.md](references/npl-mcp-loading.md))
3. Cross-reference forms against [references/npl-syntax-reference.md](references/npl-syntax-reference.md);
   the intent→syntax table in prompt-construction-patterns.md maps
   requirements to forms

## Reference Guide

### When to Read Each Reference

| Task | Read These |
|------|-----------|
| Any syntax form lookup | `npl-syntax-reference.md` |
| Preamble fetching / NPLLoad / NPLSpec | `npl-mcp-loading.md` |
| Choosing syntax, sizes, pumps, anti-patterns | `prompt-construction-patterns.md` |
| Executing a workflow (author/audit/fetch/define) | `agent-playbook.claude-code.md` |
| Seeing the whole process end-to-end | `worked-example-support-triage.md` |
| Filling in a prompt skeleton | `assets/npl-prompt-template.md` |

All reference paths are relative to `references/`.

## Related Skills

- **prompt-optimizer** — compression, token budgets, and variant specs for
  NPL prompts; owns the `.prompt` variant convention
- **skill-engineer** — scaffolding full skills that may embed NPL prompts;
  owns NPL integration decisions and the `NPL_MCP_ENABLED_SKILLS` stub mode
- **skill-evaluator** — scenario/dialogue evals of finished prompts and skills

## Bundled Resources

### References
- [npl-syntax-reference.md](references/npl-syntax-reference.md) — distilled
  full NPL@1.0 syntax: all eight families, forms, semantics
- [npl-mcp-loading.md](references/npl-mcp-loading.md) — NPLLoad/NPLSpec MCP
  usage: expression grammar, spec params, dedup, fallbacks
- [prompt-construction-patterns.md](references/prompt-construction-patterns.md) —
  intent→syntax mapping, sizing, pump rules, skeleton, anti-patterns
- [agent-playbook.claude-code.md](references/agent-playbook.claude-code.md) —
  agent role + 4 execution workflows
- [worked-example-support-triage.md](references/worked-example-support-triage.md) —
  end-to-end authoring walkthrough with preamble fetch

### Assets
- [npl-prompt-template.md](assets/npl-prompt-template.md) — fillable
  full-prompt skeleton
- [project-tracker.md](assets/project-tracker.md) — progress tracking template
