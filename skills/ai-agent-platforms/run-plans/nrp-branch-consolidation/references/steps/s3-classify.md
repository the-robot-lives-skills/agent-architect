# s3 — Classify every branch with evidence

Produce `{runs_dir}/classification.md`: one verdict row per enumerated branch, zero
gaps. The decision tree lives in **references/branch-typology.md** — apply it in order;
this guide covers evidence discipline and the per-verdict commands.

## Row format (gate-load-bearing)

The m2 and m4 gates diff this file's branch column against a fresh enumeration. Column
2 must match the enumeration's first column **verbatim** (fleet mode: keep the
`<submodule>/` prefix):

```
| <branch-as-enumerated> | <drop|stale-gitlink|keep> | <evidence, one line> |
```

## Evidence per verdict

### drop

The evidence must show *why nothing is lost*. For cherry-clean rows, quote the actual
proof — the count of patches base lacks:

```
$ git -C {inputs.repo_path} cherry {inputs.base_branch} <branch> | grep -c '^+'
0
```

Record that command and its `0` (or `ahead=0`) in the row. The gate's judge-check
quotes one of these rows verbatim — so make each row self-sufficient: cherry status +
last-commit date + one line on what the branch was.

For superseded-content drops (typology rule 5), say what superseded them and where it
landed ("features shipped evolved via PR #11 — merging would regress").

### stale-gitlink

Show the pointer-only diff and the hazard:

```
$ git -C {inputs.repo_path} diff --name-only {inputs.base_branch}...<branch>
Portfolio/Apps/AI/agent-kit-mcp
Portfolio/Utilities/source/media-tool      # only submodule paths
```

Plus the pin delta (which submodules would move, and how far behind they are). The
never-merge reason goes in the row — an old pin set rewinds the fleet. Never merge.

### keep

Name the live signal: open PR number, last-commit date, active worktree, or the
conflicting-signals doubt ("old date but PR #N open — keep pending PR fate"). WIP
material stays `keep` until resolved; resolution is commit-and-push to `wip/`, never
stash, never discard.

## Discipline

- **Every branch gets a row** — including `ahead=0` and pinned ones. A pinned drop
  candidate is `drop` with a `deferred: worktree-pinned` note in its evidence; the
  deletion step defers it, not the classification.
- **When unsure, `keep`.** A false keep costs one review; a false drop costs work.
- Shared-checkout suspicion: re-check `git log`/`git status` before writing verdicts
  that imply deletion — an active collaborator changes the answer.
- This is the step where **principal-engineer** loads (contested calls, near-duplicate
  branches that could collapse into one consolidation PR). If it is absent, the
  plan.yaml fallback applies the typology tree verbatim and resolves doubt to keep.
