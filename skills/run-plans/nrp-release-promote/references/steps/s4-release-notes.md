# s4 — Draft release notes

Produce `releases/{inputs.repo_name}/release-notes.md` — the substance of the release
PR body. Style: `{inputs.release_notes_pref}` (default: merged PR titles grouped by
type, one line of context per group).

## How to gather the content

1. Range: everything on `origin/develop` that is not yet on `origin/main`:
   ```
   git -C {inputs.repo_path} fetch origin -q
   git -C {inputs.repo_path} log --oneline origin/main..origin/develop
   ```
2. Prefer PR-level truth over raw commits (squash merges make one commit per PR):
   ```
   cd {inputs.repo_path} && gh pr list --base develop --state merged --limit 50 --json number,title,mergedAt,url
   ```
   Cross-check against the log range; drop PRs already released (merged before
   `origin/main` tip's date, or present in the previous release record).
3. Group by conventional-commit prefix in the title: `feat` → Features, `fix` → Fixes,
   everything else → Chores & Maintenance. Within a group, newest first, format:
   `- #123 title`.

## Required structure (the gate counts `^## ` sections — need >= 3)

```markdown
# Release notes — <repo_name> (<date>)

## Features
- #<n> <title>
  <one line of context when the title alone is not self-explanatory>

## Fixes
- #<n> <title>

## Chores & Maintenance
- #<n> <title>

## Release checklist
- [ ] develop CI green at <short sha>
- [ ] merge with a regular merge commit (never squash)
- [ ] chart tag bump expected from CI after merge
```

This is a rewrite-every-time artifact (idempotent): regenerate the whole file from the
range on re-run, never append.

## Honesty rules

- Never invent a changelog entry from a commit title alone if the diff contradicts it —
  open the PR diff when a title is ambiguous.
- If the range is empty (nothing to release), stop the run: there is no release to
  promote. Do not emit an empty notes file.
