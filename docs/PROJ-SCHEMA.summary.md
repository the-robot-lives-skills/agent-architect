# Project Schema — Summary

> **No persistence layer** — no DB/SQL. Config + data formats only.
> Full detail: [`PROJ-SCHEMA.md`](PROJ-SCHEMA.md).

## Formats

| Artifact | Format | Role |
|----------|--------|------|
| `SKILL.md` frontmatter | YAML | `name` (must equal dir) + `description` folded scalar |
| `catalog.yaml` | YAML | Master: `version, skills, agents, commands, work_types, editor_profiles` |
| `categories.yaml` | YAML | `categories[id]{title, description, flow[], skills[]}` |
| `tags.yaml` | YAML | Controlled vocabulary: `tags[{id, description}]` |
| `skills/<category>/<slug>/eval/eval.yaml` | YAML | `skill, version, dimensions[], thresholds{}, models_to_test[], scenarios[], exams[]` |
| `shared/asset-manifest-schema.md` | spec v0.1 | `assets.yaml` batch manifest + DAG |
| `shared/asset-prompt-payload-schema.md` | spec v0.4 | `.media.prompt` payload (quality, output, refs, eval rubric) |

## Relationships (Mermaid)

```mermaid
erDiagram
    SKILL_DIR ||--o| CATALOG_ENTRY : "key = dir name"
    SKILL_DIR ||--o| EVAL_TREE : "eval/ subtree of package dir"
    CATALOG_ENTRY }o--|| TAG : "tags[]"
    CATALOG_ENTRY }o--|| CATEGORY : "category field"
    WORK_TYPE ||--o{ WORK_TYPE_SKILL : "skills[]/agents[]"
```

Directory name is the universal join key across catalog, categories, and evals.

## Rules

- Catalog keys = directory names; `agents:`/`commands:` sections are sibling
  llm-toolkit artifact kinds, not folders here.
- Installs are symlinks via `llm-toolkit skill enable --provider claude|codex|grok`;
  no runtime data written in-repo.
- Caveat: catalog ↔ tree drift — `audio-engineer`, `graphic-designer`,
  `principal-engineer` lack `catalog.yaml` keys; `nrp-*` keys map to
  `skills/ai-agent-platforms/run-plans/<slug>/`.
