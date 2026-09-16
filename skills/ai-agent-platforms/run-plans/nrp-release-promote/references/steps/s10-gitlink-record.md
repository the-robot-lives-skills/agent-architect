# s10 — Gitlink bump and release record

Two outputs: the release record (always) and the monorepo submodule gitlink bump
(only when `{inputs.monorepo_root}` was provided).

## Part 1 — Release record (always)

Write `releases/{inputs.repo_name}/release-record.md`, exactly four `## ` sections
(the gate counts them), rewriting the whole file on re-run:

```markdown
# Release record — <repo_name> (<date>)

## Merge
- release PR: <url>
- merge commit: <full sha> (regular merge, 2 parents)
- develop head released: <short sha>  (or: squash-merged PR #<n> for <branch>)
- merged by: <user | user-authorized agent, consent context one-liner>

## Chart
- image tag: sha-<7> (set by CI bump commit <short sha>, [skip ci])
- CI run: <url or run id> — success

## Deploy
- ArgoCD app: <name> (ns infra)
- sync revision: <short sha of bump commit> — Synced / Healthy confirmed at <time>
- triage notes: <none | one line per incident and remedy>

## Smoke
- <url> — HTTP <code>, marker "<marker>" <found|not found>
- <skipped — no smoke target provided>
```

Pull each value from the run log / gate evidence of this run; never re-derive from
memory. This file is the input to any future incident review — precision over prose.

## Part 2 — Monorepo gitlink bump (conditional)

Only when `{inputs.monorepo_root}` is set. This updates monorepo checkouts; it does NOT
deploy anything (the release already happened via the product repo's main).

```
git -C {inputs.monorepo_root} submodule status | grep <repo path>   # shows '+' when stale
git -C {inputs.monorepo_root} add <submodule path>
git -C {inputs.monorepo_root} commit -m "chore: bump <repo_name> gitlink to <short sha> (release <date>)"
git -C {inputs.monorepo_root} push origin main
```

Rules:

- Monorepo work happens **on main, directly** — no branch, no worktree, no fork at the
  monorepo root (hard rule).
- Search before commit: if the gitlink already points at the release sha
  (the gate's `submodule status | grep "^ <sha>"` check), do nothing and say so —
  the no-op is a pass, not a failure.
- Never `git push --force`, never commit unrelated staged changes that happen to be in
  the monorepo index — stage only the submodule path. If the index is dirty with other
  work (shared checkout), stage your path explicitly and commit only it; if that is not
  possible cleanly, skip the push, record why, and surface it to the user.
- The verify line `git -C {inputs.monorepo_root} submodule status | grep -q "^ $(git
  -C {inputs.repo_path} rev-parse HEAD)"` assumes the local submodule checkout sits at
  the release sha — `git -C {inputs.repo_path}` must be clean and on the release state
  when this step runs.

## Do not delete or archive anything

The plan leaves the worktree/repo as it found it, minus the release. No branch cleanup
on the product repo is part of this plan (feature branches are cleaned by their own
workflow, not by the release).
