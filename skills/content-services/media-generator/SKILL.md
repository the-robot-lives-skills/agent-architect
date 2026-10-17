---
name: media-generator
description: >
  Author .media.prompt files and run generate-media-prompt for images, music,
  voice, video, and code assets. Use for brand/OG/hero art, cascading
  generation, eval criteria, or --refine.
extended_description: >
  Author .media.prompt files and run the generate-media-prompt CLI to generate
  images, music, voice, video, and code assets. Use this skill when the user
  wants to create or edit a .media.prompt file, generate brand art, OG images,
  hero images, icons, mascots, music tracks, voice lines, or video clips from
  prompt files, run generate-media-prompt, prepare media prompts in
  asset-prompt-payload v0.4 YAML, set up cascading dependent asset generation,
  configure eval criteria and provider selection, or iterate on generated
  assets with --refine — even if they don't say "media generator." Also
  trigger when users mention .media.prompt files, asset prompt payload,
  generate-media-prompt, image_gen, Imagen, Grok, Suno, Veo, ElevenLabs,
  eval-gated generation, media prompt YAML, or cascading asset generation.
---

# Media Generator

Author `.media.prompt` files in the canonical asset-prompt-payload v0.4 format and drive the `generate-media-prompt` CLI to actually produce the assets.

> **Inputs:** read `marketing-overview.yaml` at the product repo root if present (schema: [../../business-growth/marketing/references/marketing-overview-schema.md](../../business-growth/marketing/references/marketing-overview-schema.md)) — brand visual refs, audiences, and campaign creative refs feed briefs for marketing assets; don't overwrite marketing-owned fields — propose changes.

## Overview

- **One format, every asset type.** A single `.media.prompt` YAML file describes an image, music, voice, audio, video, component, react-page, html, style-guide, diagram, or document — the type lives *inside* the YAML, not in the extension.
- **Author → place → run → eval → refine.** A repeatable workflow that turns a prompt into a generated, eval-gated, iterated asset on disk.
- **Knows the runtime.** This skill is the home for the `generate-media-prompt` CLI — its flags, invocation patterns, the `lab` web UI, and the env vars that select providers at runtime.
- **Provider-aware.** The v0.4 quality tiers auto-select among candidate providers (filtered by which API keys are set). Images route to `gemini` (Imagen tiers; `gemini-2.5-flash-image` when reference attachments are present — the only reference-image path) with `qwen-image` fallback; there is **no Grok image provider** (grok is video-only).
- **Cascading generation.** `depends_on` forms a DAG the tool resolves topologically, so composites, variants, and post-processing chains generate in the right order.
- **Schema authority is shared.** The full YAML spec lives in `../../../shared/asset-prompt-payload-schema.md`; this skill is the fast reference + the runtime guide.

## Core Philosophy

1. **The file is the contract.** A `.media.prompt` is self-contained and reproducible: prompt, provider hints, output spec, and eval rubric in one versionable file. Prefer editing the file over memorizing CLI incantations.
2. **Generate, then judge.** Always pair a `prompt` with an `eval` block. Eval gating (weighted criteria + fail signals + hard rejects) is what turns "a generated image" into "a shippable asset."
3. **Type inside, not in the name.** The extension is always `.media.prompt`. Declare `type:` in the YAML. This keeps tooling uniform across image, music, voice, video, and code.
4. **Neutral on providers.** Present the providers (Gemini/Imagen, Qwen-image, Suno/Veo/ElevenLabs, etc.) as tradeoff-equivalent options and let per-prompt `service:`/`quality:` (or CLI `--service`/`--model`) decide. Document the override precedence (`--service`/`--model` → YAML `service:` → quality table) so the user, not the skill, picks. Exception: never emit a Grok **image** prompt — `grok-video` is the only Grok provider.
5. **Place assets deliberately.** Repo-root `media/<id>.media.prompt` for standalone marketing art; asset-sibling `<stem>.<ext>.media.prompt` for art that belongs to a specific target file. The tool writes output beside the prompt.

## When to Use This Skill

- **Author a prompt** — "write a `.media.prompt` for the landing hero", "draft a mascot brief", "turn this brand description into an image prompt".
- **Generate an asset** — "generate the OG image", "run the mascot prompt", "make 4 variants and pick the best".
- **Prepare prompts in batch** — "scaffold `.media.prompt` files for every product shot", "set up the glyph set".
- **Cascade / composite** — "generate the base plate, then key out the background", "these icons depend on the palette file".
- **Iterate with eval** — "it added a watermark, regenerate", "tighten the reject rules and rerun".
- **Pick a provider** — "this hero needs to be Imagen-quality", "keep these on Grok", "what does `quality: high` actually select?"

> For the authoritative YAML schema (every key, every type, every override rule), see **shared/asset-prompt-payload-schema** (`../../../shared/asset-prompt-payload-schema.md`).
> For the UX-flavored "when do I need a generated asset" companion, see **user-experience-engineer** (`user-experience-engineer/references/outputs/media-prompts.md`).
> For game-art-specific prompt styling (a Markdown-body variant), see **game-design** (`game-design/references/media-prompt-guide.md`).

