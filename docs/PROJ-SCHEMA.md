# Project Schema — Portfolio/skills

> **No persistence layer.** This project has **no database / SQL schema** — it is a
> pure content + metadata repo (Markdown skill packages, YAML catalogs, eval
> harnesses). This doc therefore covers every **config / data file format** the
> repo defines or consumes: YAML structures, SKILL.md frontmatter, eval
> manifests, shared prompt schemas, and the symlink install layout.

Plain tree: [`PROJ-LAYOUT.md`](PROJ-LAYOUT.md) · Quick ref:
[`PROJ-SCHEMA.summary.md`](PROJ-SCHEMA.summary.md).

## Format inventory

| Artifact | Format | Defined by | Notes |
|----------|--------|-----------|-------|
| `SKILL.md` frontmatter | YAML (per package) | Claude Code skill spec | `name`, `description` (folded scalar) |
| `catalog.yaml` | YAML | this repo (llm-toolkit) | Master metadata: skills, agents, commands, work_types, editor_profiles |
| `categories.yaml` | YAML | this repo | Category index mirroring README groupings |
| `tags.yaml` | YAML | this repo | Controlled tag vocabulary |
| `skills/<category>/<slug>/eval/eval.yaml` | YAML | this repo | Eval manifest: dimensions, thresholds, models, scenario/exam refs |
| `skills/<category>/<slug>/eval/exams/**/*.yaml` | YAML | this repo | Multiple-choice exam items |
| `skills/<category>/<slug>/eval/scenarios/*.yaml` | YAML | this repo | Scenario fixtures |
| `shared/asset-manifest-schema.md` | spec doc (YAML target v0.1) | this repo | `assets.yaml` batch manifest |
| `shared/asset-prompt-payload-schema.md` | spec doc (YAML target v0.4) | this repo | `.media.prompt` payload |
| `shared/mockup-direction-workflow.md` | spec doc | this repo | Mockup-direction workflow contract |
| `~/.config/skill-manage/config.yaml` | YAML (external) | llm-toolkit | Points `catalog:` at this repo's `catalog.yaml` |

## Cross-file relationships

Directory names are the join key everywhere — catalog keys, eval slugs, and
category `skills:` entries must match the package directory.

```mermaid
erDiagram
    SKILL_DIR ||--o| SKILL_FRONTMATTER : "SKILL.md describes"
    SKILL_DIR ||--o| CATALOG_ENTRY : "key = dir name"
    SKILL_DIR ||--o| EVAL_TREE : "eval/ subtree of the package dir, slug = dir name"
    CATALOG_ENTRY }o--|| TAG : "tags[] ids"
    CATALOG_ENTRY }o--|| CATEGORY : "category field"
    CATALOG_ENTRY }o--o| WORK_TYPE : "work_types[] membership"
    CATEGORY ||--o{ CATEGORY_SKILL : "skills[] list"
    WORK_TYPE ||--o{ WORK_TYPE_SKILL : "skills[] list"
    EDITOR_PROFILE ||--o{ PROFILE_FILE : "files[] path+role"
```

## SKILL.md frontmatter

Every invocable package has `SKILL.md` with YAML frontmatter; `name` must
equal the package directory for tooling.

```yaml
---
name: <directory-name>        # must match dir
description: >-               # folded block scalar; trigger text for invocation
  ...
---
# Markdown body: persona, instructions, workflows
```

## catalog.yaml (master metadata)

Top-level keys (order in file): `version`, `skills`, `agents`, `commands`,
`work_types`, `editor_profiles`.

### `skills.<dir-name>`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `tags` | list of id strings | yes | Ids from `tags.yaml` vocabulary |
| `work_types` | list of keys | yes | Keys of `work_types` section |
| `providers` | list | yes | `claude` / `codex` / `grok` |
| `notes` | string | no | One-line purpose |
| `category` | string | yes | Key from `categories.yaml` |

### `agents.<key>` / `commands.<key>`

