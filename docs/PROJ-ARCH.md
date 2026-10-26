<!-- 〚📁:ec51fbcd-2e90-5920-ae4c-510bb8bb3f4f〛 PROJ-ARCH :: Architecture overview — package model, catalog/enable flow, evals, meta-skills. -->
# Architecture — Portfolio/skills

Git submodule of **executable skill modules** for Claude Code, Codex, and Grok.
Not a runtime app: content + metadata that coding agents load as progressive
instruction packs. Monorepo path: `Portfolio/skills/`.

Layout companion: [`PROJ-LAYOUT.md`](PROJ-LAYOUT.md) · inventory:
[`layout/skill-packages.md`](layout/skill-packages.md) · human catalog:
[`../README.md`](../README.md). Quick ref: [`PROJ-ARCH.summary.md`](PROJ-ARCH.summary.md).

**Status (tree-backed, 2026-10-26):** 68 invocable packages + 33 `nrp-*` run-plan
packages (`skills/ai-agent-platforms/run-plans/`) — 101 `SKILL.md` trees; catalog
carries 98 skill keys; 36 packages ship `eval/` trees; installs are usually
**symlinks** into provider skill dirs, not copies.

---

## System overview

Each skill is a **self-contained prompt program**: YAML frontmatter (trigger API)
+ lean `SKILL.md` body + on-demand `references/` (or `kb/`) + fillable `assets/`.
Skills **may cross-reference** each other but must run alone. Meta-skills
(`skill-engineer`, `skill-evaluator`, `prompt-engineer`) author,
score, and tailor the rest.

Distribution is declarative:

| Layer | Artifact | Consumer |
|-------|----------|----------|
| Package | `<name>/SKILL.md` + tree | Agent harness (Claude/Codex/Grok) |
| Catalog | `catalog.yaml` keys = **dir names** | `llm-toolkit skill` list/enable |
| Category index | `categories.yaml` | README flows + category field |
| Tags | `tags.yaml` | Controlled vocabulary for catalog |
| Evals | `skills/<category>/<unprefixed-slug>/eval/` | Offline skill quality suites |

```mermaid
flowchart LR
  User[User / agent session] -->|slash or enable| Harness[Claude / Codex / Grok]
  Harness -->|load| Skill[skill package]
  Skill --> Entry[SKILL.md frontmatter + body]
  Entry -->|progressive disclosure| Refs[references/ or kb/]
  Entry --> Assets[assets/ worksheets]
  Catalog[catalog.yaml] -->|enable-set / tags| Toolkit[llm-toolkit skill]
  Toolkit -->|symlink| Harness
  Meta[skill-engineer / evaluator] -->|scaffold + score| Skill
  Evals[skills/*/*/eval/] -->|scenarios + exams| Meta
```

---

## Core components

| Component | Path | Role |
|-----------|------|------|
| Skill packages | `<name>/` (kebab-case dir matching frontmatter `name`) | Invocable units; `name` in frontmatter should match dir |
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
| Eval trees | `skills/<category>/<slug>/eval/` | `eval.yaml` + `scenarios/` + `exams/` (unprefixed slug) |
| Meta: author | `skills/ai-agent-platforms/skill-engineer/` | Discovery → archetype → scaffold → quality gate |
| Meta: test | `skills/ai-agent-platforms/skill-evaluator/` | Scenarios, directed flows, exams, regression schemas |
| Meta: prompts | `skills/ai-agent-platforms/prompt-engineer/` | Per-file variant convention |
| Agent-team suite | `skills/ai-agent-platforms/` (`foreman`, `team-member`, `sdet-engineer`, `pubsub-monitor`) | Coordinated multi-agent SDLC ops on the tobor npl-mcp platform |

---

## Skill package anatomy

Canonical layout (most packages):

