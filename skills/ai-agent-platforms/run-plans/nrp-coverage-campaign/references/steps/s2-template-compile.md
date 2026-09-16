# s2 — Verify the template DB, then compile smoke

## 1. Template DB: exists, complete, unconnected

The template DB (`{inputs.db_template}`) is the schema-complete source every partition
clones from. All three properties are gate conditions:

```bash
# exists
psql -U {inputs.db_user} -h {inputs.db_host} -d postgres -tAc \
  "SELECT count(*) FROM pg_database WHERE datname='{inputs.db_template}'"
# zero active connections — a connected DB can never be a TEMPLATE
psql -U {inputs.db_user} -h {inputs.db_host} -d postgres -tAc \
  "SELECT count(*) FROM pg_stat_activity WHERE datname='{inputs.db_template}'"
```

- **"Liquibase-complete" means migrated to the current schema head.** A stale template
  poisons every clone downstream (partitions missing recent tables fail their suites in
  ways that look like test bugs). Cross-check the template against the repo's latest
  Liquibase changelog: spot-check the newest changelog's tables/columns exist. If the
  template is stale, run the project's Liquibase against it first — this plan does not
  own schema.
- **THE NEVER-ECTO-CREATE RULE.** Partition DBs are cloned from this template, never
  created by Ecto. Reason: Ecto migrations ALTER tables (e.g. `user_sessions`) that
  Liquibase owns and no Ecto migration creates — a fresh ecto-created partition DB
  fails `mix test` at migration time, by construction. The project's
  `test_helper.exs` `*TestSchema.ensure!` helpers then reconcile residual Liquibase
  lag idempotently on top of a complete clone.
- Sibling campaigns' DBs show up in `pg_stat_activity`; if the template itself is
  connected (someone else's test run), wait or coordinate — never clone from a
  connected DB.

## 2. Compile smoke from the worktree

```bash
cd {inputs.repo_path}/.claude/worktrees/{inputs.worktree_name}/{inputs.app_dir} && mix compile
```

- **Always `cd` into the worktree before any `mix` invocation.** Agent shells reset cwd
  between calls; a bare `mix compile` silently runs in the MAIN checkout against the
  wrong tree.
- **Known worktree compile trap:** Mix's `build_structure` copies dep `include/`/`priv/`
  using relative-symlink math that can break for worktrees nested several levels deep —
  symptom is `epp`/`Record.Extractor` ENOENT errors on `_build/.../include/*.hrl` for
  deps like `jose`. It looks like a dep-version bug but is not. Repair: check
  `_build/test/lib/<dep>/include` for broken symlinks (`file` on it), manually fix the
  relative target or delete `_build/test/lib/<dep>` and recompile. If breakage persists,
  ask the user before relocating the worktree — do not improvise placement.
- Do not run the full test suite here — that is the baseline step's job, with its own
  partition DB.
