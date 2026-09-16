# Branch Typology — verdicts, signals, and the lessons behind them

The decision surface for s3 (classification). Every verdict here traces back to a real
sweep incident; read the lessons once and the decision tree will make sense.

## Verdicts

| Verdict | Meaning | Fate |
|---|---|---|
| `drop` | Nothing of value is unmerged: the branch's content is already on base | Delete after user consent; record tip sha first |
| `stale-gitlink` | Monorepo branch whose diff is only submodule pointer bumps | NEVER merge — document why, delete only with consent |
| `keep` | Real work that base does not have, or a live lane | Leave, or land via PR if the user approves |

A branch can be `drop` AND worktree-pinned (its content is on base but a worktree sits
on it): classify `drop`, then **defer the deletion** until the user tears the worktree
down — never force-remove a worktree as a side effect of branch hygiene.

## The evidence columns

### `git cherry` — content vs history

`git cherry <base> <branch>` lists the branch's patches, marking with `+` each one base
does not have (by patch-id) and `-` each one it does.

- **Zero `+` lines = clean.** The branch's *content* is on base even though its
  *history* is not. This is the squash-merge remnant signature: the PR was squash-merged,
  so `git log base..branch` still shows commits and every naive "unmerged branches"
  listing flags it — but there is nothing left to merge. Delete candidate.
- **Any `+` lines = dirty.** Real divergent work. Sub-classify by the signals below.

**Why this is step zero:** the 09-01 fleet sweep found the pre-sweep inventory's
"unmerged" flags were mostly WRONG — fast-os's 48 branches, tobornalp and drafts-era
branches were all already squash-merged or absorbed by restructures. Merging a
squash-remnant re-applies old patches over their evolved forms; the learns
"28-commit integration chain" looked mergeable until cherry+content-check showed it had
shipped via an evolved PR — merging it would have REGRESSED shipped work. One
superseded monorepo branch's 17 stale submodule pins would have rewound the entire
fleet. Hence: cherry first, always.

### Ahead count

`rev-list --count base..branch` — commits base lacks by history.

- `ahead=0`: fully merged by history (merge commit or fast-forward). Trivial `drop`.
- `ahead>0, cherry clean`: squash remnant. Trivial `drop` (content on base).
- `ahead>0, cherry dirty`: the interesting case — apply the signals.

### Worktree pinning

`git worktree list` names every branch checked out anywhere. A pinned branch cannot be
deleted without removing its worktree, and a worktree may hold uncommitted state.
Deletion of pinned branches is **deferred**, never forced, and the worktree teardown is
the user's call.

## Signals for dirty branches (keep vs drop vs stale-gitlink)

Apply in order; first match wins:

1. **Monorepo pointer-only diff** — on a repo with `.gitmodules`, if
   `git diff --name-only <base>...<branch>` shows only submodule paths (no regular
   files), it is a gitlink-bump branch → `stale-gitlink`. Old pins = fleet rewind.
   Document the pin delta in the row's evidence cell; never merge.
2. **Unrelated history** — `git cherry` errored or the branch shares no merge-base
   with base → treat as `keep` and flag for human decision; `--allow-unrelated-histories`
   merges are a separate conversation (the secret-bucket `mono-repo-dev` case).
3. **Live lane** — branch committed to within the last ~2 weeks, or has an open PR, or
   is checked out in an active worktree → `keep` (active lanes from past sweeps:
   NoizuPromptLingo `fix/f1-f4`, therobotplans `approvals/shared-key`, run-claude
   `mono-repo-dev`).
4. **Open PR against base or an epic branch** — the branch's fate is that PR's fate →
   `keep`, note the PR number; consolidation happens when the PR closes.
5. **Superseded content** — the branch's `+` patches are all present on base in evolved
   form (check `git cherry` on the *feature* level, or diff a key file against base) →
   `drop` with the supersession noted; merging would regress (the learns #16 lesson).
6. **Dirty worktree on the branch** (checked out somewhere with uncommitted changes) →
   `keep` until the WIP is resolved. WIP resolution follows the standing directive:
   **never discard — commit and push** to a `wip/<topic>` or `archive/<topic>` branch
   (the sep-1 sweep preserved 32 fast-os docs branches and a pos-app near-complete
   materialize this way). **No `git stash`** — stash pop conflicts and lost changes are
   a known failure mode; go straight to add/commit/push.
7. **Otherwise** — stale experiment, no PR, no activity, dirty patches → `drop`
   candidate, but say what the patches were in the evidence cell so the user can veto
   with one glance.

When two signals conflict (e.g. old date but an open PR), classify `keep` and note the
doubt. A false keep costs one review later; a false drop costs work.

## Shared-checkout hazard

If two agents may share the repo (worktree collision incidents), re-check `git log` and
`git status` right before each mutation and commit increments promptly — a foreign
in-flight change means someone else is active on the repo. Never blind-revert shared
state to "clean up".

## Format note for classification.md

Rows are markdown table rows the m2/m4 gates diff against enumeration output — the
branch cell (column 2) must match the enumeration's first column **verbatim**, including
the `<submodule>/` prefix in fleet mode:

```
| <branch-as-enumerated> | drop | cherry clean (0 + patches), last commit 2026-07-xx |
| <branch-as-enumerated> | stale-gitlink | diff touches only submodule pins; pins would rewind fleet |
| <branch-as-enumerated> | keep | open PR #N; owner @user, active 09-xx |
```
