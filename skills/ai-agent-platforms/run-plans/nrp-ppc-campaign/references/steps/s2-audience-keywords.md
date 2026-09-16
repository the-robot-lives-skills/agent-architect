# s2 — Audience, keyword & negative-seed brief

Produce `marketing/ppc/audience-brief.md`. Every choice in it needs a stated evidence
basis; "we think" is not evidence. The brief is also where the **kill criteria are
pre-declared** — before any money moves. This ordering is the point: kill criteria
written after spend is live are rationalizations, not criteria.

## Document shape

```markdown
# Audience brief — <campaign slug>

## Segments
- Segment: <name> — <search intent / interest / lookalike basis>, evidence: <source>
- Segment: <name> — …
(≥ 2; each names its evidence: positioning doc, market-intelligence research,
customer interviews, platform audience estimates)

## Keyword & targeting seeds
- Seed: <keyword / interest / demographic bucket> — <why>
(≥ 5 total seeds across segments; for google-ads prefer exact/phrase-match search
terms with commercial intent; for meta prefer interest stacks + lookalike basis)

## Negative seeds
- Neg: <term/audience to exclude> — <why>
(≥ 5: free-tier seekers, job seekers, competitor brand terms you can't win,
irrelevant senses of your keywords, existing customers)

## Economics
- Target CPA: <number> — derivation from product value
- Daily cap: <number> (must equal the run's declared cap — the plan never exceeds it)

## Kill criteria
- Kill: <numeric condition, e.g. "after 3x target CPA in spend with 0 conversions">
- Kill: <numeric condition, e.g. "CPA > 2x target after 14 days">
(≥ 2, all numeric, all derived from the daily cap and target CPA; the m5 review
evaluates THESE criteria verbatim — add or edit them now, never after launch)
```

## Principles

- **Kill criteria must be numeric and mechanically decidable.** "Performance is
  disappointing" is not a criterion. "Cost per conversion exceeds 2x target CPA after
  the monitoring window" is.
- Negative seeds are the highest-ROI lines in the brief — every one is spend you never
  waste. Mine them from: keyword ambiguity, free/user-community intent, and segments
  that convert but never pay.
- If **market-intelligence** is installed, lean on its niche/audience scoring for
  segment evidence; if absent, the fallback applies — derive segments from the
  positioning doc and direct customer knowledge, and say so in the brief.

## Gate

`{plan_root}/bundled/ppc-gate.sh aud marketing/ppc/audience-brief.md` — needs ≥2
`- Segment:`, ≥5 `- Neg:`, ≥2 `- Kill:` lines, each formatted exactly as shown above.
