# Shared reference — generating graphical assets in a run plan

Cross-plan reference for every `nrp-*` plan whose run produces or selects **graphical or
time-based assets**: hero/section art, OG/share cards, icons and logos, campaign and ad
creative, direction boards, slide or press-kit visuals, music/voice/video.

The documented path for those assets is the **media tool** — a `.media.prompt` file plus the
`generate-media-prompt` CLI — paired with the **media-generator** skill (authoring + running)
and **graphic-designer** (critique before anything ships).

This file is prose depth only. It defines no gates; each plan's own `plan.yaml` states what
its run must satisfy.

> For the authoring/runtime detail, see **media-generator** (`SKILL.md`,
> `references/cli-reference.md`, `references/schema-reference.md`).
> For the fullest worked application of everything below, see **nrp-landing-page**
> (`references/steps/s5-art-directions.md`, `references/steps/s6-generation-loop.md`).

## 1. When to reach for the tool

Reach for it for any **raster image, audio, or video** the run has to bring into existence:
hero and section art, OG/share cards, icons, mascots, campaign key visuals, social variants,
direction boards, press-kit art, generated music/voice/video.

Do **not** reach for it for:

- **Diagrams and charts that carry real data** — architecture diagrams, dashboard
  wireframes, metric charts. Those are inline SVG/HTML built from the actual structure, where
  every label is verifiable. A generated picture of a diagram invents labels.
- **Pixel-perfect typographic chrome** — dense UI, tiny legal text, exact table layouts.
  Generators mangle text at that density; hand-build an SVG/HTML template instead.
- **Screenshots of a real system** — capture them; never synthesize them.

Mixed slots are normal: generate the art plate, composite real UI or real type on top.

## 2. Authoring a `.media.prompt` (asset-prompt-payload schema 0.4)

One YAML document per asset, no frontmatter. The extension is always `.media.prompt`; the
kind lives in `type:`.

```yaml
schema: "0.4"
id: og-card
type: image                 # image | music | voice | audio | video | diagram | document | …
quality: high               # low | medium | high — a STRING TIER that drives provider
                            # auto-selection, not a numeric weight
prompt:
  text: |
    <literal, model-agnostic prompt>
  negative: <terms to suppress>
  style: <style guidance>
output:
  formats:
    - format: png
  dimensions: {width: 1200, height: 630, aspect_ratio: "1.91:1"}
eval:
  pass_threshold: 0.75      # weighted score normalized to [0,1]; DEFAULT 0.7 when omitted
  required_pass: [wordmark_spelling]   # these must individually clear the threshold too
  criteria:
    wordmark_spelling:
      weight: 4             # weights are relative, not 0–1
      description: >-
        The wordmark renders as exactly "<brand>", spelled letter-by-letter
        as <t-h-e-…>, with no invented or doubled glyphs.
      fail_signals: ["doubled or dropped letter", "garbled or illegible glyphs"]
    composition:
      weight: 2
      description: "<what a passing candidate looks like>"
      fail_signals: ["<what a failing one looks like>"]
  reject_if: ["<hard content rejects — gesture, likeness, ideology>"]
tags: [<plan or campaign>]
```

Rules that keep runs out of trouble:

- **Always pair `prompt` with `eval`.** Without an `eval` block the tool accepts the first
  generation; with one, it grades and iterates. Two criteria and one `reject_if` is the floor.
- **Any wordmark, brand name, or exact string gets a dedicated spelling criterion** in
  `required_pass`, verified glyph-by-glyph on the selected candidate — not skimmed.
- **Content-risk terms go in `eval.reject_if` and `prompt.negative`**, never only in the
  prompt text.
- **Shots implying UI**: prompt a blank/glowing screen with no legible text; composite the
  real UI later.
- **Placement:** repo-root `media/<id>.media.prompt` for standalone marketing art, or
  asset-sibling `<stem>.<ext>.media.prompt` beside the file it produces. The tool writes the
  output next to the prompt and derives the stem from it
  (`og-card.media.prompt` → `og-card.png`).
