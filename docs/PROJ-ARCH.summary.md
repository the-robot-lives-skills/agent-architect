# Architecture — Summary

Skill pack submodule (`Portfolio/skills`): self-contained `trl-*` (and a few
unprefixed) **prompt modules** for Claude Code / Codex / Grok — not a deployable
service. Full: [`PROJ-ARCH.md`](PROJ-ARCH.md). Layout: [`PROJ-LAYOUT.md`](PROJ-LAYOUT.md).

## Model

```
User/session → harness loads skill (symlink via llm-toolkit)
  → SKILL.md (trigger frontmatter + lean workflows)
  → progressive load of references/ or kb/ + assets/
Catalog (catalog.yaml) tags/work_types/providers → enable-sets
Meta: skill-engineer scaffolds · skill-evaluator scores · evals/ seeds
```

## Layers

| Layer | What |
|-------|------|
| Package | `trl-<name>/SKILL.md` + `references/` + `assets/` (+ optional `INTRODUCTION.md`, `kb/`, `scripts/`) |
| Metadata | `catalog.yaml` · `categories.yaml` · `tags.yaml` |
| Evals | `evals/<unprefixed-slug>/{eval.yaml,scenarios,exams}` |
| Shared | `shared/*-schema.md` (media asset manifests — not invocable) |
| Meta | engineer / evaluator / prompt-optimizer |

## Install

Keys = **directory names**. `llm-toolkit skill enable*` symlinks packages into
provider skill dirs. Catalog also lists NPL **agents/commands** for work-type
bundles (those live outside this tree).

## Flows (convention)

- Income: monetization → market intel → product skills → conversion  
- KB: research → curriculum → digest  
- MCP: builder → architect → forge  
- Meta: engineer → evaluator → patch  

## Caveats

Incomplete eval coverage; empty legacy unprefixed dirs; accidental
`trl-skill-engineer copy/`; `scripts/` mostly empty; README count may lag tree.
