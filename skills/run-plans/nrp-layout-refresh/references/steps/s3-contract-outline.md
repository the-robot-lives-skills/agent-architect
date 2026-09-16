# s3 — Draft the section outline

Goal: decide every change before touching the doc, and prove the result fits the
contract's size bound. The outline is the reviewable plan — `{runs_dir}/layout-outline.md`.

## The structure contract (distilled from the update-layout-doc command)

`docs/PROJ-LAYOUT.md` is a navigable map of the project structure with one-line
descriptions of what each directory and key file contains. Its shape:

```
docs/
├── PROJ-LAYOUT.md          # Main project tree (keep small)
├── PROJ-LAYOUT.summary.md  # Tree companion, kept in sync
└── layout/                 # Detailed per-directory breakdowns
    ├── <area>.md
    └── ...
```

**Size limits (hard):**

| Location | Bound | When exceeded |
|---|---|---|
| PROJ-LAYOUT.md | < 150 lines | Extract sections to `layout/` |
| Directory listing | < 10 items | Collapse with summary + link |
| layout/*.md | < 100 lines | Consider further decomposition |

**Extraction triggers** (move detail to `docs/layout/{directory}.md` when): a directory
has ~8–10+ immediate children to document; entries need more than one-line descriptions;
internal organization is complex. Extraction replaces the subtree in the main doc with
`├── dir/   # → [layout/dir.md](layout/dir.md)` and keeps 2–3 key subdirectories
visible for context.

**Include / exclude:** all directories, key files (entry points, configs, READMEs), and
files needing manual configuration. Never gitignored content — except the sanctioned
dotfiles: `.envrc`, `.env.example`, `.editorconfig`, `.nvmrc`/`.node-version`/
`.tool-versions`, `.dockerignore`, `.prettierrc`/`.eslintrc.*`, `flake.nix`/`shell.nix`.

**Summary sync:** `PROJ-LAYOUT.summary.md` mirrors the main doc's tree (brief
annotations allowed). Whenever the main tree changes, the summary changes with it —
same hierarchy, obsolete entries removed.

**Maintenance checklist (walked at s6):** tree reflects current structure; summary in
sync; no gitignored files except sanctioned dotfiles; all `layout/*.md` links valid;
descriptions one line; required-setup files clearly marked; updated on structure change.

## Outline format (required sections)

1. `## Drift disposition` — every drift-report line adjudicated: document / extract /
   deliberate (with one-line reason). Cite `{runs_dir}/drift-report.txt`.
2. `## Section plan` — ordered list of main-doc sections to add/modify/delete, each with
   the evidence path it responds to.
3. `## Extraction & summary plan` — which `layout/*.md` files are created or updated,
   and what moves in the summary.
4. `## Size projection` — the projected final main-doc line count; must be < 150.

If the projection exceeds 150 lines, add extractions until it does not — do not plan to
violate the bound and "fix it later".
