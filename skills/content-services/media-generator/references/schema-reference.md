# Schema Reference — asset-prompt-payload v0.4

Fast reference for the `.media.prompt` YAML format. The **canonical authority** is [`shared/asset-prompt-payload-schema.md`](../../../../shared/asset-prompt-payload-schema.md) — this file is a quick-lookup companion, not a replacement. When this doc and the shared schema disagree, the shared schema wins.

## File rules

- One YAML document per file. **No frontmatter.** Leading `#` header comments are fine.
- The extension is **always `.media.prompt`** — never `.prompt`, never `.media.yaml`.
- The asset `type` lives **inside** the YAML, not in the filename.
- `schema: "0.4"` is the first key and is required (enables migration tooling).

## Top-level keys (in order)

| Key | Type | Required | Purpose |
|-----|------|----------|---------|
| `schema` | `"0.4"` | yes | Format pin |
| `id` | string | yes | Unique asset slug |
| `type` | enum | yes | `image`/`music`/`voice`/`audio`/`video`/`component`/`react-page`/`html`/`style-guide`/`diagram`/`document` |
| `quality` | `low`/`medium`/`high` | no | Drives automatic provider selection (default `medium`) |
| `service` | string | no | Pin a provider service (bypasses the quality table) |
| `model` | string | no | Pin a specific model |
| `prompt` | map | yes (`.text`) | The prompt body |
| `attachments` | list | no | Reference / style / mask / base / overlay inputs |
| `depends_on` | list | no | DAG edges to other prompts |
| `output` | map | no | Formats, dimensions, duration, transparency, dpi |
| `post_processing` | list | no | convert/resize/optimize/crop/trim/normalize/render |
| `requirements` | map | no | Type-specific constraints |
| `eval` | map | no | Acceptance rubric |
| `tags` | list | no | Discovery tags |
| `product_targets` | list | no | Product linking |

## `prompt` map

| Key | Purpose |
|-----|---------|
| `text` | The literal prompt. Use a `\|` block for multiline. **Required.** |
| `system` | System/instruction text for the prep agent |
| `negative` | Negative prompt (avoid these) |
| `style` | Style guidance |
| `provider_options` | Provider-specific knobs (formerly `tool_hints` in v0.3) |

## `attachments[]`

Each entry: `path`, `role` (`reference`/`style`/`mask`/`base`/`overlay`/`audio-ref`), `mime_type`, `description`.

## `depends_on[]` (cascade)

Each entry: `ref` (id or path of another prompt), `as` (alias), `collapse` (`file`/`inline`/`context` — how the dependency output is fed in), `optional` (bool). The tool resolves the full graph **topologically** and processes in dependency order.

## `output` map

| Key | Applies to | Purpose |
|-----|------------|---------|
| `formats[]` | all | `{format, quality, filename}` e.g. `{format: png}` |
| `dimensions` | image | `{width, height, aspect_ratio}` |
| `duration` | music/voice/video | Length in seconds (alias: `length`) |
| `transparency` | image | Bool |
| `color_space` | image | e.g. `rgb`, `rgba` |
| `dpi` | image | Print resolution |
| `diagram_type` | diagram | Diagram hint |

## `eval` map

| Key | Default | Purpose |
|-----|---------|---------|
| `pass_threshold` | `0.7` | Weighted score to accept |
| `max_attempts` | — | Cap on fallback iterations |
| `required_pass[]` | — | Criteria that MUST pass (names) |
| `criteria.<name>` | — | `{weight, description, fail_signals[]}` |
| `reject_if[]` | — | Hard-reject rules (any match ⇒ reject) |

Without an `eval` block, the tool accepts the **first** generation. With one, a Qwen grader scores against the criteria and iterates fallback providers until `pass_threshold` is met. See [eval-and-iteration.md](eval-and-iteration.md).

## `requirements` (type-specific highlights)

- **image:** subject, composition, palette, do/don't lists.
- **component / react-page / html:** framework, props, accessibility, tech constraints.
- **music/voice:** mood, tempo, instrumentation / voice profile, language.
- **video:** scenes, pacing, duration.
- **style-guide:** tokens, sections.
- **diagram:** `diagram_type`, nodes/edges.
- **document:** structure, length, audience.

(Full per-type shapes live in the shared schema.)

## Backward compatibility

- v0.3 files work as-is. `tool_hints` is aliased to `provider_options`.
- Legacy `*.png.prompt` (v0.1/v0.2) is still accepted.
- `type: audio` with no `service` is treated as `voice`.

## Provider model recap

`quality` tier auto-selects among candidate providers, **filtered at runtime by which API key is set**. Override precedence: **CLI `--service`/`--model` → YAML `service:` → quality table.** See [provider-matrix.md](provider-matrix.md).
