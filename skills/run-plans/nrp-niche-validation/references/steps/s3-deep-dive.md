# s3 — Deep-dive the survivors

Create `{runs_dir}/deep-dive.md`. The step's gates: every survivor from screening.md's
Survivors list gets a **`## <niche>` section** with **`### Demand`**, **`### Competition`**,
and **`### Monetization`** subsections (the gate greps `### Monetization`; the
judge-checked item cross-checks the survivor lists — keep names identical between files).

> Frameworks: **market-intelligence** (`SKILL.md`, Phase 3; `niche-research-templates.md`)
> and **monetization-strategy** (income-stream assessment). Both inlined below — log
> degradations if absent.

## File skeleton (exact — the gates grep it)

```markdown
# Deep dives

## <niche name>

### Demand
- <signal>: <observation, strongest signals first>

### Competition
- <existing solution>: <price / quality / common complaint>

### Monetization
- <path>: <why it fits — or doesn't — given {inputs.constraints}>
```

## The signal hierarchy (strongest first — order Demand entries this way)

**Strong (high confidence):** existing profitable products in the space · large active
community discussing the pain · high search volume for problem keywords · people
explicitly asking "how do I …".

**Medium:** growing search interest · some existing solutions · moderate community size.

**Weak (low confidence):** assumption-based hunches · tiny communities · *no* existing
solutions (often means no demand, not untapped demand) · declining interest.

A Demand section whose strongest entry is a weak signal is a niche on death row — s4
will likely kill it; say so rather than inflating the prose.

## Procedure

1. **Demand** — audience profile in miniature: who they are, where they gather, what
   they complain about. List concrete observed signals, ranked strong → weak. Name the
   community or source next to each signal.
2. **Competition** — find 5–10 existing solutions (direct same-format, plus indirect
   free/alternate-format). For each: price, apparent quality, and the most common user
   complaint (reviews are the gap map). Close with the gap line: format, quality,
   audience, or price gap the runner could own.
3. **Monetization** — evaluate the standard paths against the constraint set: digital
   products, content/affiliate or ads, services, licensing. Keep the one or two with the
   best fit; note the price points observed in Competition as the willingness-to-pay
   anchor. (monetization-strategy's assessment framework sharpens this when installed.)
4. **One section per survivor, identical spelling** as the Survivors list in
   `{runs_dir}/screening.md` — the m3 judge-check cross-references the two lists.

## What "done" looks like

The m3 gate passes when deep-dive.md is non-empty, at least one `### Monetization`
exists, and no survivor from screening is missing a section. Depth bar: each section
names real, observed things (a subreddit, a product, a price) — not adjectives. What you
write here becomes the evidence base s4 probes and s5 scores.
