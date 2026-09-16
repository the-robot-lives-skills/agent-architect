# s5 — Author art directions and .media.prompt files

Landing art = hero/section images + the OG share card. This step plans and authors the
prompts; s6 generates (user-gated). The mockup/direction loop is mandatory even for
pages that look "just typographic" — the user reviews generated directions before a
visual direction locks.

## 1. Direction pass (record in the run's `art-plan.md`)

- Propose **3–5 visual directions** grounded in the copy deck and `art_note` — name
  each direction, its palette/mood, and why it fits the audience.
- For each art slot (hero, sections, OG), say which direction it belongs to and its
  final dimensions/filename.
- **Hard gate:** the direction set waits for user approval before generation (s6 is
  `confirmation: user` for the same reason).

## 2. Author `.media.prompt` files (asset-prompt-payload schema 0.4)

Single YAML doc, no frontmatter. Load-bearing keys:

```yaml
schema: "0.4"
id: landing-hero
type: image
quality: 1                # numeric, not "high"
prompt:
  text: |                 # literal block; keep model-agnostic
    ...
  negative: ...
  style: ...
output:
  formats:
    - format: webp        # a filename already ending in .png yields a .png.png double extension
      quality: 82
      filename: h-1-hero
  dimensions: {width: 1600, height: 1000, aspect_ratio: "16:10"}
eval:
  pass_threshold: 4.0
  required_pass: [authenticity]
  criteria:
    authenticity: {weight: 2.0, description: "...", fail_signals: ["..."]}
  reject_if: ["any uniform straight-arm salute"]   # ideological-risk terms go HERE, not just in prompt text
tags: [landing]
product_targets: ["{inputs.domain}"]
```

- **Placement:** repo-root `media/<id>.media.prompt` for standalone marketing art, or
  asset-sibling (`<name>.png.media.prompt`) next to the target asset with raw output in
  a `.raw/` subdir.
- **Aspect ratios:** generation services snap to supported ratios (gemini accepts 16:9
  etc., not arbitrary values — a bad ratio 400s). Generate at a supported ratio, crop
  to the slot's exact dimensions in post.
- **Text in images:** AI generators mangle text. For any shot implying UI, prompt a
  blank/glowing screen with no legible text; real UI composites on later.
- **Reject_if discipline:** put content-risk terms (gesture, likeness, ideology) in
  `eval.reject_if` + negatives, never only in the prompt text.

## 3. OG share card is NOT generated art

Build it as a designed card (SVG/HTML template with the headline + brand) rasterized to
**exactly 1200x630** — generated images rarely hit the ratio cleanly and share cards
need crisp text. The m3 gate measures it, so export precisely.

## 4. CLI preflight (before s6)

- `generate-media-prompt` (`~/.local/bin/`) can lag `media-tool` source — if a provider
  fails silently ("All candidates failed", zero provider output), rebuild via
  `make install-utilities` before blaming prompts.
- Verify current gemini image model ids from media-tool runtime config; pass the model
  explicitly (`--service gemini --model <id>` — the registry default model can 404).
- The CLI is provider-neutral per prompt; qwen-image has been transport-unreliable —
  prefer a healthy lane and record which service ran in `media-eval.md`.

*Fallback (media-generator skill absent):* author schema-0.4 YAML from the keys above,
one file per art slot, and run `generate-media-prompt <files> --no-eval` for a first
look; note the degradation in the run log.
