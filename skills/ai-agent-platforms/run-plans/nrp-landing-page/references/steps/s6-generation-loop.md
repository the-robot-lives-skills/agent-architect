# s6 — Generate, evaluate, and select art (user-gated)

> Cross-plan reference: [`../../../_shared/media-assets.md`](../../../_shared/media-assets.md)
> — the shared running/eval/hygiene contract these steps specialize.

This step spends generation budget and locks the visual direction — it runs only on
explicit user approval (`confirmation: user`).

## Loop

1. **Confirm the gate.** Restate the approved direction set + prompt files to the user;
   generate only on their go.
2. **Generate.** `generate-media-prompt media/*.media.prompt` with the service/model
   chosen at s5. One prompt file at a time on the first pass so failures isolate.
3. **Eval.** Honor each file's `eval:` block — `pass_threshold`, `required_pass`
   criteria, and `reject_if` (a reject_if hit disqualifies the candidate no matter how
   pretty). Record per-candidate pass/fail + which service/model ran in the run's
   `media-eval.md`.
4. **Eyeball everything.** Image-eval judges can return "un-scorable" and the CLI
   accepts it — un-scorable assets (especially crowds/faces) get human eyes before
   they ship. The runner's eyes count, and it says what it saw in the run log.
5. **Critique pass** (graphic-designer, or the fallback checklist): contrast against
   the page background, subject hierarchy, negative space where headline text will sit,
   text integrity (no garbled words, no double-filled UI elements), brand-color
   discipline (photos stay natural; brand color enters via type/overlays).
6. **Refine or accept.** Re-prompt rejected candidates with the failure named in the
   prompt text AND the negatives; at most two refinement rounds per slot before
   escalating to the user with what you have.

## Running the media tool

- **`-n <k>` requests candidates, the eval gate can short-circuit it.** `generate-media-prompt
  -n 3 og-image.media.prompt` asks for up to 3 candidates, but the tool stops drawing as
  soon as one clears `eval.pass_threshold` (and every `required_pass` criterion, with no
  `reject_if` hit) — it does not always generate all `k`. A real run requested `-n 3` and
  the first candidate passed at 0.933 against a 0.75 threshold, so only 1 was ever drawn.
  **Record what actually happened**, not what was requested: `media-eval.md` should say
  "requested -n 3; 1 candidate generated and evaluated (gate satisfied on first attempt)"
  rather than implying three were compared.
- **`--refine`** opens an interactive regenerate loop when nothing clears the gate —
  prefer it over hand-editing the prompt and re-running cold, since it carries the prior
  attempt's context forward.
- **Post-processing for exact pixel targets (e.g. the OG card).** The tool does not
  guarantee exact `output.dimensions` (s5 §2). After selecting the passing candidate,
  crop-then-resize deterministically to the slot's exact size — for the OG card
  (1200x630, 1.91:1), a real run did a lossless center-crop to the target aspect ratio
  first, THEN resized, to avoid stretching:
  ```bash
  # raw generation was 1376x768 (1.79:1); target is 1200x630 (1.905:1)
  sips -c 722 1376 og-image.png   # center-crop to 1376x722 (matches target aspect)
  sips -z 630 1200 og-image.png   # resize to the exact final pixel size
  ```
  (ImageMagick `convert -gravity center -crop WxH+0+0 +repage` then `-resize WxH!` is the
  non-macOS equivalent.) Verify the result with the bundled checker:
  `{plan_root}/bundled/verify-landing.sh og {inputs.landing_dir}/assets/og-image.png`.

## Scratch hygiene (mandatory — run after selection, before m3 gate)

The tool writes working artifacts next to the output it produces, in a `.genai.<output-
filename>/` directory (e.g. `.genai.og-image.png/` beside `og-image.png`), holding every
generated candidate plus a `.metadata.yaml` sidecar. When the output lands directly in
`public/` (or any framework's static-serve root), **that scratch directory and any
manually-kept raw pre-crop file (e.g. `og-image.raw.png`) are inside the served root and
will ship as live, world-reachable URLs if not removed.** A real run left both behind
next to the final asset until caught in review.

> See the shared media-assets reference for concurrent-generation rules (§5 → Concurrent generation).
> When multiple agents are generating, coordinate to prevent one agent's hygiene sweep from
> deleting another's release assets.

After the passing candidate is selected and any post-processing (crop/resize) is done:

1. Delete the `.genai.<name>/` directory for every generated asset under the landing
   dir.
2. Delete any `*.raw.png` (or similarly-named pre-post-processing draft) kept for
   reference during the run.
3. Check before calling m3 done:
   ```bash
   find {inputs.landing_dir} -name '.genai.*' -o -name '*.raw.png' | wc -l   # must print 0
   ```

This is not optional cleanup — it is a shipping-safety step, and the plan's m3 exit
criteria and final checklist both check for it (see `plan.yaml`).

## Likeness & content rules (hard, not advisory)

- Never synthesize a real person's likeness, name, or case. If campaign-class, the art
  is faceless/nameless by design (empty lectern, placards, seals — the shipped pattern).
- Salute-gesture gotcha: "unified salute" phrasing produces fascist-rally imagery. It
  lives in `reject_if` + negatives; prompt for festival waving / objects held aloft
  instead.

## Place outputs

- Section/hero art → `{landing_dir}/assets/` with the EXACT filenames the page will
  reference (lowercase, WebP preferred, ≤ ~200KB each).
- OG card → `{landing_dir}/assets/og-image.png` at exactly 1200x630 (the m3 gate
  measures it with sips).
- Convert PNG/JPG outputs: `cwebp in.png -q 82 -o <slot>.webp` or squoosh.

*Fallback (graphic-designer absent):* apply this checklist mechanically per candidate —
(1) headline text area has clean negative space, (2) no garbled/legible-fake text,
(3) subject hierarchy reads in a 2-inch thumbnail, (4) palette doesn't fight the page
background — and note the degradation in the run log.

## Lessons from overnight runs (2026-09-18)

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
