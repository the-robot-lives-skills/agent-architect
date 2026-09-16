# s6 — Land approved keepers via PR (USER CONSENT GATE)

`confirmation: user` is set. Only keepers the user approved for landing in s4 get
acted on here — the rest remain as documented keeps, untouched.

## The default path: PR, never direct merge

Feature branches target the base branch (`origin/develop` by fleet convention) through
a PR — direct merges to the base branch are not this plan's business:

```sh
cd {inputs.repo_path}
git fetch origin
# check for an existing PR first — reuse, don't duplicate
gh pr list --head <branch> --state open
# otherwise open one against the base branch
gh pr create --base <base-branch-name> --head <branch> \
  --title "<branch>: <one-line summary>" \
  --body "Consolidation sweep landing. Source branch: <branch>. <evidence summary from classification>"
```

`--base` takes the branch NAME (e.g. `develop`), not the `origin/`-qualified ref.

If the branch has no diff against base that a maintainer would want (stale experiment
being force-landed), stop and ask — do not open a PR you would not defend.

## Near-duplicate keepers

Where principal-engineer (or the typology) flagged several branches carrying the same
work, prefer **one consolidation branch** receiving the surviving patches (via the
fleet's epic-branch convention) over N competing PRs. Note the grouping in the action
log. No cherry-pick shortcuts when a plain merge works — fix the branch, then merge.

## WIP keepers: preserve, don't land

A keeper with dirty worktree state that the user wants preserved but not landed:
commit and push to `wip/<topic>` or `archive/<topic>`:

```sh
git -C <worktree-or-repo> add -A && git -C <worktree-or-repo> commit -m "wip: preserve during consolidation sweep" && git -C <worktree-or-repo> push origin HEAD
```

**No `git stash`** — the standing directive is add/commit/push directly; stashing is a
known lost-work path. Log every pushed WIP branch (name + sha) in the action log. Never
discard changes to make a branch "clean".

## Hard exclusions

- **stale-gitlink branches are never merged and never PR'd** — their submodule pins
  would rewind the fleet. They don't appear in this step at all.
- **No direct merges to the base branch** — the m3 gate inspects the action log for
  any merge commit authored by this run and must find none.
- A keeper whose landing the user declines: log the decline verbatim, move on.

## Log everything

Under `## Landings` in `{runs_dir}/action-log.md`: PR URL per keeper, or the
decline/deferral entry with its reason.
