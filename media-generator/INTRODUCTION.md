# media-generator — Consumer Contract

Read this before `SKILL.md`. It is the I/O contract: what this skill is for, what it expects, and what it produces.

## What it is

A Claude Code skill for authoring **`.media.prompt`** files (asset-prompt-payload schema **v0.4**) and driving the **`generate-media-prompt`** CLI to turn those files into generated assets on disk.

## When to reach for it

- You need to write or edit a `.media.prompt` file.
- You need to actually generate an asset (image, music, voice, video, code) from a prompt file.
- You need to run the CLI in any mode — single file, directory, recursive pick, variants, dry-run, refine, or the `lab` web UI.
- You need to reason about provider selection (Gemini/Imagen vs qwen-image for images, quality tiers) or eval gating.

## Inputs

- A target asset or intent (e.g. "a landing hero", "an OG image", "a mascot", "background music").
- Optionally: an existing `.media.prompt` file to edit or run, or a directory of them.
- Optionally: provider/quality preferences (otherwise per-prompt `service:`/`quality:` decides).

## Outputs

- One or more authored `.media.prompt` YAML files, placed per convention (`media/<id>.media.prompt` or `<stem>.<ext>.media.prompt`).
- Generated asset files beside their prompts (`hero.media.prompt` → `hero.png`), when the CLI is run.
- An eval report (pass/fail per criterion) when an `eval` block is present.

## What it assumes

- The `generate-media-prompt` binary is on `PATH` (`~/.local/bin/generate-media-prompt`). If absent, the skill authors files but cannot generate.
- Relevant provider API keys are set in the environment; the CLI filters candidates by which keys exist.
- The canonical schema lives at `../shared/asset-prompt-payload-schema.md` — this skill references it, it does not redefine it.

## Provider stance

Neutral. Providers are documented as tradeoff-equivalent options and per-prompt `service:`/`quality:` (or CLI `--service`/`--model`) is the decider. Note: there is no Grok image provider — grok exists only as `grok-video`; image candidates are `gemini` (Imagen tiers, plus the `gemini-2.5-flash-image` reference-image path) and `qwen-image`.

## What it is NOT

- Not a redefinition of the schema (the shared doc is authoritative).
- Not a design tool — `user-experience-engineer` decides *what* art is needed; this skill produces it.
- Not a CDN/streaming/encoding tool — that is `media-solution-architect`.
