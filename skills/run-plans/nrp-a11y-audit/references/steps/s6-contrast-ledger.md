# s6 — Compute the contrast ledger

Contrast is arithmetic, not vibes. Every contrast claim in this audit is a number the
bundled tool printed — ratios are **computed, never eyeballed**, and the m5 gate
re-computes every ledger row from its colors.

Load the **web-accessibility** skill (`references/color-and-contrast.md`) for method
detail; this guide stands alone.

## Thresholds (from the plan's WCAG 2.2 AA checklist)

| What | Criterion | Minimum |
|---|---|---|
| Body text | 1.4.3 | 4.5:1 |
| Large text (≥ 24px regular, ≥ 18.66px bold) | 1.4.3 | 3:1 |
| UI component boundaries, icons, focus indicators | 1.4.11 | 3:1 |

## 1. Collect the color pairs

For every text style and UI component on the scoped pages (body copy, headings, links,
button text/borders, placeholder text, disabled states, the focus indicator observed in
s4), get the **computed** foreground and background — browser devtools on the live page,
or the served CSS/token files if the variables resolve unambiguously. Watch for the
classic misses: placeholder vs. input background, link text on tinted cards, disabled
button text, white text over a photo (use the photo's lightest region under the text as
the effective background — and say so in the selector field).

## 2. Compute — the tool invocation is the evidence

```bash
python3 "{plan_root}/bundled/contrast.py" '#949494' '#ffffff' --min=4.50
# → 3.03   (exit 1: below threshold)
```

Quote the printed number. `--min=` makes the invocation itself pass/fail, so a failing
row is a failing command in the run log, not an opinion.

## 3. One ledger row per pair

`{runs_dir}/contrast-ledger.md`, grammar in `references/register-format.md`:

```
- L01 | 1.4.3 | pricing h2.price | #949494 on #ffffff | 3.03 | 4.50 | FAIL
- L02 | 1.4.3 | nav a | #595959 on #ffffff | 7.00 | 4.50 | PASS
- L03 | 1.4.11 | button.primary border | #d0d0d0 on #ffffff | 1.61 | 3.00 | FAIL
```

## 4. Close the loop into the register

Every FAIL row gets (or joins) a `## Violations`-section register row citing the ledger
line (`… (ledger L01) | fix: darken fg to #595959`), and criterion 1.4.3 / 1.4.11
coverage flips to FAIL citing those rows. Every PASS row is evidence toward the
corresponding PASS coverage line at s7.

Rows that turn out fine still stay in the ledger — a documented PASS is what lets the
coverage line say PASS without hand-waving.
