---
skill: npl-author
version: "1.0"
compatible_with:          # MCP-dependent steps (live probes) degrade to the static-corpus
  - claude-code           # fallback in loader-mechanics.md when the npl MCP is absent
  - claude-teams
  - codex
  - grok
last_updated: 2026-11-11
---

# NPL Author — Introduction

Author, convert, and audit agent definitions written in Noizu Prompt Lingua (NPL): the ~77-element convention library served on demand by the npl MCP (`NPLLoad` / `NPLSpec`). This skill picks the few elements an agent actually needs by verified live id, frames the definition in declaration markup (`⌜name|type|NPL@1.0⌝`), and ships a boot block that loads exactly those — nothing stale, nothing extra. It is for prompt/agent authors who need the loader mechanics right, not for general prompt evaluation, compression, or hardening (prompt-engineer) or agent topology decisions (agent-architect).

## Input Contract

```yaml
inputs:
  arguments:
    - name: task
      type: freeform
      required: true
      description: "What to do: author a new NPL agent, convert a prompt, audit a definition, define a coordinator"
      example: "write an NPL agent that triages PRs"
    - name: target_file
      type: file-path
      required: false
      description: "For convert/audit: the existing prompt or agent definition"
      example: ".claude/agents/npl-reviewer.md"

  file_conventions:
    - pattern: ".claude/agents/*.md"
      format: markdown
      description: "Claude-Code subagent definitions — the usual convert/audit target (frontmatter + sections, declaration blocks quoted not wrapped)"
      schema: "no fixed schema; house sections listed in references/agent-anatomy.md"
    - pattern: "<anything>.md"
      format: markdown
      description: "Plain prompt or spec to convert; any text works"
      schema: "inline"
    - pattern: "assets/element-selection-worksheet.md (copy per agent)"
      format: markdown
      description: "Optional filled worksheet shortlisting elements by consumer (fast path into authoring)"
      schema: "See assets/element-selection-worksheet.md"

  context_expectations:
    - "tobor NPL MCP with NPLLoad/NPLSpec for live id verification — WITHOUT it, follow the documented static fallback (npl/npl-full.md + the baked registry); mark unverified loads for later re-gating"
    - "python3 available for scripts/check-npl-ids.py lint"
    - "the agent definition being touched is writable by this session (audit-only runs must say so)"
```

## Output Contract

```yaml
outputs:
  artifacts:
    - name: "NPL agent definition"
      path: "{user-specified — typically .claude/agents/{name}.md or a pasted system-prompt block}"
      format: markdown
      description: "Declaration-framed definition with embedded ## NPL Convention Loading boot block"
      example: |
        ⌜pr-triage|service|NPL@1.0⌝
        # PR Triage
        🙋 triage pr-sort
        ## NPL Convention Loading
        Before the first task, load once via NPLSpec — do not reload later turns:
        NPLSpec(components=[{spec:"pumps:intent-declaration,reflection",example_priority:1},
                            {spec:"special-sections:runtime-flags"}])
        ⌞pr-triage⌟
    - name: "Boot block (standalone)"
      path: "inline in the definition; variants at assets/load-block-template.md"
      format: markdown
      description: "Verified NPLSpec/NPLLoad wiring — the repairable part when an agent 'doesn't use NPL'"
      example: |
        NPLLoad("pumps#reflection:+1")        # mid-task refresh of one element
    - name: "Audit report"
      path: "{in conversation, or a file if the user asks}"
      format: markdown
      description: "Defect table (finding · severity · fix) + reduced boot block + before/after token sizes"
      example: |
        DEAD  pumps#cot (:14) → pumps#chain-of-thought
        BLOAT NPLLoad("pumps") (:28) → 3 components, −~9k tokens  # npl-lint:ignore
  side_effects:
    - "Read-only MCP probes (NPLLoad/NPLSpec) of the expressions shipped — never catalog writes"
    - "python3 scripts/check-npl-ids.py executed against the target file"
  handoff:
    - skill: skill-evaluator
      artifact: "NPL agent definition"
      description: "Eval the finished agent across scenarios"
    - skill: prompt-engineer
      artifact: "NPL agent definition"
      description: "Compress/audit/harden the prose layers beyond id-correctness"
    - skill: agent-architect
      artifact: "topology brief (input, not output)"
      description: "Decide what the agent should do BEFORE expressing it in NPL"
```

## Conventions

```yaml
conventions:
  naming:
    - "Agent names kebab-case; declaration footer must match its header name exactly"
    - "Version literal NPL@1.0 everywhere (catalog examples saying NPL@0.1 are stale)"
  structure:
    - "Load ids: section#id (NPLLoad), section:id (NPLSpec) — never mix; ids lowercase-hyphenated"
    - "Tags: agents emit <npl-ref>, <npl-intent>, … — load by the id, teach the tag"
    - "Every element a definition ships was checked against the LIVE ID REGISTRY (references/loader-mechanics.md)"
  anti_patterns:
    - "Do NOT copy a ## NPL Convention Loading block from an existing agent — that is how stale ids propagate"
    - "Do NOT write alias ids (pumps#cot/#critique/#rubric/#npl-intent, legacy section aliases) or pre-MCP CLI lines — load canonical ids; aliases heal only on ≥ wave-1 servers and error on older"
    - "Do NOT add pumps without a named consumer, or fabricate TTS/scheduling/clicking capabilities"
    - "Do NOT ship a definition whose boot block was never linted or size-checked (verify gate is part of the work)"
  prerequisites:
    - "references/loader-mechanics.md exists and is current (it is the id authority)"
    - "scripts/check-npl-ids.py present; without it, hand-check every id against the registry table"
```

## Reading Order

| Priority | File | When to Read |
|---|---|---|
| 1 (always) | `INTRODUCTION.md` | Before any interaction (you're reading it now) |
| 2 (before executing) | `SKILL.md` | Element tables, loader table, cookbook index |
| 3 (during execution) | `references/agent-playbook.claude-code.md` | Running author / convert / audit / coordinator workflows |
| 4 (as needed) | `references/loader-mechanics.md` | Writing any load expression; id disputes; boot patterns |
| 4 | `references/agent-anatomy.md` | Framing declarations, types, sections, style choice |
| 4 | `references/best-practices.md` | Budgets, suppression, dialect, fabrication, anti-patterns |
| 4 | `references/catalog-defects.md` | Before copying ANY catalog example verbatim |
| 5 | `references/elements/*.md` | Per-element use-when / avoid-when / pairs |
| 5 | `references/cookbooks/*.md` | Task-category definition seeds |
| 5 | `references/worked-example-*.md` | End-to-end walkthroughs |
| 5 | `assets/*.md` | Fill-in templates: definition, load block, worksheet, tracker |

## Quick Examples

### New agent
`/npl-author` — "write an NPL service agent that triages PRs, output read by a Slack bot" → worksheet → verified ids → Pattern A boot block → lint + NPLSpec render + size gate.

### Convert
`/npl-author convert .claude/agents/release-notes.md to NPL` → non-negotiables into ⌜🔒⌝, steps into alg-pseudo, output into a format section, zero new pumps unless someone reads them.

### Audit
`/npl-author audit Projects/skills/.../npl-fim.md` → check-npl-ids.py, live probes, defect sweep → report + reduced boot block, before/after token counts.

See also: [SKILL.md](../SKILL.md) · [references/agent-playbook.claude-code.md](agent-playbook.claude-code.md) · [references/loader-mechanics.md](loader-mechanics.md).
