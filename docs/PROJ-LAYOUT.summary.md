# Project Layout — Summary

Skill pack for Claude Code / Codex / Grok (`Portfolio/skills` submodule).
Full annotated tree: [`PROJ-LAYOUT.md`](PROJ-LAYOUT.md).
Package inventory: [`layout/skill-packages.md`](layout/skill-packages.md).

```
skills/
├── README.md
├── catalog.yaml · categories.yaml · tags.yaml
├── shared/                     # asset-manifest + prompt-payload schemas
├── evals/                      # <unprefixed-slug>/{eval.yaml,exams,scenarios}
├── docs/
│   ├── PROJ-LAYOUT.md · PROJ-LAYOUT.summary.md
│   └── layout/skill-packages.md
├── app-hydrator/               # SKILL.md + assets/ + references/
├── cloudflare*/ wrangler/ …    # Unprefixed Cloudflare platform packs
├── web-perf/                   # Unprefixed Core Web Vitals skill
├── trl-*/                      # Canonical skill packages
│   ├── SKILL.md
│   ├── INTRODUCTION.md         # optional
│   ├── references/ | kb/ | examples/
│   ├── assets/
│   └── scripts/                # optional
├── <unprefixed-empty>/         # legacy stubs (no content)
└── trl-skill-engineer copy/    # accidental duplicate (noise)
```

## Skill anatomy (one-liner)

`SKILL.md` entry + progressive `references/` (or `kb/`) + `assets/` templates.
Evals live under `evals/<slug>/` with **unprefixed** slugs.

## Metadata

| File | Role |
|------|------|
| `catalog.yaml` | Tags, work_types, enable-sets, editor profiles |
| `categories.yaml` | Category index + multi-skill flows |
| `tags.yaml` | Tag vocabulary |
