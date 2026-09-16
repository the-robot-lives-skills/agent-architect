# s4 — Run primary-signal validation probes

Create `{runs_dir}/validation.md`. The step's gates: an **`- evidence:` line for every
`- probe:` line**, and the judge-checked item — the runner **quotes the deciding
evidence per finalist** and classifies it against the signal hierarchy.

> Method: **market-intelligence** (`SKILL.md`, Phase 4; `keyword-research.md`).
> Inlined below — log the degradation if absent.

## File skeleton (exact — the gates grep it)

```markdown
# Validation probes

## <finalist niche>
- probe: search-volume | community-pain | competitor-gap
- signal: strong | medium | weak
- evidence: "<the deciding quote or number> — <where it came from>"
- verdict: advance | drop
```

## The three primary-signal probes

Each finalist needs **at least one** probe; two or three from different families is
better when the deep-dive evidence was medium or weak:

1. **search-volume probe** — does observable search interest exist for the problem?
   (autocomplete saturation, trends direction, "how do I …" query volume). Free tools
   only in the default path.
2. **community-pain probe** — sample recent threads where people state the pain in
   their own words and ask for solutions. Capture an actual quote, with the
   community/date. Paraphrase is not evidence; quote it.
3. **competitor-gap probe** — check whether existing solutions leave the gap the
   deep-dive claimed: pricing above the audience's reach, quality complaints recurring,
   the specific format missing. The claim being tested is the deep-dive's gap line.

## Rules

- **Classify honestly.** `signal:` reflects the hierarchy (strong/medium/weak from the
  s3 guide), not hope. A weak-signal probe with an `advance` verdict needs a second,
  stronger probe or a `drop`.
- **Evidence lines carry quotes or numbers, not adjectives.** "reddit.com/r/X thread,
  2026-09: 'I'd pay for this tomorrow'" — not "lots of interest".
- **All finalists get probed.** A finalist skipped here cannot appear on the shortlist.
- **Dropping a finalist is a valid, useful result** — mark `verdict: drop` with the
  evidence and move on. Do not soft-pedal a kill to protect the shortlist count.
- **Money rule:** the probes above are free by design. If a step would use a paid data
  source (Semrush, Ahrefs, SpyFu, paid API tiers), stop and ask the user before any
  external spend; never assume consent.

## What "done" looks like

The m4 gate passes when evidence lines ≥ probe lines (every probe recorded produced
evidence) and the runner can quote the deciding evidence per finalist. A finalist whose
probes all come back weak should already show `verdict: drop` — s5 scores only the
survivors of this step.
