# s6 — Land the docs PR per the repo's branch convention (USER GATE)

**(No-op in drift-check-only mode.)**

`confirmation: user` — the runner waits for explicit approval BEFORE branching,
committing, or pushing anything. Say what will land (file list, diffstat, target
repo and branch) and wait for the yes.

## Which repo owns docs/ decides the shape

| Owning repo | Branch shape | PR target |
|---|---|---|
| Portfolio submodule (own remote) | worktree off **develop** per the canonical convention (`.claude/worktrees/<name>/`, created from the repo's own `.git`, `deps`/`_build` symlinked if it is an Elixir project — docs-only runs usually need neither) | PR → **develop** |
| Monorepo root (trl-infra) | work directly on **main** — never branch, never worktree | direct commit on main |
| Project-local repo (any other layout) | follow that repo's own convention; state it in the run log | per its convention |

Commit message: conventional `docs(arch): ...` style, body summarizing the
drift fixed; attribution lines per the session's standing rules. Never commit
`.claude/worktrees/` contents or run artifacts.

**This step is `idempotent: false`** — pushing and PR-opening are not re-runnable
actions. If it fails mid-way (push succeeded, PR open failed), resume re-verifies
and completes the missing half; it does not push twice.

## What to report back (s7 consumes this)

- the branch name
- the PR URL (or the commit sha for a direct-main landing)
- the diffstat (files touched, +/- lines)

## Gate

Judge-checked: the runner states the branch and the PR URL or commit sha in the
run log. In drift-check-only mode this step's check is a no-op — nothing landed
and nothing should have.
