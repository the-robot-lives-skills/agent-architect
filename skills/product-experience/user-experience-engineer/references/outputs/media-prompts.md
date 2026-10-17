# Media Prompts — Generated Art for UX

When a design calls for generated brand art, **author a `.media.prompt` file** and let the `generate-media-prompt` CLI produce the asset. This doc is the UX-flavored convention: *when* to reach for a media prompt, *where* to put it, and the compact shape to start from. The canonical YAML spec lives in the shared schema; the runtime (flags, providers, eval, refinement) lives in the **media-generator** skill.

> **Canonical schema:** [`asset-prompt-payload-schema`](../../../../../shared/asset-prompt-payload-schema.md) (asset-prompt-payload v0.4). **Runtime + authoring home:** the **media-generator** skill ([`../../../../content-services/media-generator/SKILL.md`](../../../../content-services/media-generator/SKILL.md)). When this doc and the schema disagree, the schema wins.

## When a designer needs a `.media.prompt`

| Need | Typical `type` | Placement |
|------|----------------|-----------|
| Brand mascot / hero illustration | `image` | `media/<id>.media.prompt` |
| Open Graph / social share image | `image` | `public/og-image.png.media.prompt` (asset-sibling) |
| Landing hero background | `image` | `media/hero-<section>.media.prompt` |
| Product shot | `image` | `<product>.jpg.media.prompt` beside the asset |
| Logo / logomark variant | `image` | `media/logo-<variant>.media.prompt` |
| Screen placeholder art | `image` | beside the screen/mock it stands in for |
| Background music / SFX | `music` | `media/<track>.media.prompt` |
| Voice line / narration | `voice` | `media/<line>.media.prompt` |

Rule of thumb: **standalone marketing art → repo-root `media/`**; **art tied to a specific file → asset-sibling, double extension `.media.prompt`** (e.g. `tee-v6.jpg.media.prompt` next to `tee-v6.jpg`).

## The compact shape (image)

```yaml
schema: '0.4'
id: landing-hero
type: image
quality: high                # drives provider selection; pin `service:` to override
prompt:
  text: |
    <subject + framing>, <style>, <palette>, <lighting>, <composition>.
    No text on the image.
  negative: text, watermark, logo, extra limbs, deformed hands, busy background
output:
  formats:
    - format: png
  dimensions:
    width: 1024
    height: 1024
    aspect_ratio: '1:1'      # OG image -> 1200x630 '1.91:1'
eval:
  pass_threshold: 0.7
  required_pass: [composition, brand_fidelity]
  criteria:
    composition:
      weight: 3
      description: <what good composition looks like, observably>
      fail_signals: [<concrete failure>, <concrete failure>]
    brand_fidelity:
      weight: 2
      description: <on-brand style + palette>
      fail_signals: [off-brand palette, photorealistic]
  reject_if:
    - embedded text, watermark, or logo
tags: [marketing, hero]
```

A fill-in template with inline comments is in the media-generator skill: `media-generator/assets/media-prompt.template.yaml`.

## The UX authoring loop

1. **Decide placement** from the table above.
2. **Author** the `.media.prompt` (start from the template). Write `prompt.text` so a model can observe success — concrete subject, palette, framing; end with "no text on the image" for brand/hero art.
3. **Add an `eval` block** for anything a human will see. Weight the dealbreaker (composition, brand fidelity) highest; add `reject_if` rules for watermarks/extra limbs/off-brand palettes.
4. **Hand off to media-generator** to validate (`--dry-run`), generate, and iterate (`--refine` / `-n`). UX defines *what* art is needed and *how it's judged*; media-generator produces it.

## OG / share images (common UX case)

- Dimensions: `1200 x 630`, `aspect_ratio: '1.91:1'`.
- Placement: `public/og-image.png.media.prompt` (asset-sibling to the OG file referenced in metadata).
- `prompt.text`: lead with the brand/subject legible at thumbnail size; explicit "no small text" since model-drawn text is unreliable — real OG text is usually composited in code, not generated.
- Wire the generated `public/og-image.png` into the page's Open Graph metadata (see [nextjs.md](nextjs.md) and [figma-spec.md](figma-spec.md) OG sections).

## Provider note (neutral)

Image generation can resolve to **Grok** or **Imagen/Gemini** depending on `quality` and which API keys are set. UX makes no provider recommendation; if a project has a stance, pin it with `service:` in the file. Full provider guidance is in `media-generator/references/provider-matrix.md`.

## What this doc is NOT

- Not the schema reference — use the shared schema for every key and override rule.
- Not the runtime guide — use the media-generator skill for CLI flags, eval iteration, and cascading generation.
- Not a substitute for compositing real text in code — generated text is unreliable; keep brand/OG copy in the markup, not the prompt.
