# INTRODUCTION — prompt-engineer

Read this before SKILL.md. It declares this skill's inputs, outputs, conventions, and reading order.

## Purpose

One skill for the full prompt lifecycle — author, audit, compress/restyle, evaluate, model-tune, and security-harden — with first-class Noizu Prompt Lingua (NPL) support. Merged from the former `npl-prompt-author` and `prompt-optimizer` skills (plus the `npl-author` agent's scope).

## Inputs

| Input | Required | Notes |
|---|---|---|
| Freeform request or existing prompt file | yes | `**/*.md`, `**/*.npl.md`, `**/*.prompt` specs, agent definitions, CLAUDE.md-style files |
| Axes | no | `compactness` (0–5), `token_budget`, `style`, `protect`, `lossy_ok` — defaults apply per file-mode convention |
| Target model family | no | When tuning; defaults to "family-agnostic" guidance |
| NPL MCP service (`NPLLoad`/`NPLSpec`) | no | Optional; all NPL syntax knowledge degrades to local references |

## Outputs

| Output | When |
|---|---|
| NPL prompt document (preamble + body + thread example) | authoring |
| Audit report + fixes | auditing |
| Compressed/restyled variant + loss-ledger meta file | compression/restyle |
| `.prompt` spec, variants dir, eval scores, best-version symlink/pin | prompt-store work |
| Model-adapted prompt + hyperparameter recommendations | tuning |
| Threat model + hardened prompt + cited defenses | security work |

## Conventions

- **The `.prompt` file-mode convention is owned here**: `{name}.md.prompt` spec, `.{name}.md/` variants dir (baseline retained forever), `{name}.md` best-eval symlink (pin overrides). Spec: [references/optimize/file-mode-convention.md](references/optimize/file-mode-convention.md).
- **NPL MCP is optional and detect-or-degrade**: check `NPLLoad`/`NPLSpec` availability first; fall back to the local syntax reference. Do not use `$NPL_ORG`/`$NPL_PROJECT` env vars as detection signals — those belong to tobor session services.
- **Research citations are page-anchored**: `papers/<file>.pdf p.N` via the digest notes; never cite a paper without having read the page.
- **Never print secret values** surfaced in prompts under audit; report location + shape only.

## Reading order

1. This file
2. SKILL.md (entry point; pick the Quick Start matching the request)
3. The specific references that Quick Start names
4. agent-playbook.claude-code.md when executing as an agent

## Handoffs

- **skill-engineer** — the deliverable is a skill module (scaffolding, triggers, structure), not a prompt.
- **skill-evaluator** — the deliverable is an eval *of a skill* across scenarios/models. This skill evals prompts.
- **agent-architect** — the deliverable is harness-level agent design (subagent topology, tool gating).
- **mcp-engineer** — an MCP server must be built or modified.
