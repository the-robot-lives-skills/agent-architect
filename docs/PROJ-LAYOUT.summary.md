# Project Layout — Summary

Skill pack for Claude Code / Codex / Grok (`Portfolio/skills` submodule).
Full annotated tree: [`PROJ-LAYOUT.md`](PROJ-LAYOUT.md).
Package inventory: [`layout/skill-packages.md`](layout/skill-packages.md).

```
skills/
├── README.md
├── catalog.yaml · categories.yaml · tags.yaml · merge-notes.md
├── shared/                     # asset-manifest + prompt-payload schemas + mockup workflow
├── evals/                      # <skill-slug>/{eval.yaml,exams,scenarios}
├── docs/
│   ├── PROJ-LAYOUT.md · PROJ-LAYOUT.summary.md
│   └── layout/skill-packages.md
└── skills/                     # All skill packages, by category
    └── <category-dir>/<skill-name>/   # SKILL.md · INTRODUCTION.md ·
                                       # references/ | kb/ | examples/ ·
                                       # assets/ · scripts/
```

## Skill anatomy (one-liner)

`SKILL.md` entry + progressive `references/` (or `kb/`) + `assets/` templates.
Evals live under `evals/<slug>/` with the same slug as the package dir.

## Metadata

| File | Role |
|------|------|
| `catalog.yaml` | Tags, work_types, enable-sets, editor profiles |
| `categories.yaml` | Category index + multi-skill flows |
| `tags.yaml` | Tag vocabulary |
