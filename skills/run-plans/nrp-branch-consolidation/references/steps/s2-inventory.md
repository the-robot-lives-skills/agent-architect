# s2 — Enumerate branches and write the inventory

## Run the enumeration

The bundled tool does the work — never hand-roll the listing:

```sh
sh {plan_root}/bundled/list-unmerged.sh {inputs.repo_path} {inputs.base_branch} '{inputs.scope_filter}'
```

Output is one TAB-separated line per branch:

```
<branch>  <tip-sha>  <ahead>  <cherry>  <pinned>
```

- **Single repo:** one listing for `{inputs.repo_path}`.
- **Fleet mode** (`{inputs.repo_path}` contains `.gitmodules`): the tool sweeps every
  checked-out submodule and prefixes each branch with `<submodule-path>/`. Submodules
  that are not checked out or lack `{inputs.base_branch}` are skipped with a stderr
  note — copy those notes into the inventory's caveats section.

Before running, make sure each in-scope repo has fresh refs (fleet mode: loop
`git -C {inputs.repo_path} config --file .gitmodules --get-regexp '\.path$'` and
`git -C <repo>/<sub> fetch origin --prune` for each) — cherry and ahead counts are only
as fresh as the last fetch.

## Write `{runs_dir}/branch-inventory.md`

Structure it so the gates can grep it:

1. **Header** — date, `{inputs.repo_path}`, `{inputs.base_branch}`, `{inputs.scope_filter}`,
   fleet or single-repo mode.
2. **Summary counts** (these exact line shapes — the m1 gate greps them):

   ```
   merged: <N>        # ahead=0 (history fully merged)
   squash-clean: <N>  # ahead>0 but cherry clean (content on base, history not)
   divergent: <N>     # cherry dirty (real unmerged patches)
   total-unmerged: <N>  # squash-clean + divergent
   ```
3. **Full table** — every enumerated branch, one row each, all five columns verbatim
   from the tool. Include ahead=0 branches: they are trivial drop candidates and the
   consolidation report must account for them.
4. **Caveats** — skipped submodules, fetch anomalies, dirty working trees observed.

The `divergent:` line must equal a fresh recount — the gate re-runs the tool and
compares. If the two disagree, refs moved mid-run: re-fetch and rewrite the inventory.
