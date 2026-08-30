# Provider Matrix

How `generate-media-prompt` picks a backend. **This skill is provider-neutral within one active fleet constraint:** image generation must **not** use Gemini/Imagen by default — that is fleet policy, not a historical note. Grok is the default image provider; Gemini/Imagen are available only as an explicit opt-in via `service:` when the user asks for them. For everything else (video, music, voice, chat/code), per-prompt `service:`/`quality:` (or an explicit CLI flag, or an explicit user choice) is the decider.

## Selection model

1. The `quality` tier (`low`/`medium`/`high`, default `medium`) selects among **candidate providers** for the asset `type`.
2. Candidates are **filtered at runtime by which API key is set** — a provider with no key in the environment is never considered.
3. **Fleet policy filter (images):** the quality table's image chain includes Gemini/Imagen, but fleet policy excludes them from the default auto-selection. **Pin `service: grok` (or another provider) for images** instead of relying on `quality:`-only auto-selection — `quality: high` alone resolves to Gemini/Imagen. The bundled template (`assets/media-prompt.template.yaml`) pins `service: grok` for this reason.
4. Override precedence (highest wins): **CLI `--service`/`--model`/`--quality` → YAML `service:`/`model:`/`quality:` → quality table.**
5. If an `eval` block is present, a Qwen grader scores the output and, below `pass_threshold`, iterates **fallback providers** until it passes (or `max_attempts` is exhausted).

## Quality → provider table

> Candidate names reflect the v0.4 matrix observed in the binary. The actual provider used at runtime is whichever candidate has a key set and (under eval) passes first.

| Type | `low` / `medium` | `high` | Notes |
|------|------------------|--------|-------|
| image | Grok | Grok | **Fleet policy: no Gemini/Imagen by default** — pin `service: imagen`/`gemini` only when explicitly requested. |
| video | Grok video | Veo, Grok-imagine-video | — |
| music | Suno | Suno (V5) | `provider_options`: `customMode`, `style`, `title`, `negativeTags`. |
| voice | OpenAI-TTS, Qwen-TTS | ElevenLabs | `type: audio` with no `service` is treated as `voice`. |
| code / doc / diagram | OpenAI-chat, Gemini-chat | Anthropic | chat models for component/react-page/html/style-guide/diagram/document — the image policy doesn't apply here. |

> The binary's built-in image chain does include Gemini/Imagen at `high`; the policy filter above is how this skill instructs authors to keep them out of the default path (via `service:` pins / the bundled template).

## Grok vs Imagen/Gemini (images) — the tradeoff

Document both fairly, but the default is decided: **fleet policy pins Grok as the default image provider**. Reach for Imagen/Gemini only when the user explicitly asks for it (e.g. "this hero needs Imagen-quality").

| Dimension | Grok | Imagen / Gemini image |
|-----------|------|-----------------------|
| Strength | Strong prompt adherence, stylistic flexibility, often fewer refusals | High photoreal fidelity, strong composition at `high`, tight text-in-image |
| Pin via | `service: grok` / `--service grok` | `service: imagen` or `service: gemini` — **explicit opt-in only (fleet policy)**; `quality: high` alone also auto-selects Imagen, so avoid quality-only selection for images |
| When it shines | Brand/mascot/art-directed illustration, emo/stylized looks | Photographic hero shots, product imagery, realistic scenes |
| Caveat | Quality ceiling varies by model | Can over-refuse or sanitize; license/terms vary |

### How to choose in the file

```yaml
# Default (fleet policy): pin the provider — don't rely on quality-only selection:
service: grok

# Explicit Gemini/Imagen opt-in — only when the user asks for it:
# service: imagen

# quality tiers (low|medium|high, default medium) still drive auto-selection for
# non-image types — but for images, quality-only selection can resolve to
# Gemini/Imagen at `high`, which fleet policy forbids by default.
quality: high
```

Override on the CLI without editing the file:

```bash
generate-media-prompt --service grok hero.media.prompt
generate-media-prompt --quality high hero.media.prompt
```

## Key-driven filtering

The matrix only considers providers whose API keys are present in the environment. Practical implications:

- If only a Grok key is set, image generation resolves to Grok regardless of `quality`.
- If you want Imagen at `high`, ensure the Imagen/Gemini key is set; otherwise it falls back to an available candidate.
- `--dry-run` shows **which provider the run will actually use** given the current keys — run it before paying for a generation.

## Fleet policy: no Gemini/Imagen for images (active constraint)

**This is an active fleet rule, not context:** image generation must not use Gemini/Imagen unless the user explicitly requests it. In practice:

- Default to `service: grok` (the bundled template already does this) or another policy-safe provider; avoid `quality:`-only selection for image prompts, since `quality: high` auto-selects Gemini/Imagen.
- If the user explicitly asks for Imagen/Gemini quality, honor it with an explicit `service: imagen` / `service: gemini` pin — that opt-in is allowed.
- Inline SVG generation or the direct `image_gen` path are also policy-safe alternatives.

## Historical preference (superseded note)

An even earlier house rule preferred Grok / inline SVG for images. The fleet policy above is the current, active form of that rule: Grok-first by default, Gemini/Imagen only on explicit request.

## Eval interaction

Eval gating makes provider choice less brittle: a borderline provider that fails `pass_threshold` triggers fallback to the next candidate automatically. So pinning a provider is most useful when you have a strong reason (cost, style, licensing); otherwise letting eval-driven fallback run is robust. See [eval-and-iteration.md](eval-and-iteration.md).
