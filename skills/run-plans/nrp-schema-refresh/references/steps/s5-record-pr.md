# s5 — Write the Refresh Record and Open the Docs PR

Milestone m5. This step is `confirmation: user` — it pushes a branch and opens a PR on
the target repo (outward-facing). It merges nothing, ever: promotion belongs to
**nrp-release-promote**.

## 1. Detect the repo class and pick the branch path

- **Monorepo root** (trl-infra checkout): work on `main` directly. No worktree, no
  feature branch, no fork — house rule. Commit the docs change on `main` and push.
  Record `Committed: <sha> on main`.
- **Submodule / nested portfolio repo** (own remote): use the canonical worktree
  convention — `git -C <repo> worktree add .claude/worktrees/<name> -b <branch>
  {inputs.pr_base}` (branch name like `docs/schema-refresh-<yyyymmdd>`), symlink
  `deps`/`_build` if it's an Elixir project needing a compile check (a docs-only
  change usually doesn't), commit there, push the branch, open a PR targeting
  `{inputs.pr_base}` (default `develop`). Record `PR: <url>`.
- Never target `main` in a submodule; never merge or squash anything from this run —
  release PRs (`develop` → `main`) are manual merges by the user, and CI owns tag
  bumps. This run only proposes.

## 2. Commit hygiene

- Verify branch + clean index before any git write; no `git stash`.
- Commit message: `docs(schema): refresh PROJ-SCHEMA to current data layer` style,
  one line on the drift classes resolved; end with the co-author line:
  `Co-Authored-By: Loom <loom@therobotlives.com>`.
- Only the schema docs belong in this commit — `docs/PROJ-SCHEMA.md`,
  `docs/PROJ-SCHEMA.summary.md`, any `docs/schema/*.md`. Unrelated working-tree noise
  stays out.

## 3. PR body (submodule path)

State: the drift classes resolved with counts from the register (new / renamed /
dropped / undocumented-detail), the source-of-truth range covered (which changesets),
the bundled checker's exit-0 receipt, and the follow-ups that did NOT land here.
PRs end with `Co-Authored-By: Loom <loom@therobotlives.com>`.

## 4. Write the refresh record

`{runs_dir}/refresh-record.md`:

```markdown
# Schema Refresh Record — <repo>
Run: {run_id} · Date: <date> · Depth: {inputs.depth} · Scope: {inputs.scope}

## Drift Resolved
| Class | Count | Notes |
|---|---|---|
| new | N | ... |
| renamed | N | ... |
| dropped | N | ... |
| undocumented-detail | N | ... |

## Contract Checklist
- [x] dual ERDs (mermaid + plantuml) — evidence: <quoted checker PASS line>
- [x] updated_at convention — evidence: 0 modified_at occurrences
... (each box from the s4 walk, with its evidence)

## Follow-ups
- <owner-shaped next action per unresolved drift item>

PR: <url>            # submodule path
Committed: <sha> on main   # monorepo path
```

Every drift-register item must appear in exactly one of: Drift Resolved, or
Follow-ups. An item in neither fails the acceptance cross-check.

## 5. Handoff

On COMPLETE the runner suggests **nrp-release-promote** (when this refresh rides a
release train). Sibling doc refreshes: **nrp-arch-refresh** / **nrp-layout-refresh**
when the same drift touched architecture or layout docs.
