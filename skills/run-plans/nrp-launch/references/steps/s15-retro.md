# s15 — T+7 retro

Measure the funnel, not the applause. Upvotes and impressions are inputs; signups,
activation, and week-one retention are outputs. Every launch gets a retro, and the retro
feeds the next beat — that's what makes a launch a sequence instead of a day.

## Format — `marketing/launch-retro.md`

Full rewrite on re-run (step is idempotent). The gate (`readiness.sh retro`) counts
table rows under `## Metrics` (header + separator + ≥3 data rows) and entries under
`## Carry-forward`:

```markdown
# Launch retro — <product> (T0 <date> → T+7 <date>)

## Metrics
| Metric | Target | Actual | Delta | Note |
|---|---|---|---|---|
| Signups | 100 | 74 | -26% | HN thread, not PH, drove signups |
| Activation (first-value <5 min) | 60% | 71% | +11pp | onboarding fixes from soft launch held |
| Week-one retention | 40% | 31% | -9pp | drop-off at second-run; see carry-forward |
| Traffic by utm_source | — | <table or links to analytics> | | |

## What worked
- <…>

## What didn't
- <…>

## Carry-forward
- <change for the next beat — each one actionable, with an owner>
```

Metrics come from the UTM-tagged links (s7) and the analytics layer — attribution is
the payoff for UTM discipline. Pull per-`utm_source` numbers so channel kill signals
from s3 get their verdict.

## Rules for the table

- **Target before Actual.** A target invented after seeing the number is not a target —
  use the targets set in s4's checklist items, or mark the row's target honestly as
  "none set" and say why in Note.
- **Delta with a cause.** Every row's Note names the leading explanation, even when the
  explanation is "we don't know — instrument X next time".
- **Three rows minimum** is the gate, not the bar: signups, activation, and one
  retention metric is the floor for a credible retro.

## Carry-forward

Each entry is a change, not an observation: "add second-run nudge email (owner: <name>)"
not "retention was low". Feed positioning-level surprises back into
`marketing/positioning.md` (s2) and channel verdicts into the next launch's s3. If the
launch was a release, hand off to **nrp-release-promote** next; if SEO surfaced as the
gap, **nrp-seo-baseline**.

> For the retro template and funnel definitions, see **marketing**
> (`references/launch-metrics.md`). Skeleton: `assets/retro-skeleton.md`.
