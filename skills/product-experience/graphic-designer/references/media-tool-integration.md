# Media Tool Integration — From Design Decision to Generation Brief

How to translate a design direction into `.media.prompt` files that the media-generator skill can execute, and how generated assets stay answerable to the design sign-off.

> **Mechanics authority:** the **media-generator** skill (installed alongside this one; see its `../SKILL.md`) owns the YAML schema (`asset-prompt-payload` v0.4), the `generate-media-prompt` CLI, provider selection, cascades, and eval gating. This doc covers only the *design-decision translation layer*. Read media-generator's `references/schema-reference.md` before authoring any file; don't re-derive keys from memory.

---

## The division of labor

| Concern | Owner |
|---|---|
| What the asset should look like (palette, composition, mood, style family) | Graphic design (this skill) → becomes `prompt.text` + `prompt.style` |
| File format, provider, dimensions, placement, cascade DAG | media-generator (`output`, `service`, `depends_on`, placement rules) |
| Is the asset any good? | **Both**: media-generator's `eval` block gates generation; the design sign-off checklist gates shipping |

Rule: a generated asset is not done when the eval passes — it's done when it passes [design-signoff-checklist.md](design-signoff-checklist.md) for its medium. Write the eval criteria so the two agree (below).

---

## What translates well vs poorly

Generation models are strong at *depiction* and weak at *precision*. Route each design decision accordingly.

| Translates well | Translates poorly — do this instead |
|---|---|
| Palette (name colors + hexes in prose: "deep teal #0F4C4C ground, coral #FF6B5B accent") | Exact text in the image — models render typography with artifacts. Generate an **abstract placeholder region** (clean negative space, blocking shape), apply real text in code/CSS after |
| Composition grammar ("single subject right of center, negative space upper-left for headline") | Exact pixel layouts, aligned multi-element grids — compose in code, generate only the *texture/scene* layer |
| Lighting & mood ("soft overcast light, long shadows, cinematic rim light") | Precise brand-logo reproduction — regenerate or redraw; models approximate marks. Generate logo-free, composite logo after |
| Material & texture ("brushed anodized aluminum, matte ceramic, linen paper") | Exact icon sets (stroke-weight consistency I2 will fail) — icons are code/SVG work, not generation work |
| Photographic terms ("85mm portrait, f/2.0 bokeh, wide establishing shot") | Precise aspect-obedient text wrap; safe-area-aware crops — set `output.dimensions` and verify M1 (safe-area) on the *render*, regenerate if cropped |
| Style-family vocabulary (below) | Data-accurate charts/diagrams — a model will fabricate numbers. Charts are code (dataviz), not generation |

**The placeholder pattern** (worth repeating because it solves most text problems): brief the model with "clean solid-color area in the upper third, no text, no letters, no watermark" → composite headline/CTA as real HTML/SVG text on top. This satisfies U6/U7 contrast measurably and W10 (no critical text baked into images) by construction.

---

## Style descriptor vocabularies that work

Use these term families in `prompt.text`; they have high model adherence.

| Domain | Working vocabulary |
|---|---|
| Rendering medium | "editorial photograph", "3D render, octane-style", "flat vector illustration", "risograph print", "claymation", "isometric illustration", "papercraft diorama" |
| Lighting | "softbox studio light", "golden hour backlight", "neon-lit night", "overcast diffuse", "chiaroscuro", "rim-lit product shot" |
| Mood register | "serene", "brutalist", "playful", "cinematic", "clinical", "nostalgic", "austere", "maximalist" |
| Color handling | "duotone in teal/coral", "muted earth palette", "high-key", "low-key", "monochrome with single accent", "pastel gradient mesh" |
| Composition | "centered symmetrical", "rule-of-thirds", "extreme negative space", "top-down flat lay", "macro detail", "wide establishing shot" |
| Era/reference texture | "1970s sci-fi paperback cover", "Swiss international style poster", "vaporwave", "mid-century modern illustration" |

Map the chosen audience family from [demographic-style-mapping.md](demographic-style-mapping.md) onto these rows — e.g. luxury family → "austere", "chiaroscuro", "extreme negative space", "low-key"; dev-tools family → "dark-mode abstract gradient mesh", "isometric illustration".

**Negative prompt** (`prompt.negative`) is a design tool too: put sign-off failure modes there directly — `text, letters, watermark, logo, extra fingers, distorted faces, busy background behind subject area`.

---

## Brand consistency across an asset cascade

A launch is rarely one image: hero → OG image → social cards → email banner → icon/mascot. The design system (palette hexes, style family, lighting grammar) must survive the cascade.

