# Provider Matrix

How `generate-media-prompt` picks a backend. **This skill is provider-neutral:** Grok and Imagen/Gemini are documented as tradeoff-equivalent options. Per-prompt `service:`/`quality:` (or an explicit CLI flag, or an explicit user choice) is the decider — there is no baked house default.

## Selection model

1. The `quality` tier (`low`/`medium`/`high`, default `medium`) selects among **candidate providers** for the asset `type`.
2. Candidates are **filtered at runtime by which API key is set** — a provider with no key in the environment is never considered.
3. Override precedence (highest wins): **CLI `--service`/`--model`/`--quality` → YAML `service:`/`model:`/`quality:` → quality table.**
4. If an `eval` block is present, a Qwen grader scores the output and, below `pass_threshold`, iterates **fallback providers** until it passes (or `max_attempts` is exhausted).

## Quality → provider table

> Candidate names reflect the v0.4 matrix observed in the binary. The actual provider used at runtime is whichever candidate has a key set and (under eval) passes first.

| Type | `low` / `medium` | `high` | Notes |
|------|------------------|--------|-------|
| image | Grok, Gemini/Flash-image | Imagen (Ultra → generate), Gemini image | Both Grok and Imagen/Gemini are first-class. |
| video | Grok video | Veo, Grok-imagine-video | — |
| music | Suno | Suno (V5) | `provider_options`: `customMode`, `style`, `title`, `negativeTags`. |
| voice | OpenAI-TTS, Qwen-TTS | ElevenLabs | `type: audio` with no `service` is treated as `voice`. |
| code / doc / diagram | OpenAI-chat, Gemini-chat | Anthropic | chat models for component/react-page/html/style-guide/diagram/document. |

## Grok vs Imagen/Gemini (images) — the tradeoff

Present both fairly. Do not steer the user unless they ask.

| Dimension | Grok | Imagen / Gemini image |
|-----------|------|-----------------------|
| Strength | Strong prompt adherence, stylistic flexibility, often fewer refusals | High photoreal fidelity, strong composition at `high`, tight text-in-image |
| Pin via | `service: grok` / `--service grok` | `service: imagen` or `quality: high` (auto-selects Imagen) |
| When it shines | Brand/mascot/art-directed illustration, emo/stylized looks | Photographic hero shots, product imagery, realistic scenes |
| Caveat | Quality ceiling varies by model | Can over-refuse or sanitize; license/terms vary |

### How to choose in the file

```yaml
# Let the quality tier + set keys decide (default behavior):
quality: high

# OR pin explicitly (bypasses the quality table):
service: grok        # or imagen / gemini / suno / veo / elevenlabs / ...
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

## Historical preference (context only)

An earlier house rule preferred Grok / inline SVG for images and avoided Gemini/Imagen. This skill does **not** enforce that rule. It is noted only as context: if a project or user states that preference, honor it by pinning `service: grok` (or generating inline SVG / via the direct `image_gen` path outside the CLI). Otherwise, present both and let the per-prompt `service:`/`quality:` decide.

## Eval interaction

Eval gating makes provider choice less brittle: a borderline provider that fails `pass_threshold` triggers fallback to the next candidate automatically. So pinning a provider is most useful when you have a strong reason (cost, style, licensing); otherwise letting eval-driven fallback run is robust. See [eval-and-iteration.md](eval-and-iteration.md).