- **Aspect ratios snap** to what the provider supports; an arbitrary ratio can hard-fail.
  Generate at a supported ratio and correct in post (§4).

## 3. Running `generate-media-prompt`

```bash
generate-media-prompt --dry-run hero.media.prompt      # plan only, no API calls
generate-media-prompt hero.media.prompt                # one asset
generate-media-prompt -n 3 og-card.media.prompt        # request up to 3 candidates
generate-media-prompt --refine og-card.media.prompt    # interactive regenerate loop
generate-media-prompt --service gemini --model <id> …  # pin the provider explicitly
generate-media-prompt --no-eval hero.media.prompt      # first look, ungated
generate-media-prompt --force hero.media.prompt        # overwrite an existing output
```

- Run one prompt file at a time on the first pass so failures isolate.
- **The eval gate short-circuits `-n`.** `-n 3` requests *up to* three candidates; the tool
  stops drawing as soon as one clears `pass_threshold`, every `required_pass` criterion, and
  hits no `reject_if`. Record what actually happened — "requested `-n 3`; 1 candidate drawn
  and evaluated, gate satisfied on the first attempt" — never imply three were compared.
- Prefer `--refine` over hand-editing and re-running cold when nothing clears the gate: it
  carries the prior attempt's context forward. Cap it (two refinement rounds per slot is the
  landing-page norm) before escalating to the user with what you have.
- Provider override precedence: CLI `--service`/`--model` → YAML `service:` → the quality
  tier table. Pass the model explicitly when a registry default has been 404ing, and record
  which service/model actually ran.
- Eval judges can return **un-scorable** and the CLI accepts it. Un-scorable candidates
  (crowds, faces, dense text) get human eyes before they ship.

## 4. Output facts and exact-size post-processing

The output lands **beside the prompt file**, named from the prompt's stem (`-n` adds
`.2`, `.3`, …).

`output.dimensions` is a request, **not a guarantee** — a real run asking for 1200x630
(1.91:1) got back 1376x768 (1.79:1). Any slot with a hard pixel requirement — a 1200x630 OG
card, an icon set, fixed ad sizes — needs a deterministic **crop-then-resize** post-step after
selection, then a dimension check:

```bash
# raw 1376x768 -> target 1200x630: center-crop to the target aspect FIRST, then resize
sips -c 722 1376 og-card.png        # 1376x722 == 1.905:1
sips -z 630 1200 og-card.png        # exact final size
sips -g pixelWidth -g pixelHeight og-card.png   # verify
```

ImageMagick equivalent: `convert in.png -gravity center -crop WxH+0+0 +repage out.png`, then
`-resize WxH!`. Cropping before resizing avoids stretching. Convert to web format last
(`cwebp in.png -q 82 -o slot.webp`).

## 5. Scratch hygiene (shipping safety, not tidiness)

The tool writes working artifacts into a **`.genai.<output-filename>/`** directory beside the
output (e.g. `.genai.og-card.png/`), holding every candidate plus a `.metadata.yaml` sidecar.
When the output lands in a served root — `public/`, `priv/static/`, a site root — that scratch
directory and any kept pre-crop draft (`*.raw.png`) **ship as live, world-reachable URLs**.

After selection and post-processing, before the plan calls the asset phase done:

1. Delete `.genai.<name>/` for every generated asset.
2. Delete any `*.raw.png` or similar pre-post-processing draft.
3. Verify — this must print `0`:

```bash
find <asset_dir> -name '.genai.*' -o -name '*.raw.png' | wc -l
```

Never leave scratch inside a served directory, whatever the plan's own gates check.

### Concurrent generation

