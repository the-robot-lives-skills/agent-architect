# mods/ — Claude Code mods (function-hook plugins)

A **mod** is a Claude Code plugin that changes or extends Claude's own session
behaviour — panels, status bands, toasts, tool-call hooks, polling bridges —
authored against the `claude-code` hooks API (`register.ts(x)` +
`hooks/hooks.json` + `.claude-plugin/plugin.json`). This directory holds the
repo's mods; each subfolder is one standalone mod.

## Current mods

| mod | what it does |
| --- | --- |
| [`pubsub/`](./pubsub/) | Bridges the agent-kit broker plane (tobor MCP) into the session: poll transport, toast always, provenance-quoted injection for configured event kinds. |

## Installing a mod

Claude Code discovers mods from the dev-mods watch folder
(`~/.claude/dev-mods/<session-uuid>/<mod-name>/`). Install from this repo by
symlinking — never copy — so repo edits and the session stay in sync:

```bash
ln -sfn "$(pwd)/mods/pubsub" ~/.claude/dev-mods/<watch-folder-uuid>/pubsub
```

The engine picks the mod up when the turn that created the link ends
(hot reload). One-off load without installing:
`claude --plugin-dir mods/pubsub`.

## Testing / validating

```bash
claude plugin test mods/pubsub      # run the mod's *.test.ts suite
claude plugin validate mods/pubsub  # static check of manifest + hooks source
```

`mods/pubsub` currently passes **88/88** tests. Generated editor types under
`.claude-plugin/types/` are engine-written and gitignored — they regenerate on
load; never edit or commit them.

## Catalog

`catalog.yaml` is keyed to `skills/` entries and has no mods section; mods are
deliberately NOT forced into it (they are Claude Code plugins, not llm-toolkit
skills). This README is the mods registry.

## Note on provenance

`mods/pubsub` originated in the `agent-kit-mcp` repo (`mods/pubsub` there
remains, kept as-is); the skills repo copy is the installed/upstream home as of
2026-11-12. Keep the two in sync or prune the other copy deliberately.