Sibling llm-toolkit artifact kinds (agent/command definitions) — **not**
skill folders in this repo. Same metadata shape as skills entries.

### `work_types.<key>`

| Field | Type | Description |
|-------|------|-------------|
| `description` | string | What the work type covers |
| `skills` | list of dir names | Packages bundled for this work type |
| `agents` | list of keys | Agent artifacts bundled for this work type |

### `editor_profiles.<key>`

| Field | Type | Description |
|-------|------|-------------|
| `description` | string | Workspace intent (e.g. `vscode-infra`: k8s / terraform) |
| `files[]` | list of `{path, role}` | Absolute paths (`~/.config/...`, `~/dotfiles/...`) with `role: settings\|workspace` |

## categories.yaml

```yaml
version: 1
categories:
  <category-id>:
    title: string            # Human label (README heading)
    description: string
    flow:  [dir-name, ...]   # Recommended multi-skill sequence
    skills: [dir-name, ...]  # Membership list
```

Mirrors `README.md` groupings; `catalog.yaml` `category:` fields reference
these ids.

## tags.yaml

```yaml
version: 1
tags:
  - id: string          # e.g. agents, infra, observability
    description: string
```

Grouped by comment banners (Domains, …). Prefer these ids when editing skill
metadata.

## skills/<category>/<slug>/eval/eval.yaml

Slug must equal the package directory. Eval tree per slug:
`eval.yaml` + `exams/multiple-choice/*.yaml` + `scenarios/*.yaml`.

| Field | Type | Description |
|-------|------|-------------|
| `skill` | dir name | Package under evaluation |
| `version` | semver string | Eval spec version |
| `description` | folded string | What is being measured |
| `dimensions` | list of ids | Scored capabilities |
| `thresholds` | map dimension → float (0–1) | Pass bar per dimension (e.g. `trigger_precision: 0.90`) |
| `models_to_test` | list | Model ids (claude-opus-4-8, gpt-4.1, …) |
| `scenarios` | list of repo-relative yaml paths | Scenario fixtures |
| `exams` | list of repo-relative yaml paths | Exam files |

Coverage is a **subset** of packages — see
[`layout/skill-packages.md`](layout/skill-packages.md) § Evals coverage.

## Shared schemas (shared/)

Spec documents, not executable config. Authoritative for downstream tooling.

- **`asset-manifest-schema.md` (v0.1)** — optional `assets.yaml` index for
  multi-asset projects: `project`, `description`, `assets[]` entries with
  `path` (relative `.prompt` file, required) plus dependency metadata for a
  cross-directory DAG; scopes generation batches.
- **`asset-prompt-payload-schema.md` (v0.4)** — `.media.prompt` structured
  YAML: prompt text/negative, `quality: low|medium|high` (drives provider
  selection), optional service pin, `output` (formats/dimensions/`duration`),
  reference attachments, dependency declarations, weighted eval rubric with
  provider fallback, post-processing steps.
- **`mockup-direction-workflow.md`** — mockup-direction handoff contract used
  by UX/design skills.

## Install / symlink layout

No runtime data is written in this repo. Provider installs are **symlinks**
created by `llm-toolkit skill enable … --provider claude|codex|grok`, pointing
from provider skill dirs (`~/.claude/skills` etc.) back at the package
directories here. `SKILL_REPO` env var exports this submodule root; the
external `~/.config/skill-manage/config.yaml` sets `catalog:` to
`$SKILL_REPO/catalog.yaml`.

## Drift / caveats

- **Catalog ↔ tree drift**: `audio-engineer`, `graphic-designer`,
  `principal-engineer` exist in the tree but have no `catalog.yaml` key; the 33
  `nrp-*` catalog keys resolve to
  `skills/ai-agent-platforms/run-plans/<slug>/` (nested, not category children).
- Catalog `skills:`/`agents:`/`commands:` keys outnumber directories by
  design (agents/commands are sibling artifact kinds).
- `.gitignore` covers only `.DS_Store` and `.tmp/` — no generated data.
