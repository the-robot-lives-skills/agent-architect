# s5 — Delete approved drop candidates (USER CONSENT GATE)

`confirmation: user` is set on this step: the runner waits for explicit approval BEFORE
deleting anything. s4's recorded approval is the scope; anything not on the user's
approved list does not get deleted here, whatever its classification says.

## Before deleting: capture the escape hatch

A branch delete is recoverable only through the tip sha. Record it first, per branch:

```sh
git -C {inputs.repo_path} rev-parse <branch>   # full 40-char sha → {runs_dir}/action-log.md
```

## Delete (local)

```sh
git -C {inputs.repo_path} branch -D <branch>
```

`-D`, not `-d`: drop candidates are cherry-clean, which `-d` (merged-by-history)
rejects for squash remnants — that rejection is the trap, not a safety feature; the
classification is the safety.

Log each deletion in `{runs_dir}/action-log.md` under `## Deletions`:

```
- <branch> @ <full-sha> — drop (cherry clean, 0 patches missing from base)
```

If nothing was approved for deletion, create the file anyway with a
`## Deletions — none (user approved no deletions)` line: the m3 gate requires the
file to exist.

## Worktree-pinned branches: defer, never force

A pinned branch's delete will fail with "checked out at …" — that is the guard
working. Do **not** `git worktree remove --force` to get past it. Worktree teardown is
the user's separate decision; log the deferral instead:

```
- <branch> — DEFERRED: worktree-pinned at <path>; teardown pending user decision
```

## Remote deletions (only if {inputs.remote_deletes} is true)

This needs its own explicit confirmation, separate from the local-delete approval —
state the exact remote refs (`origin/<branch>`) and wait for the user's yes:

```sh
git -C {inputs.repo_path} push origin --delete <branch>
```

Log remote deletions distinctly from local ones. `false` (the default) or a declined
confirmation → skip, log "remote deletions not requested/declined".

## After deleting

Re-run the enumeration; every surviving cherry-clean branch must be worktree-pinned or
explicitly user-declined — name them in the run log. That statement is the step's
done-when evidence.