1. **Write one shared style block** — a paragraph you paste verbatim into every prompt's `prompt.style` (or the top of each `prompt.text`): palette hexes + medium + lighting + mood + composition grammar. Treat it like a design-token file: change it once, change it everywhere.
2. **Use the DAG, not copy-paste hope:** media-generator's `depends_on` lets downstream assets reference the hero prompt (`ref`/`as`/`collapse: inline`) so the style block propagates mechanically. See media-generator's `references/placement-and-cascade.md`.
3. **Reference images beat adjectives:** on the `gemini-2.5-flash-image` path, attach an approved asset as an `attachments[]` reference ("match this palette and rendering style") — stronger consistency signal than any wording.
4. **Verify as a set, not per-asset:** run sign-off M7 (series consistency) across the whole cascade side-by-side. Individual passes don't guarantee set coherence.
5. **Seeds/variants:** generate `-n 4` candidates, pick by scorecard — but *keep the style block fixed across candidates*. Varying style between candidates makes the pick about taste, not design.

---

## Eval criteria: make generation judge design

The `eval` block is where design law gets encoded. Criteria should map 1:1 onto sign-off checks so an eval-passed asset still has to survive the checklist (they measure the same things at different stages).

```yaml
# Illustrative skeleton — full key reference: media-generator references/schema-reference.md
eval:
  pass_threshold: 0.8
  criteria:
    palette_fidelity:
      weight: 0.3
      description: "Colors match the brand hexes declared in the style block; no off-palette hues."
      fail_signals: ["muddy/shifted accent", "introduced colors outside the declared palette"]
    composition_brief:
      weight: 0.3
      description: "Subject placed per brief; negative space region actually empty for headline overlay."
      fail_signals: ["elements intrude into reserved negative space", "focal point ambiguous"]
    style_block_adherence:
      weight: 0.2
      description: "Medium, lighting, and mood match the shared style block."
      fail_signals: ["photographic when illustration was specified", "harsh lighting vs declared soft"]
    no_text_artifacts:
      weight: 0.2
      description: "No rendered text, letters, or pseudo-typography anywhere."
      fail_signals: ["any legible or garbled glyphs"]
  reject_if:
    - "visible watermark or signature"
    - "distorted anatomy on any human figure"
    - "brand mark approximated but wrong"
```

