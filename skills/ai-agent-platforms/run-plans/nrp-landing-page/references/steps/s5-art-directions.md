# s5 — Author art directions and .media.prompt files

> Cross-plan reference: [`../../../_shared/media-assets.md`](../../../_shared/media-assets.md)
> carries the general media-tool contract every asset-bearing run plan shares (schema-0.4
> authoring, the eval gate, exact-size post-processing, scratch hygiene, fallbacks). This
> guide is the landing-specific application of it.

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

Single YAML doc, no frontmatter. Load-bearing keys (confirmed against
`generate-media-prompt`'s own schema docs and a real landing run — see §2a):

```yaml
schema: "0.4"
id: landing-hero
type: image
quality: high              # low | medium | high — string tier, drives provider
                            # auto-selection (image/high -> gemini Imagen tier,
                            # falls back to qwen-image); NOT a numeric weight
prompt:
  text: |                  # literal block; keep model-agnostic
    ...
  negative: ...
  style: ...
output:
  formats:
    - format: png
  dimensions: {width: 1600, height: 1000, aspect_ratio: "16:10"}
eval:
  pass_threshold: 0.75       # weighted score normalized to [0,1]; default 0.7 if omitted
  required_pass: [wordmark_spelling]   # these criteria must ALSO individually clear pass_threshold
  criteria:
    wordmark_spelling:
      weight: 4                        # weights are relative, not 0-1 themselves
      description: "..."
      fail_signals: ["doubled letter", "garbled or illegible glyphs"]
  reject_if: ["any uniform straight-arm salute"]   # ideological-risk terms go HERE, not just in prompt text
tags: [landing]
product_targets: ["{inputs.domain}"]
```

- **Placement:** repo-root `media/<id>.media.prompt` for standalone marketing art, or
  asset-sibling (`<name>.png.media.prompt`) next to the target asset. The tool writes
  its output beside the prompt file and derives the stem from it (e.g.
  `og-image.media.prompt` -> `og-image.png`). For a Next.js/static site, that sibling
  location is usually `public/` (or `{landing_dir}/assets/`) — files land there raw and
  are served verbatim, so read §5 (scratch hygiene) in s6 before generating there.
- **Aspect ratios:** generation services snap to supported ratios (gemini accepts 16:9
  etc., not arbitrary values — a bad ratio 400s). Generate at a supported ratio, crop
  to the slot's exact dimensions in post.
- **Exact pixel targets are NOT guaranteed.** `output.dimensions` accepts `width`/
  `height`/`aspect_ratio`, but the provider only approximately honors it — a real run
  requesting `width: 1200, height: 630` (1.91:1) got back `1376x768` (1.79:1) from the
  provider. Any slot with a hard pixel requirement (the OG card is one — see s6 §Post-
  processing) needs a deterministic post-step, not a hope that the raw output matches.
- **Text in images:** AI generators mangle text. For any shot implying UI, prompt a
  blank/glowing screen with no legible text; real UI composites on later. For any shot
  that DOES require exact text (a wordmark, a headline), add a dedicated eval criterion
  that requires glyph-by-glyph spelling verification (see §2a) and put it in
  `required_pass`.
- **Reject_if discipline:** put content-risk terms (gesture, likeness, ideology) in
  `eval.reject_if` + negatives, never only in the prompt text.

### 2a. Spelling-verification criterion for any wordmark/brand text

Any prompt asking the model to render a brand name, wordmark, or other exact string
needs a `required_pass` criterion dedicated to spelling, e.g.:

```yaml
eval:
  required_pass: [wordmark_spelling]
  criteria:
    wordmark_spelling:
      weight: 4
      description: >-
        The wordmark renders as exactly "<brand>" with no garbled or invented
        glyphs, spelled letter-by-letter as <t-h-e-...>.
      fail_signals:
        - doubled or dropped letter
        - garbled or illegible glyphs
        - missing or dropped words
```

When reviewing the selected candidate (s6), verify the wordmark glyph-by-glyph against
the exact spelling as a hard reject criterion — don't skim it.

## 3. OG share card CAN be generated art — with a mandatory exact-size post-step

Earlier guidance here said to hand-build the OG card as an SVG/HTML template instead of
generating it. A real landing run generated it through `generate-media-prompt` (schema
0.4, `quality: high`, full eval block) and it worked — the eval gate scored the first
candidate 0.933 against a 0.75 threshold, spelling was clean, and the composition
matched the art plan. **Generating the OG card is fine**, provided two things hold:

1. The prompt carries an eval block with a spelling-verification `required_pass`
   criterion for any wordmark/headline text (§2a) — text-in-image mangling is the real
   risk, not the art itself.
2. Because the provider does **not** guarantee exact pixels (see above), a deterministic
   crop+resize post-step runs after selection to land on exactly **1200x630** — the m3
   gate measures the final file, not the raw generation. See s6 §Post-processing for the
   exact recipe.

If a slot truly needs pixel-perfect typography the tool can't reliably render (dense UI
chrome, tiny legal text), the SVG/HTML-template fallback is still available — but it is
no longer the default recommendation for the OG card.

## 3a. Live figures (d3 / projected 3D)

For technical products, prefer explanatory figures that are **live** and built from
the product's real mechanism over generated raster — a force-directed graph, a
rank-fusion animation, a projected-3D point cloud with a hand-rolled
rotation/perspective projection (no three.js needed). Generated raster is fine for
photographic/mood art and the OG card; it is the wrong tool for "how the product
actually works."

Controlled by the `figures` input (default `live`; `static` falls back to inline
SVG). This section is the direction-planning half; s7 §Live figures covers the build.

**Rules for a live figure:**

- Hairline strokes (1–1.5px) for structure; weight-encoded strokes only where the
  copy explicitly says weight (e.g. edge strength).
- Small nodes, mono labels with a background-colour `paint-order: stroke` halo so
  labels stay legible over lines, `shape-rendering: geometricPrecision`.
- Fixed semantic channel colours, reused identically across every figure on the page
  (don't re-derive a palette per figure).
- No glow, shadow, or gradient — sharp and crisp per the product direction.
- Loops pause on a settled state; never loop forever with no rest point.

Record each planned live figure in `art-plan.md` alongside the raster directions:
name, what mechanism it visualizes, and which section it belongs to.

**Example set** (therobot.is run, 20260918) — cite as the reference bar: a
force-graph hero, a four-column rank-fusion animation converging to one result, a
rotating 3D facet space where a query lights up its neighbours, a Hebbian
edge-thickening loop, and per-channel contribution bars.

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
