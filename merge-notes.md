# merge-notes — sep-1 branch sweep (2026-09-01)

Claude Code skills repo. Swept per the 2026-09-01 branch-sweep recipe (session 58fc679b).

- **Base**: `origin/main` @a10eb5f (2026-09-01) — freshest tip among origin/develop / origin/main / origin/mono-repo-dev by commit date.
- **sep-1 tag**: created@a10eb5f (points at base tip).
- **develop**: created@a10eb5f — trunk going forward; local main fast-forwarded to origin: no.

## Review/merge sequence
1. No open PRs and no consolidation needed for this repo — nothing to merge. `develop` is the trunk; future work branches from it.

## Skip/ignore list
- `mono-repo-dev` — stale mono-repo-era snapshot, local=remote @dca0c26, unmerged. Left intact by policy; safe to ignore, do not merge without a reconciliation pass.
- Remote branches confirmed merged into develop but NOT deleted (remote deletion withheld pending user approval — safe to delete): feat/media-generator-skill feat/media-generator-skill(remote-only,MERGED-candidate-for-remote-delete).
- Deleted locally as fully merged into develop (ancestor / cherry-empty / diff-empty): feat/media-generator-skill.
- Kept (not merged into develop — review separately, do not delete): codex(remote-only).

## Open PRs
| # | branch | base | what |
|---|--------|------|------|
| — | none | — | no open PRs in this repo |
