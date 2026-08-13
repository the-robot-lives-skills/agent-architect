# Architecture — Portfolio/skills

Git submodule of **executable skill modules** for Claude Code, Codex, and Grok
(`trl-*` = the-robot-lives). Not a runtime app: content + metadata that coding
agents load as progressive instruction packs. Monorepo path: `Portfolio/skills/`.

Layout companion: [`PROJ-LAYOUT.md`](PROJ-LAYOUT.md) · inventory:
[`layout/skill-packages.md`](layout/skill-packages.md) · human catalog:
[`../README.md`](../README.md). Quick ref: [`PROJ-ARCH.summary.md`](PROJ-ARCH.summary.md).

**Status (tree-backed):** ~50+ invocable packages with `SKILL.md`; root YAML
catalog for `llm-toolkit skill`; eval harness subset under `evals/`; installs are
usually **symlinks** into provider skill dirs, not copies.

---

## System overview

Each skill is a **self-contained prompt program**: YAML frontmatter (trigger API)
+ lean `SKILL.md` body + on-demand `references/` (or `kb/`) + fillable `assets/`.
Skills **may cross-reference** each other but must run alone. Meta-skills
(`trl-skill-engineer`, `trl-skill-evaluator`, `trl-prompt-optimizer`) author,
score, and tailor the rest.

Distribution is declarative:

| Layer | Artifact | Consumer |
|-------|----------|----------|
| Package | `trl-<name>/SKILL.md` + tree | Agent harness (Claude/Codex/Grok) |
| Catalog | `catalog.yaml` keys = **dir names** | `llm-toolkit skill` list/enable |
| Category index | `categories.yaml` | README flows + category field |
| Tags | `tags.yaml` | Controlled vocabulary for catalog |
| Evals | `evals/<unprefixed-slug>/` | Offline skill quality suites |

```mermaid
flowchart LR
  User[User / agent session] -->|slash or enable| Harness[Claude / Codex / Grok]
  Harness -->|load| Skill[trl-* package]
  Skill --> Entry[SKILL.md frontmatter + body]
  Entry -->|progressive disclosure| Refs[references/ or kb/]
  Entry --> Assets[assets/ worksheets]
  Catalog[catalog.yaml] -->|enable-set / tags| Toolkit[llm-toolkit skill]
  Toolkit -->|symlink| Harness
  Meta[skill-engineer / evaluator] -->|scaffold + score| Skill
  Evals[evals/slug/] -->|scenarios + exams| Meta
```

---

## Core components

| Component | Path | Role |
|-----------|------|------|
| Skill packages | `trl-*/`, `app-hydrator/`, Cloudflare packs, `web-perf/` | Invocable units; `name` in frontmatter should match dir |
| Entry contract | `SKILL.md` | Trigger `description`, overview, workflows, resource index |
| Optional intro | `INTRODUCTION.md` | Consumer I/O contract (skill-engineer canonical; partial adoption) |
| Playbooks | `references/` | Domain depth; load by task, not wholesale |
| Knowledge corpus | `kb/` | Numbered docs + index (e.g. seo-guru, noizu-frameworks) |
| Templates | `assets/` | Trackers, worksheets, rubrics, YAML starters |
| Scripts | `scripts/` | Reserved; typically empty / `.gitkeep` only today |
| Shared schemas | `shared/` | Cross-skill media asset manifest + prompt-payload specs |
| Catalog | `catalog.yaml` | Per-skill tags, work_types, providers; also `agents` / `commands` / `work_types` bundles / `editor_profiles` |
| Categories | `categories.yaml` | Category → skills + recommended multi-skill flows |
| Tags vocab | `tags.yaml` | Allowed tag ids |
| Eval trees | `evals/<slug>/` | `eval.yaml` + `scenarios/` + `exams/` (unprefixed slug) |
| Meta: author | `trl-skill-engineer/` | Discovery → archetype → scaffold → quality gate |
| Meta: test | `trl-skill-evaluator/` | Scenarios, directed flows, exams, regression schemas |
| Meta: prompts | `trl-prompt-optimizer/` | Per-file variant convention (often uncatalogued) |

