---
skill: code-auditor
version: "1.0"
compatible_with:
  - claude-code
  - codex
  - grok
last_updated: 2026-09-01
---

# Code Auditor — Introduction

Code-auditor reviews source code and pull requests the way a staff engineer would: it reads the diff (or the whole module), checks it against the project's own style guides and house conventions, and reports findings across correctness, security, performance, types, formatting, code smells, and "future headache" risks. Every finding is severity-ranked, evidence-backed (file:line), and paired with a concrete fix or a principled refusal to fix. It is for engineers who want an audit they can act on, not a praise pass.

## Input Contract

```yaml
inputs:
  arguments:
    - name: target
      type: freeform
      required: false
      description: "PR number/branch, directory, file list, or 'working tree' (defaults to current diff)"
      example: "PR #42"
    - name: focus
      type: choice
      required: false
      description: "Optional single-dimension pass: security | performance | types | smells | style | footguns"
      example: "security"
    - name: style-guide
      type: file-path
      required: false
      description: "Path to a style guide / house-rules doc to conform against (defaults: repo CLAUDE.md, CONTRIBUTING, linter configs)"
      example: "docs/style-guide.md"

  file_conventions:
    - pattern: "CLAUDE.md | CONTRIBUTING.md | .editorconfig | *lint* config"
      format: markdown | yaml | toml | json
      description: "Discovered house rules and automated style gates the audit conforms against"
      schema: "No schema — read as-is"
      example: |
        # CLAUDE.md (excerpt)
        - Prefer interfaces at module boundaries
        - No raw string interpolation into SQL

  context_expectations:
    - "A git repository (for diff/PR reviews) or a directory of source code"
    - "Optional but valuable: existing linter/CI configs to avoid duplicating what tools already catch"
```

## Output Contract

```yaml
outputs:
  artifacts:
    - name: "Audit report"
      path: "inline in conversation (default) or audit-report.md at repo root"
      format: markdown
      description: "Severity-ranked findings with file:line evidence, fix sketches, and a ship/no-ship verdict"
      example: |
        ## P1 — Unescaped user input interpolated into SQL
        `app/repo/users.ex:88` — `where: fragment("name = '#{name}'")`
        Fix: parameterize via `where: u.name == ^name`.
        Verdict: do not merge until P0/P1 findings are resolved.

  side_effects:
    - "None by default — audits are read-only. Never push, comment on PRs, or open issues unless the user explicitly asks."

  handoff:
    - skill: refactoring-engineer
      artifact: "P2+ smell findings"
      description: "Systematic refactors for structural smells the audit surfaced"
    - skill: threat-modeler
      artifact: "P0/P1 security findings"
      description: "Deep threat modeling when security findings warrant design-level analysis"
```

## Conventions

```yaml
conventions:
  naming:
    - "If a report file is requested, name it audit-report.md (audit-report-{scope}.md when scoped)"
  structure:
    - "Findings ordered by severity, then by blast radius (shared code before leaf code)"
    - "One finding = one location + one evidence snippet + one fix direction"
  anti_patterns:
    - "No style nitpicks presented as blockers — formatting only reaches P3"
    - "Never fabricate a finding you did not verify by reading the code"
    - "Do not re-flag what the project's linters/CI already enforce unless it is systematically broken"
    - "Do not rewrite or 'fix' code during an audit — report, then offer to apply fixes as a follow-up"
  prerequisites:
    - "For PR reviews: the diff must be obtainable (branch checked out, or PR accessible via git/gh)"
```

## Reading Order

| Priority | File | When to Read |
|----------|------|-------------|
| 1 | `INTRODUCTION.md` | Before any interaction (you're reading it now) |
| 2 | `SKILL.md` | Full methodology, severity model, audit dimensions |
| 3 | `references/agent-playbook.claude-code.md` | When executing a specific workflow |
| 4 (as needed) | `references/security-checklist.md` | Security-focused passes |
| 4 (as needed) | `references/performance-checklist.md` | Performance-focused passes |
| 4 (as needed) | `references/code-smell-taxonomy.md` | Smell/structure passes |
| 4 (as needed) | `references/footguns-future-headaches.md` | Longevity/risk passes |
| 4 (as needed) | `references/style-guide-conformance.md` | House-rules conformance sweeps |

## Quick Examples

### Minimal (review current working diff)
`/code-auditor`

### Scoped PR review
`/code-auditor review PR #42`

### Single-dimension pass
`/code-auditor audit Portfolio/WebApps/Product/foo.com --focus security`

### With explicit style guide
`/code-auditor audit src/ --style-guide docs/elixir-style.md`