```
<name>/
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
| Catalog | Heavy KB, light process | `seo-guru`, `noizu-frameworks` |
| Workflow | Phased process | `ai-templates`, `mcp-engineer` |
| Service | Deep multi-format library | `user-experience-engineer` |
| Strategy | Decision frameworks | `monetization-strategy` |
| Meta | Generates/tests skills | `skill-engineer`, `skill-evaluator` |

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
  example-skill:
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
| Knowledge | knowledge-base (research → curriculum → digest playbooks) |
| MCP | mcp-engineer (architect → forge playbooks) |
| Skills meta | skill-engineer (build) → skill-evaluator (test) → skill-engineer (patch) |
| Delivery | story-to-release constrained by UX/persona skills |
| Agent teams | foreman (orchestrate) → team-member (member cycle) → sdet-engineer (approve/request-changes); pubsub-monitor carries inbound coordination |

Category definitions and flows: `categories.yaml` + README tables.

---

## Eval architecture

In-repo fixtures (subset of packages):

```
skills/<category>/<skill-slug>/eval/   # eval/ subtree, same kebab name as the package dir
├── eval.yaml                # dimensions, thresholds, models, file lists
├── scenarios/*.yaml         # task + directed flow graph
└── exams/multiple-choice/   # trigger/knowledge batteries
```

Runtime eval workspace (skill-evaluator schema) targets `~/.claude/evals/{skill}/`
with results, baselines, issues, patches — **separate** from the checked-in
`eval/` seeds. Slug matches the package directory name.

Coverage is **incomplete** — 36 of 68 packages have eval trees; the foreman fleet
and newer packages (hologram, zellij, theme-designer, prompt-engineer, marketing,
app-hydrator, cloudflare, devops-engineer, …) lack them.

---

## Meta-skill pipeline

```mermaid
flowchart TD
  Brief[Skill brief / discovery] --> SE[skill-engineer]
  SE --> Scaffold[SKILL.md + references + assets]
  Scaffold --> Cat[Register catalog.yaml + categories]
  Scaffold --> EV[skill-evaluator / eval/ subtrees]
  EV -->|issues + patches| SE
  PO[prompt-engineer] -.->|optional variant groups| Scaffold
```

- **skill-engineer** — archetypes, trigger language, scaffold spec, quality rubric (ship ≥ ~7.0/10)  
- **skill-evaluator** — scenario flows, exams, regression, model compare  
- **prompt-engineer** — full-lifecycle prompt engineering: authors NPL-syntax and plain prompts, file-mode variants (`.prompt` + variants dir), compression, eval scoring, and security hardening; flag-gated tailoring modes documented under skill-engineer (`DYNAMIC_SKILLSET_TAILOR`, `NPL_MCP_ENABLED_SKILLS`)  

---

## Shared schemas

`shared/` is **not** a skill:

| File | Use |
|------|-----|
| `asset-manifest-schema.md` | `assets.yaml` index for multi-asset media batches |
| `asset-prompt-payload-schema.md` | Per-file `.prompt` payload for media generation tools |
| `mockup-direction-workflow.md` | Mockup-direction handoff contract for UX/design skills |

Used by design/product skills that emit image/video asset graphs.

---

## Non-packages

| Path | Status |
|------|--------|
| `shared/` | Cross-skill schemas — not invocable |
| `skills/*/*/eval/` | Offline eval seeds keyed by package slug |
| `skills/` | Empty placeholder directory |
| `merge-notes.md` | Scratch working notes |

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
| Build a skill | [`../skills/ai-agent-platforms/skill-engineer/`](../skills/ai-agent-platforms/skill-engineer/) |
| Score a skill | [`../skills/ai-agent-platforms/skill-evaluator/`](../skills/ai-agent-platforms/skill-evaluator/) + eval subtrees under [`../skills/`](../skills/) |
| Shared media schemas | [`../shared/`](../shared/) |

---

## Caveats

- README says “63 skills”; the tree holds 68 packages + 33 run plans, catalog 98 keys — counts drift, trust the tree.  
- Catalog ↔ tree drift: `audio-engineer`, `graphic-designer`, `principal-engineer` have no `catalog.yaml` key (invisible to enable-sets).  
- Catalog `agents`/`commands` refer to **sibling** llm-toolkit artifacts (NPL), not dirs under this submodule.  
- Run plans nest one level below the standard shape: `skills/ai-agent-platforms/run-plans/<nrp-slug>/`.  
- `scripts/` directories are structural placeholders — almost no executable automation checked in.  
- Largest packages (content-generator, UX engineer) dominate token/disk; prefer selective reference loading.  
- INTRODUCTION.md required by skill-engineer canon is **not** yet universal (61 of 101 `SKILL.md` trees).  
