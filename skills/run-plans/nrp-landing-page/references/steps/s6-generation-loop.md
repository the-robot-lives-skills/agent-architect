# s6 — Generate, evaluate, and select art (user-gated)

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
