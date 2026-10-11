# run-plans — nrp-* executable run-plan family

33 gate-checked, resumable runbook skills (`noizu.run-plan/v1`), authored and executed via
[run-planner](../run-planner/). Full index: `catalog.yaml` (category
`plans`) or `ls nrp-*`.

## Layout

- `nrp-<name>/` — the plan skills themselves (canonical homes; `plan.yaml` manifests).
- `_shared/` — cross-plan prose references shared by several plans (not plans themselves, not
  symlinked into `all/`). Currently: `media-assets.md`, the media-tool contract for every
  plan that produces graphical assets.
- `all/` — **symlink index**: one relative link per plan (`all/nrp-<name> -> ../nrp-<name>`).
  This is the reference/install surface: point an installer, harness config, or a
  `skills[].ref` path at `skills/ai-agent-platforms/run-plans/all/` once instead of registering 33 entries
  individually in `~/.claude/skills` / Codex / Grok.

### Install / reference via all/

```sh
# single-point install: symlink the index itself where a flat skills dir is wanted
ln -s /path/to/skills/ai-agent-platforms/run-plans/all/nrp-release-promote ~/.claude/skills/nrp-release-promote

# or iterate the index from any harness config / installer
for link in /path/to/skills/ai-agent-platforms/run-plans/all/*; do install-skill "$link"; done
```

Links are **relative** (clone-portable). Keep `all/` in sync when plans are added or
removed:

```sh
cd skills/ai-agent-platforms/run-plans && for d in nrp-*; do [ -d "$d" ] && ln -sfn "../$d" "all/$d"; done
```

`all/` holds only links — never author a plan inside it; plans live one level up.
