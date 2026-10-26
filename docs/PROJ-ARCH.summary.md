# Architecture — Summary

Skill pack submodule (`Portfolio/skills`): self-contained **prompt modules**
for Claude Code / Codex / Grok — not a deployable service. Full:
[`PROJ-ARCH.md`](PROJ-ARCH.md). Layout: [`PROJ-LAYOUT.md`](PROJ-LAYOUT.md).

## Model

```
User/session → harness loads skill (symlink via llm-toolkit)
  → SKILL.md (trigger frontmatter + lean workflows)
  → progressive load of references/ or kb/ + assets/
Catalog (catalog.yaml) tags/work_types/providers → enable-sets
Meta: skill-engineer scaffolds · skill-evaluator scores · skills/*/*/eval/ seeds
```

## Layers

| Layer | What |
|-------|------|
| Package | `<name>/SKILL.md` + `references/` + `assets/` (+ optional `INTRODUCTION.md`, `kb/`, `scripts/`) |
| Metadata | `catalog.yaml` · `categories.yaml` · `tags.yaml` |
| Evals | `skills/<category>/<slug>/eval/{eval.yaml,scenarios,exams}` |
| Shared | `shared/*-schema.md` (media asset manifests + mockup workflow — not invocable) |
| Meta | engineer / evaluator / prompt-engineer |
| Agent teams | foreman → team-member → sdet-engineer (+ pubsub-monitor) on tobor npl-mcp |

## Install

Keys = **directory names**. `llm-toolkit skill enable*` symlinks packages into
provider skill dirs. Catalog also lists NPL **agents/commands** for work-type
bundles (those live outside this tree).

## Flows (convention)

- Income: monetization → market intel → product skills → conversion  
- KB: research → curriculum → digest  
- MCP: builder → architect → forge  
- Meta: engineer → evaluator → patch  
- Teams: foreman → member cycle → QA gate (pubsub transport)  

## Caveats

Incomplete eval coverage (36 of 68 packages); `scripts/` mostly empty; README
count may lag tree. Catalog drift: `audio-engineer`, `graphic-designer`,
`principal-engineer` lack `catalog.yaml` keys. Threat model:
[`THREAT-MODEL.md`](THREAT-MODEL.md).
