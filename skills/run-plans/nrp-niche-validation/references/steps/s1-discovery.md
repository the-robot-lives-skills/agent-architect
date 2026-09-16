# s1 — Enumerate candidate niches

Create `{runs_dir}/candidates.md`. The step's gates: **at least 10 `### <niche>`
sections**, each with a **`- source:` line**, plus a `## Framing` section.

> For the full discovery prompt and frameworks, see **market-intelligence**
> (`SKILL.md`, Phase 1; `niche-discovery.md`). This guide inlines the essentials so the
> run proceeds if that skill is absent (log the degradation).

## File skeleton (exact — the gates grep it)

```markdown
# Candidate niches

## Framing
- Market space: {inputs.market_space}
- Constraint set: {inputs.constraints}
- Shortlist target: {inputs.shortlist_size}

### <niche name>
- source: <where it surfaced — subreddit, thread, search trend, launch site, …>
- hook: <the pain or gap, one line>
```

One `###` section per candidate. Never merge two candidates into one section; never
leave a `- source:` line empty — a candidate with no citable source is an assumption,
and assumptions are what this plan exists to eliminate.

## Procedure

1. **Frame first.** Write the Framing section verbatim from the collected inputs before
   any research. Every later gate reads back against this constraint set.
2. **Generate 10–20 candidates** using at least three of these discovery frameworks:
   - **Community mining** — niche subreddits, Discord/fora, Facebook Groups: what does
     this community complain about repeatedly?
   - **Complaint archaeology** — read 1–3-star reviews of existing products in the
     space; the complaints are the gaps.
   - **Search-trend mining** — autocomplete and trending queries around the market
     space; "how do I …" phrasings are explicit demand.
   - **Adjacent-audience transfer** — a solution that works for audience A with no
     equivalent for audience B.
   - **Launch-site gap-spotting** — Product Hunt / Indie Hackers launches in the space:
     what launched, what launched and died, what nobody has attempted?
3. **Record the source at capture time**, not from memory afterwards. If a candidate
   came from the runner's own inference rather than an observed source, mark
   `- source: inference (unverified)` — screening (s2) treats those skeptically.
4. **Stop at 10+ and write the file.** Discovery is breadth, not depth — deep-dive work
   belongs to s3. Do not pre-judge candidates here; screening's job is the kill step.

## What "done" looks like

The m1 gate passes mechanically: ≥10 `### ` sections, ≥10 `- source:` lines, a
`## Framing` header. If you cannot reach 10 honest candidates for the market space,
that is itself a finding — say so in the Framing section and let the run proceed; the
gate will hold it open and the escalation path (m1 `on_fail`) surfaces the shortage to
the user rather than padding the list with duplicates.
