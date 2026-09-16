# s3 — Score demand and decide the backlog

Turn the research corpus into `content/topic-backlog.md`: one row per candidate topic,
each with a demand score and an explicit decision. The m2 gate runs
`{plan_root}/bundled/backlog-check.sh` — it fails on any row with a non-numeric Score or
a Decision outside {proceed, refine, skip}, and on fewer eligible (non-skip) rows than
the calendar needs (cadence x horizon).

> For niche/competitor validation, see **market-intelligence**; for keyword/search-intent
> sanity, see **seo-guru**.

## Format (columns are load-bearing — the gate parses them)

```markdown
# Topic backlog — <niche>

| Topic | Type | Score (/20) | Gap | Decision |
|---|---|---|---|---|
| <topic> | tutorial | 14 | top 5 articles are all pre-<year>; no <angle> coverage | proceed |
| <topic> | opinion | 9 | competing piece is strong but stale | refine |
| <topic> | news analysis | 6 | covered exhaustively by better-placed sites | skip |
```

Column order is fixed: 1 Topic, 2 Type, 3 Score, 4 Gap, 5 Decision. "Refined" rows get
their topic text updated in place; a refine that lands upgrades the decision to proceed.

## Scoring rubric (content-generator Phase 2)

Score each factor 1–5, sum to /20:

| Factor | What to check |
|---|---|
| Search volume | autocomplete presence, related queries, trend direction |
| Community activity | HN/Reddit/forum discussions in the past 3–6 months |
| Competition quality | top 5 ranking articles — depth/recency/angle/format/audience gaps? |
| Timing relevance | heating up, stable, or cooling? |

Thresholds: **>12 proceed · 8–12 refine (sharpen the angle, rescore) · <8 skip.**
Record the factor breakdown in the Gap column when it drove the decision (e.g.
"score 11 → refined angle from X to Y → 14").

## Gate discipline

- A backlog row **without a demand signal does not get a "proceed"** — it gets skipped or
  flagged with what evidence is missing. Unvalidated topics must never reach the
  calendar; the acceptance criteria say so and the m2 gate enforces the row shape.
- Duplicating a topic with reworded titles to manufacture eligible count games your own
  gate — don't.
- Eligible count < cadence x horizon after honest scoring? Go back to s2 and mine more,
  or surface the shortfall — do not lower the bar silently.

## Fallbacks (skills absent)

- **market-intelligence missing:** manually review the top 5 articles per candidate for
  depth/recency/angle/format/audience gaps; write findings into the Gap column.
- **seo-guru missing:** validate keywords via autocomplete and related-query mining only;
  topics with no observable search presence get marked evergreen/community-only in the
  Gap column rather than dropped.
- Note both degradations in the run log.
