# s4 — Ideate and draft abstracts for the eligible set

Produce `content/abstracts.md`: one `## Abstract` section per accepted topic. The m3
gate needs **at least (cadence x horizon) sections**, each carrying an
`- Effort:` line — s5 slots these onto the calendar, so an abstract short of the slot
count is a shortfall that surfaces here, not mid-calendar.

> For ideation modes and abstract templates (full / quick batch / platform-optimized),
> see **content-generator** (`research-prompts.md` section 5,
> `article-templates.md`).

## Per-abstract shape

```markdown
## Abstract: <SEO-optimized title>
- Type: tutorial | explainer | opinion | comparison | list | case study | news analysis
- Platform: Dev.to | Substack | Medium | <site blog> | ...
- Keywords: <primary>, <secondary>
- Hook: <one sentence — why a reader stops scrolling>
- Abstract: <2–3 sentences: what the piece argues/shows, for whom, and the differentiator vs existing coverage>
- Effort: <hours>
- Priority: high | medium | low
```

The gate greps `^## Abstract` for the count and `- Effort:` for completeness — keep both
labels verbatim, one of each per abstract.

## Procedure

1. Take every backlog row with Decision `proceed` (and every `refine` row whose refined
   angle now passes). Titles come from the backlog; sharpen for search intent, don't
   re-invent the topic.
2. Apply content-generator's ideation metadata per idea (type, intent, evergreen score,
   conversion potential) — it feeds s5's pillar balance and s6's effort-based assignment.
3. Respect content-generator's mix bias: roughly 70% evergreen / 30% timely. A calendar
   that is all timely spikes expires before the horizon ends.
4. If eligible topics still fall short of the slot count after honest scoring, stop and
   escalate with the shortfall number — do not pad with variants.

## Anti-patterns

- Writing full drafts here — this plan ends at handoff; a draft belongs to the
  downstream writing work the handoff notes assign.
- One-line "abstracts" that restate the title — the Abstract field must carry the
  differentiator vs existing coverage (the Gap column from s3 is the raw material).
- Platform chosen by habit — match platform to type and audience per the scope notes
  inventory from s1.

## Fallback (content-generator skill absent)

Draft abstracts as plain markdown with the exact fields above (Title/Type/Platform/
Keywords/Hook/Abstract/Effort/Priority) — the field set is this plan's contract, not the
skill's. Note the degradation in the run log.
