# s2 — Build the research corpus

Produce `content/research-corpus.md`: the trend and keyword evidence for the niche,
every entry citing where it came from. The m1 gate needs **at least 10 `Source:`-cited
entries** — the exact string `Source:` inside each entry is what the gate greps, so keep
the field label verbatim.

> For the research prompt library (trend queries, community mining, keyword strategies),
> see **content-generator** (`research-prompts.md`, sections 2–3).

## Procedure

1. **Mine at least four source classes** for the niche (adapt from content-generator's
   Phase 1):
   - Web search: trend queries, "People also ask", autocomplete expansions
   - Communities (HN, Reddit, forums): debates, recurring questions, pain points
   - Social/video/podcast: what is heating up, what has written-companion gaps
   - Platform-specific: how the niche performs on the target publish platforms

2. **Write the corpus in two sections**, entries as one-liners with a citation:

```markdown
# Research corpus — <niche>

## Trends
- <trend observation, one line> — Source: <url or community + date>

## Keywords
- <keyword/query> — Source: <autocomplete / Trends / related-queries + date>
```

   Mark each keyword with its intent (informational / commercial / problem) and a
   first-pass evergreen-vs-timely tag — s3 and s4 reuse these.

3. **Cite everything.** An entry without a `Source:` field is an opinion, and the gate
   counts opinions as missing evidence. If a signal came from a private observation
   (e.g. the site's own analytics), cite it as such explicitly: `Source: site analytics,
   <period>`.

## Anti-patterns

- Dumping raw search results — the corpus is distilled one-liners with citations, not a
  scrape log (raw dumps belong in the run log, not the artifact).
- One source class dominating (all trends, no keywords, or all Reddit) — s3's demand
  scores need both discovery signals and search signals.
- Inventing plausible-sounding trends without checking a source to save time — the whole
  plan's honesty rests on this file.

## Fallback (content-generator skill absent)

Run plain web searches per source class, collect 10+ observations/keywords, and score
demand manually per the inline rubric in s3. Note the degradation in the run log.
