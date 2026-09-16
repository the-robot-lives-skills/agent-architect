# nrp-layout-refresh — Introduction

An executable run plan that takes a repository's `docs/PROJ-LAYOUT.md` from stale to
conformant — where things live, submodule/section map, path conventions — verified
mechanically rather than by eyeball, and leaves a refresh record behind.

## What a run produces

- **`docs/PROJ-LAYOUT.md`** (in the target repo) — refreshed main layout doc: every
  documented path resolves on disk, under the contract's 150-line bound.
- **`docs/PROJ-LAYOUT.summary.md`** — the summary companion, tree-synced with the main
  doc.
- **`docs/layout/*.md`** — extraction files for directories too dense for the main doc
  (per the structure contract's triggers).
- **Run records** (beside the run log): `drift-report.txt` (mechanical on-disk vs
  documented diff), `layout-outline.md` (dispositioned section plan), and
  `layout-refresh-record.md` (drift found, sections changed, files touched, PR
  disposition, residual debt).
- Optionally, a PR carrying the refresh (user-gated; without consent the diff is left
  uncommitted).

## What a run needs (inputs)

| Input | Required | Purpose |
|---|---|---|
| `repo_path` | yes | absolute path to the repo checkout to refresh |
| `depth` | no (default `full`) | drift-scan depth (`full` or an integer) |
| `pr_base` | no (default empty) | base branch for the refresh PR; empty = leave diff uncommitted |

## Preconditions

- `git`, `python3` on PATH (`gh` only when opening a PR) — preflight blocks otherwise.
- The repo follows the PROJ-LAYOUT convention: `docs/PROJ-LAYOUT.md` exists.
- Clean working tree in the target repo, run from a scratch/work directory (run
  artifacts never land inside the target repo).

## The two hard rules

- **Documentation only:** anything outside `docs/` changing in the target repo stops
  the run.
- **No automatic commits/PRs:** the commit-and-PR step waits for explicit user consent
  every run.

## Related

- Upstream contract: the **update-layout-doc** command (NoizuPromptLingo
  `commands/update-layout-doc.md`)
- Doc-family sibling: **nrp-arch-refresh** (declared forward reference)
- Release lane handoff: **nrp-release-promote**
- Manifest schema: **run-planner** (`references/plan-manifest-spec.md`)
