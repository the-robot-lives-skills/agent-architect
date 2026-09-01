---
skill: npl-prompt-author
version: "1.0"
compatible_with:
  - claude-code
  - codex
  - grok
last_updated: 2026-08-26
---

# NPL Prompt Author — Introduction

Authors, revises, and audits prompts written in Noizu Prompt Lingua (NPL@1.0)
syntax, and assembles the minimal syntax preamble a target system needs to
interpret them — fetched on demand from the NPL MCP service (`NPLLoad` /
`NPLSpec`) so you load only the instructions for the syntax elements actually
used, not the full specification. For engineers and agents building NPL-based
system prompts, agent declarations, and reasoning-pump configurations.

## Input Contract

```yaml
inputs:
  arguments:
    - name: request
      type: freeform
      required: true
      description: "Natural-language description of the desired prompt/agent, an existing NPL prompt to audit, or a list of syntax elements needing a preamble"
      example: "NPL prompt for a support agent that classifies tickets and shows reasoning"

  file_conventions:
    - pattern: "**/*.npl.md"
      format: markdown
      description: "Optional existing NPL prompt file (any path); content is read, never modified in place without an explicit revision request"
      schema: "NPL thread/declaration format — see references/npl-syntax-reference.md §2, §9"
      example: |
        ⌜my-agent|persona|NPL@1.0⌝
        # My Agent
        Greets users. 🎯 Stay in character.
        ⌞my-agent⌟

  context_expectations:
    - "NPL MCP service (NPLLoad/NPLSpec tools) OR none — skill degrades to hand-compacted preambles"
```

## Output Contract

```yaml
outputs:
  artifacts:
    - name: "NPL prompt document"
      path: "{as requested by user, or inline in response}"
      format: markdown
      description: "Syntax preamble (fetched) + prompt body + thread example"
      example: |
        NPLLoad(expression: "syntax#placeholder pumps#chain-of-thought")
        <!-- fetched preamble blocks -->
        ⌜my-agent|persona|NPL@1.0⌝ ...

  side_effects:
    - "MCP calls to NPLLoad/NPLSpec (read-only convention-library fetches)"

  handoff:
    - skill: prompt-optimizer
      artifact: "NPL prompt document"
      description: "Compression/variant generation when token budget matters"
    - skill: skill-evaluator
      artifact: "NPL prompt document"
      description: "Scenario-based testing of the finished prompt"
```

## Conventions

```yaml
conventions:
  naming:
    - "Agent names in declarations are kebab-case (support-triage, git-cli)"
    - "Pump blocks use their registered names (<npl-cot>, never <npl-chain-of-thought>)"
  structure:
    - "Preamble precedes prompt body; declarations precede task content"
    - "One agent declaration per prompt (extensions via agent-extension blocks)"
  anti_patterns:
    - "Never paste the full NPL spec as a preamble — fetch the minimal subset"
    - "Never pre-write pump content in a system prompt (pumps are assistant-role output)"
    - "Never emit <npl-mood> when <npl-vos> is active"
  prerequisites:
    - "None mandatory; NPL MCP presence only improves preamble precision"
```

## Reading Order

| Priority | File | When to Read |
|----------|------|-------------|
| 1 | `INTRODUCTION.md` | Before any interaction (you're reading it now) |
| 2 | `SKILL.md` | When you need workflow details or the family overview |
| 3 | `references/agent-playbook.claude-code.md` | When executing a specific workflow |
| 4 | `references/npl-mcp-loading.md` | Whenever fetching or deduping a preamble |
| 5 | `references/npl-syntax-reference.md` | For any syntax form lookup |
| 6 | `references/prompt-construction-patterns.md` | When choosing syntax, sizes, or pumps |
| 7 | `references/worked-example-support-triage.md` | To see the full process end-to-end |

## Quick Examples

### Minimal invocation
`/npl-prompt-author write an NPL prompt for a release-notes summarizer`

### Audit
`/npl-prompt-author` with the existing prompt pasted or at `prompts/triage.npl.md`

### Preamble only
`/npl-prompt-author fetch the NPL instructions for placeholders, in-fill, and npl-cot`
