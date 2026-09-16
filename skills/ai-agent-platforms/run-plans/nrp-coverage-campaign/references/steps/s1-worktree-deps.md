# s1 — Create the campaign worktree + deps symlink

## 1. Fetch and fork from the origin ref

```bash
git -C {inputs.repo_path} fetch origin -q
git -C {inputs.repo_path} worktree add \
  .claude/worktrees/{inputs.worktree_name} \
  -b campaign/coverage-{inputs.worktree_name} \
  {inputs.target_branch}
```

- **Fork from the origin ref, never the local one.** `{inputs.target_branch}` defaults
  to `origin/develop` deliberately: a bare `develop` resolves the LOCAL ref, which is
  often stale, and the campaign would silently build its baseline on old code.
- The worktree lives inside the repo at `.claude/worktrees/<name>/` per the canonical
  worktree convention; `.claude/worktrees/` is gitignored everywhere.
- If the worktree already exists (resume), verify instead of recreate: HEAD must be a
  descendant of `{inputs.target_branch}` (the m1 verify). If the target branch moved
  far ahead, ask the user before rebasing — a rebase invalidates parked wave deltas.

## 2. Symlink deps to the main checkout (absolute path)

```bash
ln -s {inputs.repo_path}/{inputs.app_dir}/deps \
      {inputs.repo_path}/.claude/worktrees/{inputs.worktree_name}/{inputs.app_dir}/deps
```

- **Absolute path, pointing at the MAIN checkout's deps.** The worktree never re-fetches
  or recompiles deps; the main checkout owns them.
- **Do NOT symlink `_build`.** The campaign worktree owns its own `_build` — coverage
  runs must be isolated from the main checkout's build artifacts, and the partition
  runs below assume a private test build tree.
- The repo's `.gitignore` typically carries `{inputs.app_dir}/deps/` (trailing slash),
  which does NOT match a symlink named `deps` — the symlink shows untracked. Never
  `git add -A` in this worktree; add explicit paths.

## 3. Record and verify

Record the worktree path, branch name, and resolved campaign base sha in the run log.
Both m1 verifies (worktree exists + descendant-of-target; symlink resolves and points
at a directory) must pass before s2.
