# Mode Development & Capabilities

## Overview

The **Plugin Mods** system (see the official documentation at `https://code.claude.com/docs/en/plugins/mods/overview`) enables developers to create *modes* – lightweight, runtime‑configurable extensions that can alter the behaviour of a host application without requiring a full plug‑in rebuild.  Modes are defined as declarative descriptors that the host loads at start‑up, merging them into the existing extension point configuration.

Key capabilities:
- **Dynamic activation** – modes can be toggled on or off via a configuration file or a UI control, without restarting the host.
- **Scoped permissions** – each mode declares a capability set (e.g. `ui`, `network`, `filesystem`) which the host enforces at load time.
- **Hot‑reload** – the host watches the mode descriptor directory; any change triggers an immediate re‑evaluation of the mode, allowing rapid iteration.
- **Version negotiation** – modes may target a specific version of an extension point, falling back to compatible implementations when needed.

## Development Workflow

1. **Create a mode descriptor** – a JSON/YAML file placed under `<host>/mods/`.  The descriptor includes:
   - `id`: unique identifier (e.g. `my-plugin:dark-theme`).
   - `version`: sem‑ver of the target extension point.
   - `capabilities`: list of requested permissions.
   - `hooks`: mapping of extension‑point names to the mode's implementation (function name or script path).
2. **Hook into the plugin‑authoring skill** – use the existing `plugin-authoring` skill to scaffold the descriptor and generate any required stub code.  The skill will:
   - Validate the schema against `references/manifest-schema-guide.md`.
   - Add the descriptor to the host's `mods/` directory.
   - Update the host's registry (`plugin‑registry.json`) to include the new mode.
3. **Run the host in development mode** – start the host with the `--dev‑mods` flag (or enable via the host’s UI).  The host will load all descriptors, apply any hot‑reload watchers, and expose a debug UI where you can toggle the mode.
4. **Iterate** – edit the descriptor or the implementation script.  The host automatically detects changes, validates them, and applies the updated behaviour.  Use the `plugin‑authoring` skill’s `debug‑mode` sub‑command to emit diagnostic logs.
5. **Publish** – once stable, promote the mode to a regular plug‑in package.  The descriptor can be bundled into the plug‑in’s `manifest.json` and distributed via the host’s plug‑in marketplace.

## Hooking into `/plugin-authoring`

The `plugin-authoring` skill provides a set of sub‑commands that streamline mode creation:

- `scaffold-mode <name>` – generates a starter descriptor and a stub implementation file.
- `validate-mode <path>` – runs the descriptor against the host’s schema, reporting any mismatches.
- `install-mode <path>` – copies the descriptor into the host’s `mods/` directory and updates the registry.
- `debug-mode <id>` – enables verbose logging for a specific mode, useful for tracing hook execution.

Example usage:
```bash
plugin-authoring scaffold-mode dark-theme
plugin-authoring validate-mode ./mods/dark-theme.yaml
plugin-authoring install-mode ./mods/dark-theme.yaml
plugin-authoring debug-mode dark-theme
```

These commands are implemented as **sub‑tasks** of the `plugin-authoring` skill, so you can invoke them directly from the CLI with `claude /plugin-authoring <sub‑command>`.

## Best Practices

- **Minimal permissions** – request only the capabilities your mode truly needs; the host will reject over‑privileged descriptors.
- **Stateless hooks** – design hook implementations to be idempotent and side‑effect free; the host may reload them multiple times.
- **Version resilience** – prefer backward‑compatible changes; use the `adapter‑layer` pattern when introducing breaking API changes.
- **Testing** – provide a `mode‑test` script that runs the host in a sandboxed environment, toggling the mode on/off to verify behaviour.
- **Documentation** – always include a `README.md` alongside the descriptor describing the purpose, required permissions, and any UI impacts.

## Resources

- Official Mods Overview: https://code.claude.com/docs/en/plugins/mods/overview
- `plugin-authoring` skill reference: see `references/agent-playbook.claude-code.md` for the command catalogue.
- Example mode descriptors are in `references/patterns/registry-patterns.md`.

---
*This document is part of the `plugin-architect` skill and will be kept in sync with the `plugin-authoring` skill as new capabilities are added.*