---

## Skill package anatomy

Canonical layout (most packages):

```
trl-<name>/
├── SKILL.md                 # ★ invocable entry (YAML frontmatter + body)
├── INTRODUCTION.md          # optional consumer contract
├── references/              # playbooks, patterns, worked examples
│   └── agent-playbook.claude-code.md   # common execution playbook
├── assets/                  # fillable templates / trackers / rubrics
├── scripts/                 # optional automation placeholder
├── kb/                      # alternate corpus (catalog / SEO / frameworks)
└── examples/                # sample outputs (rare)
```

### Frontmatter (trigger surface)

| Field | Purpose |
|-------|---------|
| `name` | Kebab id; tooling expects match to directory |
| `description` | **API for auto-invocation** — precision/recall critical |
| `extended_description` | Longer trigger prose (optional) |
| `ch-description` | Chinese trigger variant (optional) |

### Progressive disclosure

1. **SKILL.md** — scannable: when to use, phases, quick starts, task→file map  
2. **references/** — full playbooks, patterns, cookbooks  
3. **assets/** — worksheets the agent fills during a run  

Principle (skill-engineer): self-containment; cross-refs are advisory never required.

### Archetypes (structural patterns)

| Archetype | Shape | Examples |
|-----------|-------|----------|
| Catalog | Heavy KB, light process | `trl-seo-guru`, `trl-noizu-frameworks` |
| Workflow | Phased process | `trl-ai-templates`, MCP trio |
| Service | Deep multi-format library | `trl-user-experience-engineer` |
| Strategy | Decision frameworks | `trl-monetization-strategy` |
| Meta | Generates/tests skills | `trl-skill-engineer`, `trl-skill-evaluator` |

### Variant layouts

- **kb/** — numbered knowledge base (`index.md` / `summary.md`)
- **print-on-demand** — campaign media under `assets/wave-1/`
- **terraform-engineer** — mini `module-template/` under assets
- **content-generator** — large `references/fim/` corpus
- **site-walkthrough / skill-evaluator** — YAML templates in assets

---

## Catalog & enable architecture

`catalog.yaml` is the **llm-toolkit** source of truth:

```yaml
skills:
  trl-example:
    tags: [...]
    work_types: [...]
    providers: [claude, codex, grok]
    category: <categories.yaml key>
    notes: "optional boundary notes"
```

Also in the same file (sibling artifact kinds — **not** skill folders here):

| Section | Role |
|---------|------|
| `agents:` | NPL agent stems (nb, npl-tasker, …) tagged for enable-sets |
| `commands:` | Slash/command artifacts for bundles |
| `work_types:` | Named enable-sets (feature-dev, infra, agents, …) listing skills+agents+commands |
| `editor_profiles:` | VS Code workspace path refs for profile TUI |

```bash
export SKILL_REPO=/path/to/Noizu/Portfolio/skills
# ~/.config/skill-manage/config.yaml → catalog: $SKILL_REPO/catalog.yaml
llm-toolkit skill list skills --tag infra
llm-toolkit skill enable-set --work-type agents --provider claude
```

Provider install = **symlink** from provider skill root → package dir (not a full copy).

---

## Multi-skill flows

Orchestration is **convention + catalog category flows**, not a runtime bus:

| Domain | Sequence |
|--------|----------|
| Passive income | monetization-strategy → market-intelligence → (ai-templates \| content-publishing \| print-on-demand) → conversion-engineer |
| Knowledge | kb-research → kb-curriculum → kb-digest (+ kb orchestrator) |
| MCP | mcp-builder → mcp-architect → mcp-forge |
| Skills meta | skill-engineer (build) → skill-evaluator (test) → skill-engineer (patch) |
| Delivery | story-to-release constrained by UX/persona skills |

Category definitions and flows: `categories.yaml` + README tables.

---

## Eval architecture

In-repo fixtures (subset of packages):

```
evals/<unprefixed-slug>/     # agent-architect ↔ trl-agent-architect
├── eval.yaml                # dimensions, thresholds, models, file lists
├── scenarios/*.yaml         # task + directed flow graph
└── exams/multiple-choice/   # trigger/knowledge batteries
```

Runtime eval workspace (skill-evaluator schema) targets `~/.claude/evals/{skill}/`
with results, baselines, issues, patches — **separate** from the checked-in
`evals/` seeds. Mapping: strip `trl-` for eval slug.

Coverage is **incomplete**: newer packages (hologram, zellij, theme-designer,
ui-test, marketing, app-hydrator, …) often lack eval trees.

---

## Meta-skill pipeline

```mermaid
flowchart TD
  Brief[Skill brief / discovery] --> SE[trl-skill-engineer]
  SE --> Scaffold[SKILL.md + references + assets]
  Scaffold --> Cat[Register catalog.yaml + categories]
  Scaffold --> EV[trl-skill-evaluator / evals/]
  EV -->|issues + patches| SE
  PO[trl-prompt-optimizer] -.->|optional variant groups| Scaffold
```

- **skill-engineer** — archetypes, trigger language, scaffold spec, quality rubric (ship ≥ ~7.0/10)  
- **skill-evaluator** — scenario flows, exams, regression, model compare  
- **prompt-optimizer** — file-mode variants (`.prompt` + variants dir); flag-gated tailoring modes documented under skill-engineer (`DYNAMIC_SKILLSET_TAILOR`, `NPL_MCP_ENABLED_SKILLS`)  

---

## Shared schemas

`shared/` is **not** a skill:

| File | Use |
|------|-----|
| `asset-manifest-schema.md` | `assets.yaml` index for multi-asset media batches |
| `asset-prompt-payload-schema.md` | Per-file `.prompt` payload for media generation tools |

Used by design/product skills that emit image/video asset graphs.

---

## Non-packages / noise

| Path | Status |
|------|--------|
| Empty unprefixed dirs (`react-engineer/`, …) | Legacy rename leftovers; no `SKILL.md` |
| `trl-skill-engineer copy/` | Accidental full duplicate — not canonical |
| `trl-prompt-optimizer/` | Has `SKILL.md`; may be missing from `catalog.yaml` |
| `signoz-terraform-provider/` empty | Prefer `trl-signoz-terraform-provider/` |

---

## Design principles (ecosystem)

1. **Trigger precision** — frontmatter description is the public API  
2. **Self-containment** — no hard deps on other skills loaded  
3. **Reference layering** — keep SKILL.md lean; depth in references  
4. **Testability** — skills treated as software (evals, rubrics, checklists)  
5. **Provider portability** — Claude / Codex / Grok via catalog `providers` + harness notes in skill-engineer  

---

## Navigating

| Need | Where |
|------|--------|
| What exists / human flows | [`../README.md`](../README.md), [`layout/skill-packages.md`](layout/skill-packages.md) |
| Directory tree | [`PROJ-LAYOUT.md`](PROJ-LAYOUT.md) |
| Tags / enable-sets / profiles | [`../catalog.yaml`](../catalog.yaml) |
| Category index | [`../categories.yaml`](../categories.yaml) |
| Build a skill | [`../trl-skill-engineer/`](../trl-skill-engineer/) |
| Score a skill | [`../trl-skill-evaluator/`](../trl-skill-evaluator/) + [`../evals/`](../evals/) |
| Shared media schemas | [`../shared/`](../shared/) |

---

## Caveats

- README “49 skills” is stale vs tree + catalog.  
- Catalog `agents`/`commands` refer to **sibling** llm-toolkit artifacts (NPL), not dirs under this submodule.  
- `scripts/` directories are structural placeholders — almost no executable automation checked in.  
- Largest packages (content-generator, UX engineer) dominate token/disk; prefer selective reference loading.  
- INTRODUCTION.md required by skill-engineer canon is **not** yet universal across older packages.  
