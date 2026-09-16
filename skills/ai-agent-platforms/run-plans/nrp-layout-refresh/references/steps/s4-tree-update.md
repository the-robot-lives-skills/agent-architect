# s4 — Update the main layout doc

Goal: rewrite `docs/PROJ-LAYOUT.md` to match the current tree per the outline —
end-state first, verified by the paths check, not vibes.

## Rules

1. **Regenerate from disk truth.** Walk the actual tree (`tree --gitignore` or
   `fd -t d --hidden --exclude .git` as seeds) — never retype the tree from memory or
   from the old doc. A stale entry that survives is exactly the defect this run exists
   to kill.
2. **Apply the outline.** Every drift-report line has a disposition; every section in
   the plan lands. No drive-by restructuring the outline doesn't call for.
3. **Tree format.** Standard 4-column box-drawing characters (`├── `, `└── `, `│   `),
   root line first. The bundled auditor parses exactly this shape.
4. **Description rules.** One line per entry, on the same line after `#`, saying *what
   it contains*, not how it works. Consistent terminology across entries. Mark
   files requiring manual setup clearly (e.g. `# create from .env.example`).
5. **Extraction placeholders.** Per the outline, collapse extracted subtrees to
   `├── src/    # Application source → [layout/src.md](layout/src.md)` keeping 2–3 key
   subdirectories visible for orientation.
6. **Dotfiles.** Only the sanctioned list (`.envrc`, `.env.example`, `.editorconfig`,
   `.nvmrc`/`.node-version`/`.tool-versions`, `.dockerignore`, `.prettierrc`/
   `.eslintrc.*`, `flake.nix`/`shell.nix`) — never general gitignored content.
7. **Size.** Under 150 lines. If a section edit pushes past it, extract per the trigger
   rules rather than trimming descriptions to fragments.

## Verify before done

```bash
python3 {plan_root}/bundled/layout_audit.py paths {inputs.repo_path}/docs/PROJ-LAYOUT.md
test "$(wc -l < {inputs.repo_path}/docs/PROJ-LAYOUT.md)" -lt 150
```

Zero broken paths and the size bound hold before s5. A broken path here is a doc bug —
fix the doc (or, if the path genuinely should exist but doesn't, that is repo drift:
record it in Residual debt and drop it from the doc).
