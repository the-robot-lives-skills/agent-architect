# s5 — Score the finalists

Open `{runs_dir}/shortlist.md` and write the `# Score table` section: one `### <niche>`
block per finalist that survived s4 with `verdict: advance`. The gate is mechanical:
`{plan_root}/bundled/scorecard.sh {runs_dir}/shortlist.md` must exit 0.

> The rubric is **market-intelligence**'s six-dimension weighted scoring framework
> (`SKILL.md`, Phases 1 & 5; `niche-scoring-template.md`). It is inlined here in full —
> this is also the skill-absent fallback; log the degradation if the skill is missing.

## The rubric

Score each dimension 1–10, multiply by weight, sum to a total out of 10.0:

| Dimension | Key in file | Weight | What 1 and 10 mean |
|---|---|---|---|
| Market Size | `market_size` | 0.15 | 1 = tiny · 10 = large and growing |
| Pain Severity | `pain_severity` | 0.20 | 1 = nice-to-have · 10 = critical daily frustration |
| Willingness to Pay | `willingness_to_pay` | 0.20 | 1 = no evidence · 10 = proven buyers spending $100+ |
| Competition Level | `competition` | 0.15 | 1 = red ocean · 10 = blue ocean / no direct competitors |
| AI/Product Fit | `ai_fit` | 0.15 | 1 = poor fit · 10 = perfectly suited to realistic formats |
| Your Advantage | `your_advantage` | 0.15 | 1 = no knowledge edge · 10 = deep expertise / unique insight |

**Thresholds:** total ≥ 7.0 → `pursue` · 5.0–6.9 → `build-when-capacity` · < 5.0 → `pass`.

## File skeleton (exact — the scorecard parses it)

```markdown
# Score table

### <niche name>
- market_size: 8
- pain_severity: 9
- willingness_to_pay: 8
- competition: 7
- ai_fit: 8
- your_advantage: 7
- total: 7.9
- verdict: pursue

# Shortlist
```

(The `# Shortlist` section itself is s6's output; leave the header or let s6 write it.)

## Rules

- **Every score cites evidence.** Score from what deep-dive.md and validation.md
  recorded — a dimension with no recorded evidence behind it defaults to the middle
  (5) with a note, never to an optimistic guess. The acceptance criteria make every
  score traceable to `deep-dive.md` or `validation.md`.
- **Arithmetic must be exact.** The scorecard recomputes each total from the six
  weights and fails on a mismatch greater than 0.05.
- **Verdict must match the threshold.** The scorecard also checks the verdict against
  the total; a 7.9 scored `build-when-capacity` fails the gate.
- **Only advanced finalists get blocks.** A finalist s4 dropped stays dropped; scoring
  it back to life here is gate-defeating.

## Worked example (from the source framework)

```
Market Size:        8 × 0.15 = 1.20
Pain Severity:      9 × 0.20 = 1.80
Willingness to Pay: 8 × 0.20 = 1.60
Competition:        7 × 0.15 = 1.05
AI Fit:             8 × 0.15 = 1.20
Your Advantage:     7 × 0.15 = 1.05
TOTAL:                       7.90 → pursue
```

## What "done" looks like

The scorecard passes on `{runs_dir}/shortlist.md`: every block complete, totals exact,
verdicts consistent. s6 then writes the ranked `# Shortlist` section under the table.
