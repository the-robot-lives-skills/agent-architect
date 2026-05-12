# Asset Prompt Payload Schema

> v0.1 — Structured YAML specification for image generation prompts with requirements and automated evaluation criteria.

---

## Purpose

Every image generation prompt in this system ships with a structured YAML payload that:
1. **Specifies the prompt** — text, negative prompt, style, and per-tool hints
2. **Declares requirements** — dimensions, format, color space, product targets
3. **Defines evaluation criteria** — weighted rubric for automated or AI-assisted grading of generated images

This enables a generation pipeline where images can be scored and approved programmatically rather than requiring manual review for every asset.

---

## Schema

```yaml
# asset-prompt-payload v0.1
prompt:
  text: string                   # The generation prompt (required)
  negative: string               # Negative prompt / exclusions (recommended)
  style: string                  # Style template slug (e.g., kawaii, vintage, minimalist)
  tool_hints:                    # Optional per-tool overrides
    dalle3:
      quality: hd | standard
      size: 1024x1024 | 1024x1792 | 1792x1024
    midjourney:
      params: string             # e.g., "--ar 1:1 --style raw --v 6"
    stable_diffusion:
      model: string              # e.g., "sdxl-turbo"
      steps: integer
      cfg_scale: float
    flux:
      guidance_scale: float
      model: string
    ideogram:
      style_type: string         # e.g., "design", "realistic"
    recraft:
      style: string              # e.g., "vector_illustration"
      substyle: string

requirements:
  dimensions:
    min_width: integer           # Minimum pixel width (required)
    min_height: integer          # Minimum pixel height (required)
    aspect_ratio: string         # e.g., "1:1", "16:9", "3:2"
  format: png | svg | jpg        # Output format (default: png)
  transparency: required | preferred | none
  color_space: sRGB | CMYK      # sRGB for web, CMYK for print
  max_colors: integer | null     # null = unlimited
  dpi: integer                   # 300 for print, 72 for web
  product_targets:               # What this asset will be used on
    - string                     # e.g., t-shirt, sticker, mug, poster, hero-image, og-card

eval:
  pass_threshold: float          # Minimum weighted average to approve (default: 3.0)
  required_pass:                 # Criteria that must individually meet threshold
    - string                     # e.g., relevance, print_ready
  criteria:
    <criterion_name>:
      weight: float              # 0.0-1.0, all weights should sum to 1.0
      scale: [1, 5]              # Scoring range
      description: string        # What this criterion measures
      fail_signals:              # Optional — specific defects that auto-fail this criterion
        - string
  reject_if:                     # Hard reject regardless of scores
    - string                     # e.g., "copyrighted characters", "gibberish text"
```

---

## Standard Criteria

These six criteria are the default set. Skills may add domain-specific criteria (e.g., `text_legibility` for typography-heavy designs) as long as weights still sum to 1.0.

| Criterion | Weight | What It Measures |
|-----------|--------|------------------|
| `relevance` | 0.25 | Does the image match the prompt intent? |
| `composition` | 0.15 | Clear hierarchy, rule of thirds, visual balance |
| `technical` | 0.15 | Sharp, no artifacts, correct resolution |
| `print_ready` | 0.20 | Clean edges, works on target products, colors print well |
| `brand_fit` | 0.10 | Matches project tone, palette, target audience |
| `stopping_power` | 0.15 | Would target audience stop scrolling / buy this? |

### Web/Marketing Variant

For hero images, OG cards, and landing page assets, replace `print_ready` with `web_ready`:

| Criterion | Weight | What It Measures |
|-----------|--------|------------------|
| `relevance` | 0.25 | Does the image match the prompt intent? |
| `composition` | 0.15 | Clear hierarchy, rule of thirds, visual balance |
| `technical` | 0.15 | Sharp, no artifacts, correct resolution |
| `web_ready` | 0.20 | Correct dimensions, fast load, text overlay space |
| `brand_fit` | 0.10 | Matches project tone, palette, target audience |
| `stopping_power` | 0.15 | Would target audience stop scrolling / click? |

---

## Scoring Guide

| Score | Meaning |
|-------|---------|
| 1 | Unusable — wrong subject, major artifacts, fundamentally broken |
| 2 | Poor — recognizable intent but significant issues |
| 3 | Acceptable — meets minimum bar, usable with post-processing |
| 4 | Good — solid quality, minor polish needed at most |
| 5 | Excellent — production-ready, no changes needed |

---

## Usage

### In Prompt Libraries (trl-print-on-demand, content assets)

Each style template includes a complete YAML payload block after the prompt text:

```yaml
- id: kawaii-introvert-party-001
  prompt:
    text: "Kawaii cartoon style illustration, cute anxious blob character..."
    negative: "realistic, gross, dark colors"
    style: kawaii
  requirements:
    dimensions: { min_width: 4500, min_height: 5400, aspect_ratio: "5:6" }
    format: png
    transparency: required
    color_space: sRGB
    dpi: 300
    product_targets: [sticker, mug]
  eval:
    pass_threshold: 3.0
    required_pass: [relevance, print_ready]
    criteria: # ... standard POD criteria
    reject_if: [copyrighted characters, gibberish text]
```

### In Style Guides (screen mockups, hero images)

Image briefs in `data-image-brief` attributes are paired with a YAML eval block:

```yaml
- id: hero-dashboard-001
  prompt:
    text: "diverse engineering team reviewing dashboard on large monitor..."
    style: photography
  requirements:
    dimensions: { min_width: 1920, min_height: 1080, aspect_ratio: "16:9" }
    format: jpg
    transparency: none
    color_space: sRGB
    dpi: 72
    product_targets: [hero-image]
  eval:
    pass_threshold: 3.5
    required_pass: [relevance, web_ready]
    criteria: # ... standard web criteria
    reject_if: [watermarks, obvious AI artifacts]
```

---

## Integration Points

| Skill | File | How Payload Is Used |
|-------|------|---------------------|
| `trl-print-on-demand` | `references/prompt-library.md` | Each style template + example session includes full payload |
| `trl-user-experience-engineer` | `references/process/style-guide-construction.md` | Step 10 asset guidelines spec includes payload format |
| `trl-user-experience-engineer` | `references/outputs/styleguide-sections/12-screens.md` | Screen image briefs include payload alongside `data-image-brief` |
| `trl-user-experience-engineer` | `references/marketing-validation.md` | Section 6.3 rubric maps to eval criteria |

---

*Version: 0.1.0*