## Core Content

### The asset-prompt-payload shape (v0.4)

Every `.media.prompt` is one YAML document (no frontmatter; `#` header comments OK). The essential spine:

| Key | Purpose | Required |
|-----|---------|----------|
| `schema: "0.4"` | Enables migration tooling; pins the format | yes |
| `id` | Unique slug for the asset | yes |
| `type` | `image`/`music`/`voice`/`audio`/`video`/`component`/`react-page`/`html`/`style-guide`/`diagram`/`document` | yes |
| `quality` | `low`/`medium`/`high` — drives automatic provider selection | no (default `medium`) |
| `service` / `model` | Optional advanced provider pinning that bypasses the quality table | no |
| `prompt.text` | The literal prompt (use `\|` block) | yes |
| `prompt.negative` / `prompt.style` | Negative prompts, style guidance | no |
| `attachments[]` | Reference / style / mask / base / overlay inputs | no |
| `depends_on[]` | DAG edges to other prompts (`ref`/`as`/`collapse`/`optional`) | no |
| `output.formats[]` | `format`/`quality`/`filename` | no |
| `output.dimensions` | `width`/`height`/`aspect_ratio` (images) | no |
| `output.duration` | Music/voice/video length (alias `length`) | no |
| `post_processing[]` | `convert`/`resize`/`optimize`/`crop`/`trim`/`normalize`/`render` | no |
| `requirements` | Type-specific constraints | no |
| `eval.pass_threshold` | Acceptance score (default `0.7`) | no |
| `eval.criteria.<name>` | `weight`/`description`/`fail_signals[]` | no |
| `eval.reject_if[]` | Hard-reject rules | no |
| `tags[]` / `product_targets[]` | Discovery + product linking | no |

> This is the fast reference. For every nested field, backward-compat notes (v0.3/v0.2), and the full type-specific `requirements` shapes, see [references/schema-reference.md](references/schema-reference.md) and the canonical [shared schema](../../../shared/asset-prompt-payload-schema.md).

### The generate-media-prompt CLI

```bash
generate-media-prompt <file>              # one asset
generate-media-prompt prompts/            # a whole directory
generate-media-prompt -r prompts/         # recursive, interactive pick
generate-media-prompt -n 4 hero.media.prompt   # 4 candidates, vision-pick best
generate-media-prompt --dry-run hero.media.prompt   # show plan, no API calls
generate-media-prompt lab                 # interactive web UI on :8787
```

Output lands beside the prompt file, derived from its name (`hero.media.prompt` → `hero.png`; with `-n`, `hero.2.png`, …). Key flags: `-r` recursive pick, `-n` variants, `-j` zellij-pane fan-out, `--dry-run`, `--force` overwrite, `--refine` interactive loop, `--quality`, `--service`, `--model`, `--no-eval`, `--no-prep`, `--eval-url`, `--eval-model`.

> Full flag reference, env vars (`GROQ_API_KEY`, `MEDIA_*`, `EVAL_URL`), and the `lab` subcommand: [references/cli-reference.md](references/cli-reference.md).

### Provider selection

Quality tier auto-selects among candidate providers, **filtered at runtime by which API key is set**. Override precedence: **CLI `--service`/`--model` → YAML `service:` → quality table.** Without an `eval` block the tool accepts the first generation; with one, a Qwen grader iterates fallback providers until `pass_threshold` is met.

| Type | Candidates (best-first per tier) | Notes |
|------|---------------------------|-------|
| image | `gemini` (Imagen `imagen-4.0-fast/generate/ultra` by tier; `gemini-2.5-flash-image` when attachments present), `qwen-image` (`qwen-image-3.0` / `-pro`) | Reference images (`attachments[]`, role `reference`) only on the `gemini-2.5-flash-image` path. **No Grok image provider** — grok is video-only. |
| video | `veo`, `grok-video`, `wan-video` | `grok-video` model `grok-imagine-video`. |
| music / sfx | `suno` (`V5_5` music, `V5_SOUND` sfx) | `provider_options` carries `customMode`/`style`/`title`/`negativeTags`. |
| voice | `qwen-tts`, `openai-tts`, `elevenlabs` | `type: audio` with no service is treated as `voice`. |
| code/doc/diagram | `groq-chat` (`openai/gpt-oss-120b`) | auto-select; explicit pins: `anthropic`, `gemini-chat`, `openai-chat`, `openrouter`, `zai`. |

> For the full quality→provider matrix, key-driven filtering, and the Grok-vs-Imagen tradeoffs, see [references/provider-matrix.md](references/provider-matrix.md).

## Key Workflows

### 1. Author a single image prompt
1. Decide placement: `media/<id>.media.prompt` (standalone) or `<stem>.png.media.prompt` (asset-sibling).
2. Copy `assets/media-prompt.template.yaml`, fill `id`/`type`/`prompt.text`/`output`.
3. Add an `eval` block (≥2 criteria + a `reject_if`).
4. `generate-media-prompt --dry-run <file>` to validate the plan.
5. Generate; iterate with `--refine` or `-n`.

