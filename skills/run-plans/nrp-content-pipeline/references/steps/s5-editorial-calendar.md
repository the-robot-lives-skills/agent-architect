# s5 — Lay out the editorial calendar

Produce `content/editorial-calendar.md`: dated, channel-assigned slots covering the
full horizon. The m4 gate runs
`{plan_root}/bundled/calendar-check.sh <file> $(( cadence * horizon ))` — it fails on
fewer slots than the horizon needs, on any slot missing a date/topic/channel, on
malformed dates, or on out-of-order dates.

> For calendar, pillar mapping, series, and cross-posting templates, see
> **content-generator** (`content-calendar.md`).

## Format (columns are load-bearing — the gate parses them)

```markdown
# Editorial calendar — <site> — <horizon> weeks

| Date | Week | Topic | Channel(s) | Status |
|---|---|---|---|---|
| 2026-09-21 | 1 | <exact abstract title> | site blog + Dev.to | planned |
| 2026-09-24 | 1 | <exact abstract title> | Substack | planned |
```

Column order is fixed: 1 Date, 2 Week, 3 Topic, 4 Channel(s), 5 Status.
**The Topic cell must match the abstract title exactly** — s7's cross-check greps the
title into `content/abstracts.md` and the `- Topic: <title>` assignment into the handoff
notes; a paraphrase fails the pipeline.

## Procedure

1. Compute the slot budget: cadence x horizon slots. Spread them across the horizon's
   weeks in date order (content-generator's bias: consistent weekly cadence beats bursts).
2. Order by priority first, then pillar balance: map each abstract to a content pillar,
   keep roughly even pillar rotation, and surface underserved pillars as a one-line note
   under the table.
3. Assign channel(s) per slot from the abstract's Platform field; note primary vs
   syndication (s6 builds the full cross-post map).
4. Include timely topics at dates that make sense for their window — a cooling trend
   slotted in week 4 is waste; front-load those.

## Anti-patterns

- Slots with TBD topics — the gate rejects empty Topic cells, and a TBD slot is an
  unfilled commitment.
- Week 1 overloaded, week 4 empty — the gate counts slots but you should also honor the
  cadence distribution; an 8-slot calendar with 7 posts in week 1 passes the script and
  fails the intent.
- Renaming titles "to sound better" between s4 and here — every rename must be applied
  to the abstract file too, or s7 fails the run.

## Fallback (content-generator skill absent)

Lay slots out on an even weekly grid at the chosen cadence, rotate pillars round-robin,
and keep primary-vs-syndication channels inline in the Channel(s) cell. Note the
degradation in the run log.
