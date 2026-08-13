# Project Layout — Portfolio/skills

Claude Code / Codex / Grok **skill pack** (git submodule): self-contained `trl-*`
(and a few unprefixed) skill directories plus llm-toolkit catalog metadata.
Monorepo path: `Portfolio/skills/`. Provider installs are usually **symlinks** via
`llm-toolkit skill`, not copies into `~/.claude/skills`.

Plain tree: [`PROJ-LAYOUT.summary.md`](PROJ-LAYOUT.summary.md).
Full package list: [`layout/skill-packages.md`](layout/skill-packages.md).
Human catalog: [`../README.md`](../README.md).

```
skills/   (Portfolio/skills)
├── README.md                     # Category tables, flows, structure notes
├── catalog.yaml                  # ★ llm-toolkit: tags, work_types, enable-sets, profiles
├── categories.yaml               # README-aligned category index + recommended flows
├── tags.yaml                     # Controlled tag vocabulary
│
├── shared/                       # Cross-skill schemas (not a skill itself)
│   ├── asset-manifest-schema.md
│   └── asset-prompt-payload-schema.md
│
├── evals/                        # Eval harnesses (unprefixed skill keys)
│   └── <skill-slug>/             #   eval.yaml + exams/ + scenarios/
│       ├── eval.yaml
│       ├── exams/multiple-choice/
│       └── scenarios/
│
├── docs/
│   ├── PROJ-LAYOUT.md(+.summary) #   This file + tree-only companion
│   └── layout/
│       └── skill-packages.md     #   Full package inventory by category
│
├── trl-*/                        # Canonical skill packages (majority)
├── app-hydrator/                 # Unprefixed but catalogued skill
├── cloudflare*/ wrangler/ …      # Unprefixed Cloudflare platform packs
├── web-perf/                     # Unprefixed Core Web Vitals skill
│
├── <unprefixed-empty>/           # Legacy empty dirs (rename leftovers; no SKILL.md)
└── trl-skill-engineer copy/      # Accidental duplicate of trl-skill-engineer
```

## Skill package anatomy

Typical package (most skills):

```
trl-<name>/
├── SKILL.md              # ★ Entry — YAML frontmatter (name, description) + body
├── INTRODUCTION.md       # Optional long-form intro (some packages)
├── references/           # Playbooks, patterns, worked examples, cookbooks
├── assets/               # Templates, trackers, checklists, sample trees
├── scripts/              # Optional helper scripts (often empty placeholder)
├── kb/                   # Alternate knowledge corpus (seo-guru, noizu-frameworks)
└── examples/             # Sample outputs (e.g. seo-guru)
```

| Path | Role |
|------|------|
| `SKILL.md` | Invocable unit; frontmatter `name` must match dir for tooling |
| `references/` | Progressive disclosure — load on demand, not all at once |
| `assets/` | Fillable worksheets / trackers / scaffold snippets |
| `kb/` | Numbered knowledge base + `index.md` / `summary.md` |
| `evals/<slug>/` | Offline evals; slugs are **unprefixed** (`agent-architect` ↔ `trl-agent-architect`) |

## Catalog & enable

| File | Purpose |
|------|---------|
| `catalog.yaml` | Per-skill tags / work_types / providers; work-type bundles; editor profiles |
| `categories.yaml` | Category → skill list + recommended multi-skill flows |
| `tags.yaml` | Allowed tag vocabulary |

```bash
export SKILL_REPO=/path/to/Noizu/Portfolio/skills
# ~/.config/skill-manage/config.yaml → catalog: $SKILL_REPO/catalog.yaml
llm-toolkit skill list skills --tag infra
llm-toolkit skill enable-set --work-type agents --provider claude
```

Catalog keys are **directory names**. Agents/commands listed in `catalog.yaml`
are sibling llm-toolkit artifact kinds (not skill folders in this repo).

## Navigating

| Need | Where |
|------|--------|
| What skills exist / flows | [`../README.md`](../README.md), [`layout/skill-packages.md`](layout/skill-packages.md) |
| Tags / enable-sets | `../catalog.yaml` |
| Category index | `../categories.yaml` |
| Build a new skill | `../trl-skill-engineer/` |
| Score a skill | `../trl-skill-evaluator/` + `../evals/` |
| Shared asset schemas | `../shared/` |

## Notes / caveats

- **README skill count** is no longer a hard number — tree has `trl-*` plus unprefixed packs (see inventory).
- **`trl-prompt-optimizer/`** exists on disk with `SKILL.md` but is **not** in `catalog.yaml`.
- **Empty unprefixed dirs** (e.g. `react-engineer/`, `agent-architect/`) mirror evals
  slugs / pre-`trl-` names; they hold no content — prefer the `trl-*` packages.
- **`trl-skill-engineer copy/`** is a full accidental duplicate; do not treat as canonical.
- **Largest packages**: `trl-content-generator` (huge `references/fim/`),
  `trl-user-experience-engineer` (fonts, styleguide sections, theme starter).
- **Variant layouts**: `trl-seo-guru` / `trl-noizu-frameworks` use `kb/`;
  `trl-print-on-demand` embeds design campaign assets under `assets/wave-1/`;
  `trl-terraform-engineer` ships a mini `module-template/` under assets.

## Key files requiring setup

| File / path | Action |
|-------------|--------|
| `catalog.yaml` | Point llm-toolkit `catalog:` at this path |
| `SKILL_REPO` | Export to this submodule root for enable/list/audit |
| Provider dirs | `llm-toolkit skill enable … --provider claude\|codex\|grok` |
| New skill | Run `/trl-skill-engineer`; register key in `catalog.yaml` + category |