### 2. Generate a batch / directory
1. Put `.media.prompt` files in one directory.
2. `generate-media-prompt <dir/>` (all) or `-r <dir/>` (interactive pick).
3. Fan out with `-j <panes>` for parallel zellij batches.

### 3. Cascade dependent assets
1. Add `depends_on` edges (`ref` to another prompt, `as` alias, `collapse: file|inline|context`).
2. The tool resolves the DAG topologically and processes in order.
3. Special pipelines (e.g. glyph chroma-key) may bypass the CLI: generate a plate via `image_gen`, then run the project's `_tools/` post-processing script (e.g. `chroma_key.py <raw> <out>`).

> `image_gen` refers to the fleet's local image-generation CLI available in this environment. On other environments, gate with an availability check (`command -v image_gen`) and fall back to author-only mode per the documented degradation path.

> For placement rules, the `depends_on` DAG, `.raw/` convention, and post-processing pipelines: [references/placement-and-cascade.md](references/placement-and-cascade.md).

### 4. Iterate with eval
1. Read the eval result. If a criterion failed, tighten its `fail_signals` or add a `reject_if`.
2. `generate-media-prompt --refine <file>` for the interactive loop, or `-n <k>` to generate k candidates and vision-pick.

> For the eval block, scoring, and refinement patterns: [references/eval-and-iteration.md](references/eval-and-iteration.md).

## Quick Start Guides

### I need to generate one brand image
1. `cp assets/media-prompt.template.yaml media/my-hero.media.prompt` → fill it in.
2. `generate-media-prompt --dry-run media/my-hero.media.prompt` → check the plan + chosen provider.
3. `generate-media-prompt media/my-hero.media.prompt` → output appears at `media/my-hero.png`.

### I already have prompt files, just run them
1. `generate-media-prompt -r media/` → interactively pick, or drop `-r` to run all.
2. Add `-n 4` for variants, `--force` to overwrite.

### I want to explore interactively
1. `generate-media-prompt lab` → web UI on `http://localhost:8787` to browse types, generate, and eval.

## Reference Guide

| Task | Read These |
|------|-----------|
| **Remembering the YAML keys** | `schema-reference.md`, shared `asset-prompt-payload-schema.md` |
| **Any CLI flag / env var** | `cli-reference.md` |
| **Choosing a provider / quality tier** | `provider-matrix.md` |
| **Where to put files / cascading generation** | `placement-and-cascade.md` |
| **Eval rubrics, refinement, variants** | `eval-and-iteration.md` |
| **End-to-end walk-through** | `worked-example-brand-hero.md` |
| **Starting any prompt** | `assets/media-prompt.template.yaml` |

All reference paths are relative to `references/` unless prefixed with `assets/` or `shared/`.

## Related Skills

- **user-experience-engineer** — Decides *when* a design needs generated brand/OG/hero art; ships the UX companion convention doc.
- **game-design** — Game-art media prompting (a Markdown-body authoring variant) and asset pipelines.
- **content-generator** — Article/editorial pipelines that consume generated media.
- **mockup-direction-workflow** (`../../../shared/mockup-direction-workflow.md`) — Shared style-direction mockup loop that sits on top of this skill as its rendering engine; defaults to `gemini`/`gemini-2.5-flash-image` for reference-driven style mockups.
- **skill-engineer** — Authoring and validating skills like this one.

## Bundled Resources

### References

**Core** (read first):
- [schema-reference.md](references/schema-reference.md) — Fast-reference table of every v0.4 key + pointer to the shared schema authority.
- [cli-reference.md](references/cli-reference.md) — Every `generate-media-prompt` flag, invocation pattern, `lab` subcommand, and env var.
- [provider-matrix.md](references/provider-matrix.md) — Quality→provider table, key-driven filtering, override precedence, Grok vs Imagen/Gemini tradeoffs.

**Workflow**:
- [placement-and-cascade.md](references/placement-and-cascade.md) — Repo `media/` vs asset-sibling placement, `depends_on` DAG, `.raw/` convention, post-processing pipelines.
- [eval-and-iteration.md](references/eval-and-iteration.md) — `eval` block design, scoring, `--refine`, `-n` variants, vision selection.
- [agent-playbook.claude-code.md](references/agent-playbook.claude-code.md) — Agent role definition + the five execution workflows.
- [mockup-direction-workflow.md](../../../shared/mockup-direction-workflow.md) — Shared style-direction mockup loop this skill powers (provider defaults for direction mockups included).

**Examples**:
- [worked-example-brand-hero.md](references/worked-example-brand-hero.md) — End-to-end: author a brand hero, dry-run, generate, eval, refine.

### Assets

- [media-prompt.template.yaml](assets/media-prompt.template.yaml) — Fill-in image-type `.media.prompt` with inline comments.
- [project-tracker.md](assets/project-tracker.md) — Progress tracker for a media-generation effort.