Rules of thumb:
- ≥2 criteria + ≥1 `reject_if` (media-generator's minimum) — but for design-gated assets, cover all four axes above: **palette, composition, style, text-artifacts**.
- The asset passes eval ≠ shipped. After generation, run the per-medium sign-off section on the final composited artifact (with real text applied). Eval gates the raw render; sign-off gates the ship.
- Tighten `fail_signals` from actual regressions you see in `--refine` loops — each refinement round should encode what you just had to reject manually.

---

## Per-asset-type translation table

What to generate vs. what to composite in code, per common cascade asset.

| Asset | Generate | Composite in code | Notes |
|---|---|---|---|
| Landing hero | Scene/background art, texture, abstract product staging | Headline, subhead, CTA button | Reserve negative space for text in the brief; W6 contrast is measured after compositing |
| OG image | Background + brand staging | Title text, domain mark | 1200×630 default; text as real type keeps it legible at card scale (M2) |
| Social cards | Per-campaign art on shared style block | Headline, CTA, handle | Same style block across the set; verify M7 side-by-side |
| Email banner | Narrow decorative scene | All text, CTA | E2/E3 apply regardless — the banner must be droppable (images off) with nothing lost |
| Icon set | **Nothing** | Icons are SVG work | Generation can't hold stroke weight (I2) or grid (I1); at most, generate style exploration *references* for a human/agent to redraw |
| Mascot/character | Fully generate (iteration-friendly) | Placement only | Lock the approved pose sheet as reference attachments for later poses |
| Blog/article art | Full generate | — | The one case where text-in-image is *also* banned and nothing needs compositing |
| Product mockups | Device/scene staging | Real UI screenshots dropped in | Models fabricate UI; never let them draw your product screen |

## Dimensions & format quick rules

| Slot | Default spec | Design checks that bite |
|---|---|---|
| Landing hero backdrop | Match layout box ×2 for DPR (e.g. 2880×1620 for a 1440 slot) | W5 (resolution), W6 (post-composite contrast) |
| OG image | 1200×630, sRGB, ≤1MB (platform-compressed) | M2 thumbnail legibility after compression |
| Social 1:1 | 1080×1080 | M1 safe areas, M6 text ratio |
| Social 9:16 story | 1080×1920, keep ±250px top/bottom clear | M1 (platform chrome overlaps) |
| Email banner | ≤1200px wide, ≤200KB, decorative only | E3 (nothing critical lost images-off) |
| Favicon/monogram | Drawn as SVG, not generated | U16 — generation can't hold a 16px mark |

## Provider note for design assets

Provider selection is media-generator's domain (see its `references/provider-matrix.md`); the design-side notes that matter:

- **Reference-image path**: only the `gemini-2.5-flash-image` route accepts `attachments[]` references — for style-lock cascades this is the consistency workhorse. Choose it explicitly via `service:` when style fidelity outranks raw quality.
- **Image-text weakness is provider-universal**: no current image provider renders reliable typography. The placeholder-composite pattern applies regardless of provider.
- **Consistency vs quality tradeoff**: `-n 4` candidates from one prompt vary style more than candidates sharing a reference attachment. For a cascade's first asset, prefer reference-free high quality; for everything downstream, prefer reference-driven consistency.

## Iteration loop (design-side protocol)

1. Generate `-n 4`. Pick with the eval result *and* the scorecard criteria for the slot — reject all four freely; keeping the "least bad" poisons the cascade as its reference image.
2. If a criterion fails repeatedly (2+ rounds), fix the *brief*, not the luck: tighten the style block wording, add a `fail_signals` entry, or ban the recurring element in `prompt.negative`.
3. Any accepted asset becomes the `attachments[]` reference for its downstream dependents — consistency compounds in one direction only.
4. Composite real text/UI, then run the sign-off section for the artifact's actual medium. Eval-passed-but-signoff-failed assets go back to step 1 with the signoff finding added to the eval block.

## Shared style block — template

Write it once per project; paste verbatim into every `prompt.style`. Version it like a token file.

```
STYLE BLOCK v<n>
Medium: <flat vector illustration / editorial photograph / isometric 3D render / …>
Ground palette: <#hex ground> <#hex surface> <#hex text>
Accent(s): <#hex accent — role>, usage: accents only, never large fills
Lighting: <softbox / overcast diffuse / neon rim / …>
Mood: <austere / playful / cinematic / clinical>
Composition grammar: <single subject right-of-center, upper-left negative space reserved / centered symmetric / …>
Forbidden: text, letters, watermark, logos, <off-palette hues>
```

Rules: hexes beat adjectives ("muted teal" drifts; `#0F4C4C` doesn't). Change the block ⇒ regenerate the whole cascade; don't hand-patch one asset with a locally edited prompt or M7 (series consistency) dies quietly.

## Reviewing a `.media.prompt` against design intent

Before running the CLI, the prompt file itself passes this mini-checklist — a bad brief wastes a generation round:

| # | Question | Pass criteria |
|---|---|---|
| 1 | Does the style block match the project's system phase output (palette, family, mood)? | Hexes identical to the token file; mood/medium match the direction record |
| 2 | Is the negative space for text explicit and located? | The brief names the region ("upper-left quadrant empty"), not just "clean composition" |
| 3 | Are all precision jobs (text, logo, UI, icons, charts) excluded? | None of them appear in `prompt.text`; `prompt.negative` bans text/watermark at minimum |
| 4 | Do eval criteria encode the sign-off checks this asset will face? | Palette/composition/style/text-artifact criteria present (see eval skeleton below) |
| 5 | Is `output.dimensions` the real slot spec? | Matches the layout's actual box, at the right aspect; post_processing handles format/size caps |
| 6 | Does the cascade use `depends_on` rather than copy-pasted drift? | Downstream assets `ref` the hero or the shared block, not re-typed variants |
| 7 | Placement per media-generator rules? | `media/<id>.media.prompt` or asset-sibling — never ad-hoc locations |

## Anti-patterns

| Anti-pattern | Why it fails | Do instead |
|---|---|---|
| Asking the model to render the headline | Garbled glyphs; invisible to search/readers (W10); unmeasurable contrast | Placeholder region + real type composited after |
| New prompt per asset, hand-tuned | Cascade reads as four brands (M7 fail) | One style block + `depends_on` propagation |
| "Make it pop" / vibes in `prompt.text` | Not reproducible; eval can't score it | Descriptor vocabularies from the table above |
| Judging candidates by taste | Pick changes every round; no design law | Fixed style block across candidates; pick by scorecard criteria |
| Generating icons, charts, or logos | Fails I1/I2 by construction; fabricates data and brand marks | SVG/code work; dataviz for charts |
| Treating eval-pass as ship | Eval measures its rubric pre-composite; sign-off measures the shipped artifact | Eval gates the render; sign-off gates the ship, after compositing |

---

## Worked micro-example

Design decision (from a dev-tools-family direction): "Dark abstract hero. Ground #0D1117, accent glow in #58A6FF→#BC8CFF gradient. Isometric server-render. Reserve upper-left quadrant, empty, for headline. No text in the render."

Translation:
- `prompt.style` (shared block): "dark-mode abstract gradient mesh, isometric 3D illustration, neon-lit night accent lighting, austere and technical mood, extreme negative space upper-left, duotone blue-violet (#58A6FF, #BC8CFF) on near-black (#0D1117)"
- `prompt.text`: "Isometric 3D render of abstract server blocks floating in dark space, soft blue-violet rim lighting, deep near-black background #0D1117, large empty gradient-mesh region occupying the upper-left quadrant of the frame, no text"
- `prompt.negative`: "text, letters, watermark, logo, bright white background, cluttered composition, photorealism"
- `output.dimensions`: per hero slot spec; `type: image`, `quality: high`.

Then: generate `-n 4` → eval picks → composite real headline in code → run W-section sign-off on the finished page, M7 across the cascade.

Related: [design-signoff-checklist.md](design-signoff-checklist.md) · [demographic-style-mapping.md](demographic-style-mapping.md)
