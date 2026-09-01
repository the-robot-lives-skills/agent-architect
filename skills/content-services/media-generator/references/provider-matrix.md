# Provider Matrix

How `generate-media-prompt` picks a backend.

> **Source of truth:** the CLI source (`Portfolio/Utilities/source/media-tool`, provider registry in `src/providers/mod.rs`), not this doc. If this matrix disagrees with the source, trust the source and flag the doc as stale.

## Selection model

1. The `quality` tier (`low`/`medium`/`high`, default `medium`) selects among **candidate providers** for the asset `type`, ordered best-first.
2. Candidates are **filtered at runtime by which API key is set** — a provider with no key in the environment is never considered.
3. Override precedence (highest wins): **CLI `--service`/`--model`/`--quality` → YAML `service:`/`model:`/`quality:` → quality table.**
4. If an `eval` block is present, a Qwen grader scores the output and, below `pass_threshold`, iterates **fallback providers** until it passes (or `max_attempts` is exhausted).

## Quality → provider table

Candidate chains as wired in `src/providers/mod.rs` (`candidates_for`):

| Type | `low` | `medium` | `high` | Keys |
|------|-------|----------|--------|------|
| image | `gemini` / `imagen-4.0-fast-generate-001`, `qwen-image` / `qwen-image-3.0` | `gemini` / `imagen-4.0-generate-001`, `qwen-image` / `qwen-image-3.0` | `gemini` / `imagen-4.0-ultra-generate-001`, `gemini` / `imagen-4.0-generate-001`, `qwen-image` / `qwen-image-3.0-pro` | `GEMINI_API_KEY`, `DASHSCOPE_API_KEY` |
| video | `grok-video` / `grok-imagine-video`, `veo` / `veo-3.0-fast-generate-001`, `wan-video` / `wan2.7-t2v` | `veo` / `veo-3.0-fast-generate-001`, `grok-video`, `wan-video` | `veo` / `veo-3.0-generate-001`, `grok-video`, `wan-video` | `XAI_API_KEY`, `GEMINI_API_KEY`, `DASHSCOPE_API_KEY` |
| music | `suno` / `V5_5` (only candidate) | same | same | `SUNO_API_KEY` |
| sfx | `suno` / `V5_SOUND` (only candidate) | same | same | `SUNO_API_KEY` |
| voice | `qwen-tts` / `qwen3-tts-flash`, `openai-tts` / `gpt-4o-mini-tts` | `openai-tts`, `elevenlabs` / `eleven_multilingual_v2` | `elevenlabs`, `openai-tts` | `DASHSCOPE_API_KEY`, `OPENAI_API_KEY`, `ELEVENLABS_API_KEY` |
| code / doc / diagram | `groq-chat` / `openai/gpt-oss-120b` (only candidate at every tier) | same | same | `GROQ_API_KEY` |

Notes:

- `type: audio` with no `service` is treated as `voice`.
- **There is no Grok image provider.** `grok` exists only as `grok-video` (model `grok-imagine-video`, `XAI_API_KEY`) — do not pin `service: grok` on an image prompt; it does not resolve to a media provider.
- Suno prompt limit: 3000 chars (music, custom mode auto-enabled); 500 for the SFX endpoint. Gemini: 4000; Veo / grok-video: 1000.
- An unrecognized asset `type` falls back to `gemini` / `imagen-4.0-generate-001`.

## Image paths in detail

### `service: gemini` — two distinct endpoints

The `gemini` media provider branches on whether the prompt has attachments:

- **No attachments** → Imagen `predict` endpoint, using the model from the quality tier (`imagen-4.0-fast-generate-001` / `-generate-001` / `-ultra-generate-001`) or an explicit `model:` pin. Supports `aspect_ratio` plus `provider_options` `safety_filter_level` and `person_generation`. **No reference images.**
- **With attachments** → `generateContent` endpoint on **`gemini-2.5-flash-image`** (Gemini 2.5 Flash Image, "nano banana"). This is the **only image path with reference-image support**: each `attachments[]` entry (default role `reference`) is passed as an inline image part alongside the prompt. Override the model via `provider_options: { generate_content_model: <model> }`.

### `service: qwen-image`

DashScope image models: `qwen-image-3.0` (default) and `qwen-image-3.0-pro` (used at `quality: high`). Explicit `model:` pin selects between them. **No reference-image support.**

## Chat providers (explicit pin only)

Auto-selection for component/react-page/html/style-guide/diagram/document always lands on `groq-chat`. Explicit `service:` pins resolve to the chat providers: `anthropic`, `gemini-chat`, `groq`/`groq-chat`, `openai-chat`, `openrouter`/`openrouter-chat`, `zai`/`z.ai`. Note `service: gemini` is the **image** provider; `service: gemini-chat` is the chat one.

## Key-driven filtering

The matrix only considers providers whose API keys are present in the environment. Practical implications:

- If only a DashScope key is set, image generation falls through to `qwen-image`.
- `--dry-run` shows **which provider the run will actually use** given the current keys — run it before paying for a generation.

## Direction mockups

Style-direction mockup workflows (see `../shared/mockup-direction-workflow.md`) default to `service: gemini`, `model: gemini-2.5-flash-image` for style mockups because of its reference-image support: approved direction mockups are reused as `role: reference` attachments so later generations stay on-direction. `qwen-image` is the alternate when instructed; Imagen tiers are for quality-tier stills without references.

## Eval interaction

Eval gating makes provider choice less brittle: a borderline provider that fails `pass_threshold` triggers fallback to the next candidate automatically. So pinning a provider is most useful when you have a strong reason (cost, style, licensing); otherwise letting eval-driven fallback run is robust. See [eval-and-iteration.md](eval-and-iteration.md).