- Never let more than one agent generate into the same served folder (e.g. `public/figures/`) while each runs its own hygiene sweep. On 2026-09-18 a broad `find … -name '.genai.*' -o -name '*.raw.*' -delete`-style sweep by one agent removed another agent's finished release asset (`demo-fishing.png`) from the shared folder.
- Rule: ONE agent per asset directory; or generate into a per-agent scratch directory OUTSIDE the served tree (e.g. `{runs_dir}/scratch/<agent>/`) and copy only the selected final into place.
- Hygiene deletes by EXACT path only (`rm -rf <dir>/.genai.<output>/`), never by glob or `find -delete` in a folder others write to.
- After hygiene, `ls -la` the folder and assert every expected release asset is still present before reporting.

## 6. The eval record

Every asset-producing run writes a `media-eval.md` in its `runs_dir` (or the plan's named
equivalent) recording, per asset:

- the prompt file and the service/model that actually ran;
- **per-candidate pass/fail with the reasons** — score against threshold, which criteria
  failed, any `reject_if` hit;
- the true candidate count (see the short-circuit above);
- the human eyeball verdict for anything the judge returned un-scorable;
- the critique-pass outcome and what changed because of it.

Rejects are honored: a `reject_if` hit disqualifies a candidate no matter how good it looks.
Never claim candidates that were not drawn, or scores that were not produced.

## 7. Fallbacks (degrade, log, continue)

Skill and tool references are advisory — a missing one is a logged degradation, never a
blocked run.

- **media-generator absent** — author the schema-0.4 YAML by hand from the keys in §2 (one
  file per slot) and run the CLI without coaching; `--no-eval` for a first look, then add the
  eval block before anything ships. Note the degradation in the run log.
- **`generate-media-prompt` absent** — check with `command -v generate-media-prompt`; install
  via `make install-utilities` from the monorepo root
  (`Portfolio/Utilities/Makefile`, which installs into `~/.local/bin`). The installed binary
  can also lag `media-tool` source — if a provider fails silently ("All candidates failed",
  zero provider output), reinstall before blaming the prompts.
- **Both unavailable, or the slot needs pixel-perfect type** — hand-build the asset as an
  SVG/HTML template and disclose the downgrade in the run log.
- **graphic-designer absent** — apply the critique checklist mechanically per candidate:
  (1) clean negative space where headline text sits, (2) no garbled or fake-legible text,
  (3) subject hierarchy reads at thumbnail size, (4) palette doesn't fight the page
  background — and note the degradation.

## 8. Skills to pair

| Skill | Role |
|---|---|
| **media-generator** | Authoring `.media.prompt` files and driving the CLI — the runtime home |
| **graphic-designer** | Critique and sign-off pass before any visual asset ships |
| **user-experience-engineer** | SVG mockup/wireframe templates when the slot is structural, not generated |

## 9. Lessons from overnight runs (2026-09-18)

- Brief plates for dark/OLED pages with MEASURED luminance targets (e.g. mean ≤65, median
  ≤50, p90 ≤140, <15% of pixels above mid-grey at 200px) and re-measure the render;
  adjectives ("darker", "pale sky") do not steer the generator.
- Eval gates miss rendered text and penalise deliberately low-fidelity registers: view
  every plate; treat a score below gate as a prompt to look, not a reason to reject; record
  `visual_qa` per asset in the manifest.
- Generator floors exist (exposure, hull colour): after 3 targeted re-rolls with no
  movement, stop; either change the scene (time of day) or apply a disclosed post-render
  grade recorded in the manifest — never burn rolls silently.
- Provider limits to check before designing prompts: one input image per request (qwen
  multimodal), no JPEG output (convert after), lexical content-filter refusals ("AV cart")
  — rename the noun before rewriting the concept.
- Any corpus/seed loaded into a store: verify the PAIR (rows flagged synced == index object
  count) — "jobs completed" is not evidence; run a dry-run AND a small real slice before the
  full load; expect the first real load to find provider/config defects (rate limits, object
  store, API status semantics).
