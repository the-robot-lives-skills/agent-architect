# Worked Example — Brand Hero Image

End-to-end: author a `.media.prompt` for a brand hero, validate, generate, eval, iterate. Follows the real shape of `media/mascot-emo-robot.media.prompt`.

## 0. The brief

"A friendly emo robot mascot, head-and-shoulders, square, dark monochrome palette with a thin neon-mint accent. For the marketing site hero. No text on the image."

## 1. Choose placement + filename

Standalone marketing art → repo-root `media/`:

```
media/mascot-emo-robot.media.prompt
```

## 2. Author the file

```yaml
schema: '0.4'
id: mascot-emo-robot
type: image
service: gemini
# gemini serves both image paths: without attachments it hits the Imagen
# endpoint (imagen-4.0 tiers via `quality:`); with attachments it uses
# gemini-2.5-flash-image, the only reference-image path. There is no Grok
# image provider (grok is video-only). `service: qwen-image` is the alternate.
prompt:
  text: |
    Anime-style friendly robot mascot character portrait, square 1:1 framing,
    centered, head-and-shoulders. The robot is nerdy and emo: THICK BLACK
    HORN-RIMMED GLASSES and a chunky knit sweater in dark charcoal heather.
    Emo aesthetic: dark monochrome palette (graphite, near-black, charcoal)
    with a single thin neon-mint accent (#3EF2A6) on the antenna tip and a
    small chest LED. Friendly gentle expression, faint shy smile, rounded
    matte head, small round ears. Clean studio lighting, soft rim light,
    plain dark gradient background. Highly detailed digital illustration,
    clean linework. No text anywhere on the image.
  negative: text, watermark, logo, signature, extra limbs, deformed hands,
    blurry, photorealistic, busy background, extra characters
output:
  formats:
    - format: png
  dimensions:
    width: 1024
    height: 1024
    aspect_ratio: '1:1'
eval:
  pass_threshold: 0.7
  required_pass:
    - composition
    - style_consistency
  criteria:
    composition:
      weight: 3
      description: Centered 1:1 portrait, head-and-shoulders, readable subject
      fail_signals:
        - cropped head
        - off-center
        - too much empty space
    style_consistency:
      weight: 2
      description: Anime digital illustration, not photoreal, emo + horn-rim glasses present
      fail_signals:
        - photorealistic
        - missing glasses
        - bright non-emo palette
  reject_if:
    - embedded text, watermark, or logo
    - no glasses on the robot
    - brightly colored non-emo palette
tags:
  - marketing
  - mascot
  - avatar
```

## 3. Validate without paying

```bash
generate-media-prompt --dry-run media/mascot-emo-robot.media.prompt
```

Read the plan: confirm the **provider** it will use (given your set keys), the output path (`media/mascot-emo-robot.png`), and the resolved eval criteria. If the provider is wrong, either set the missing key, edit `quality:`, or pin `service:`.

## 4. Generate

```bash
generate-media-prompt media/mascot-emo-robot.media.prompt
```

Output: `media/mascot-emo-robot.png`. The grader scores composition + style_consistency and checks `reject_if`.

## 5. Read the eval result

- **Pass** (score ≥ 0.7, both required criteria pass, no reject) → ship it.
- **Fail** → read which criterion fired which signal. Example failure: "style_consistency: photorealistic".

## 6. Iterate

Pick a path:

```bash
# Interactive refinement loop
generate-media-prompt --refine media/mascot-emo-robot.media.prompt

# Or generate 4 candidates and vision-pick the best
generate-media-prompt -n 4 media/mascot-emo-robot.media.prompt
```

If a defect keeps recurring (say, text sneaking in), tighten the rubric in the file — add `embedded text` to `reject_if` (already present here) or add a `fail_signal` — then rerun. The fix is versioned with the prompt.

## 7. Report

State for the user:
- **Prompt:** `media/mascot-emo-robot.media.prompt`
- **Output:** `media/mascot-emo-robot.png`
- **Provider:** (whatever `--dry-run` resolved — for this example, `service: gemini`; `qwen-image` is the alternate pin)
- **Eval:** pass @ score (or which criterion failed)

## Variations

- **OG image** → same structure, `dimensions: { width: 1200, height: 630, aspect_ratio: '1.91:1' }`, placement `public/og-image.png.media.prompt`.
- **Music track** → `type: music`, `service: suno`, `output: { duration: 120, formats: [{ format: mp3 }] }`, `provider_options: { customMode: true, style: "...", title: "...", negativeTags: "..." }`.
- **Cascading set** → add `depends_on` to a palette/icon prompt and run the directory; the tool orders it.
