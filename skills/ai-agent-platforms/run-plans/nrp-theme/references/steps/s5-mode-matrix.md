# s5 — Run the mode-verification matrix with tool-quoted contrast

Goal: every configured mode passes the full matrix from theme-designer's
verification-and-drift reference, and every contrast verdict is backed by a quoted
number from the bundled checker — not an eyeball.

## 1. Compute, don't eyeball

Pull the resolved token values per mode from the generated CSS (or vars + color-modes
directly), then check pairs without leaving the terminal:

```bash
node <theme-designer-skill>/scripts/check-contrast.mjs "#f5efe8" "#1a1512" --all
```

`--all` adds the AA/AAA verdicts. Paste the command **and** its output into the record —
the gate and the acceptance criteria quote these verbatim.

## 2. Run the matrix per mode

For each mode in `{inputs.modes}` (light → dark → high-contrast/forced-colors, using
the viewer's ColorModeToggle and devtools emulation), write one row per check to
`{runs_dir}/mode-verification.md`:

```
mode: light
body-text vs surface        | PASS | 12.4:1  (check-contrast #f5efe8 #1a1512 --all -> "12.41:1 AAA")
muted-text vs surfaces      | PASS | 5.1:1   (incl. surface-alt — the classic dark-mode failure)
accent as text/UI on surface| PASS | 4.6:1 body-size; 3:1+ large/UI
semantic states             | PASS | >= 4.5:1 per pair; distinguished by icon/label, not hue alone
meaningful borders          | PASS | 3.2:1 input boundaries (decorative dividers per treatise stance)
focus indicator             | PASS | visible on buttons/inputs/nav; >= 3:1 vs surface steps; matches §9 spec
mode toggle distinct render | PASS | light vs dark visibly + structurally distinct
```

Thresholds: body/muted/accent-as-text ≥ 4.5:1 (≥ 7:1 where the treatise §9 commits AAA
— high-contrast mode especially); accent as large text/UI ≥ 3:1; meaningful boundaries
≥ 3:1; focus visible everywhere; toggle produces a genuinely distinct render. Any FAIL
row means the gate fails — fix the YAML (seed change first, facet second), re-serve,
re-run the affected rows.

## 3. Record honestly

- Keep the `check-contrast` command lines in the file — the gate greps for them.
- Use `PASS`/`FAIL` literally; the gate fails the milestone on any `FAIL` string.
- If the treatise waived §9 at s1, run the matrix anyway and mark the file
  `advisory: §9 waived at intake` — the rows still get numbers, the waiver rides in the
  conformance note.

## Done when

- mode-verification.md exists, has rows for every configured mode, zero `FAIL` lines,
  and at least two quoted check-contrast command+output pairs.
