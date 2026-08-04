# Print on Demand Project Tracker

> Track niches, products, designs, prompts, and sales across all POD platforms.

---

## Table of Contents

- [Dashboard](#dashboard)
- [Active Niches](#active-niches)
- [Design Catalog](#design-catalog)
- [Ideas Backlog](#ideas-backlog)
- [Prompt Library (Saved)](#prompt-library-saved)
- [Niche Research Log](#niche-research-log)
- [Sales Tracking](#sales-tracking)
- [Upload Schedule](#upload-schedule)
- [A/B Testing Log](#ab-testing-log)
- [Competitor Monitoring](#competitor-monitoring)
- [Weekly Review Template](#weekly-review-template)
- [Monthly Review Template](#monthly-review-template)
- [Quick Add Templates](#quick-add-templates)

---

## Dashboard

### Key Metrics

| Metric | Current | Target | Status |
|--------|---------|--------|--------|
| Live Designs | 0 | 50 | Ready for upload: 10 |
| Monthly Revenue | $0 | $500 | |
| Avg. Sale Value | - | $18 | - |
| Active Niches | 5 | 5 | On target |
| Top Seller Units | 0 | 20/mo | |

### Platform Distribution

| Platform | Designs | Revenue | % of Total |
|----------|---------|---------|------------|
| Redbubble | 0 (10 pending) | $0 | - |
| TeePublic | 0 | $0 | - |
| Printify/Etsy | 0 | $0 | - |

**Strategy:** Phase 1 Redbubble (discovery) → Phase 2 Printify + own store. See `references/platform-research.md`.

**Wave 1 (2026-08-04):** Dual-brand pack complete — 5 Brand A + 5 Brand B designs ready in `assets/wave-1/`. Not yet uploaded.

---

## Active Niches

> Taxonomy source: `references/category-taxonomy.md`. Wave 1 primaries below.

### Niche 1: Funny / Absurdist (`funny`)

| Field | Value |
|-------|-------|
| **Status** | Active |
| **Started** | 2026-08-04 |
| **Designs** | 2 ready (B-001, A-005) |
| **Revenue** | $0 |
| **Best Seller** | — |

**Audience:** Developers and tech workers who buy identity humor gifts.

**Ideas in Pipeline:**
- [x] C-001 tee — “Works on my machine” robot → **B-001**
- [x] C-002 mug — “Compiling… please wait” → **A-005**

---

### Niche 2: Techy / Pro (`techy`)

| Field | Value |
|-------|-------|
| **Status** | Active |
| **Started** | 2026-08-04 |
| **Designs** | 2 ready (B-003, A-004) |
| **Revenue** | $0 |
| **Best Seller** | — |

**Audience:** Engineers who signal stack competence and terminal culture.

**Ideas in Pipeline:**
- [x] C-003 tee — fake `git blame` one-liner → **B-003**
- [ ] C-004 sticker — “I self-host everything” (related: **A-004** self-host robot sticker ready)

---

### Niche 3: Nerdy / Academic (`nerdy`)

| Field | Value |
|-------|-------|
| **Status** | Active |
| **Started** | 2026-08-04 |
| **Designs** | 1 ready (B-002) |
| **Revenue** | $0 |
| **Best Seller** | — |

**Audience:** CS/math/science-leaning buyers; inside-joke density high.

**Ideas in Pipeline:**
- [x] C-005 tee — “No place like 127.0.0.1” → **B-002**
- [ ] C-006 mug — pure math pun (IP-safe)

---

### Niche 4: AI / Robot (`ai-robot`)

| Field | Value |
|-------|-------|
| **Status** | Active |
| **Started** | 2026-08-04 |
| **Designs** | 3 ready (A-001, A-002, A-003) |
| **Revenue** | $0 |
| **Best Seller** | — |

**Audience:** Prompt engineers, AI practitioners, robot-friendly culture (Noizu-aligned).

**Ideas in Pipeline:**
- [x] C-007 tee — “Prompt engineer (human optional)” → **A-003**
- [ ] C-008 sticker — friendly robot soft rights joke (related: **A-001** robot rights sticker ready)

---

### Niche 5: Profession pride (`profession`)

| Field | Value |
|-------|-------|
| **Status** | Active |
| **Started** | 2026-08-04 |
| **Designs** | 2 ready (B-004, B-005) |
| **Revenue** | $0 |
| **Best Seller** | — |

**Audience:** Role-specific (DevOps, data, security) identity buyers and gift givers.

**Ideas in Pipeline:**
- [x] C-009 tee — “On-call: emotionally unavailable” → **B-004**
- [x] C-010 mug — `SELECT * FROM coffee` → **B-005**

---

## Design Catalog

### All Designs

| ID | Name | Niche | Platform | Status | Revenue | Units |
|----|------|-------|----------|--------|---------|-------|
| A-001 | robot rights sticker | ai-robot | Redbubble (pending) | Ready | $0 | 0 |
| A-002 | geometric robot monogram | ai-robot | Redbubble (pending) | Ready | $0 | 0 |
| A-003 | prompt engineer tee | ai-robot | Redbubble (pending) | Ready | $0 | 0 |
| A-004 | self-host robot sticker | techy | Redbubble (pending) | Ready | $0 | 0 |
| A-005 | compiling coffee mug | funny | Redbubble (pending) | Ready | $0 | 0 |
| B-001 | works on my machine tee | funny | Redbubble (pending) | Ready | $0 | 0 |
| B-002 | localhost 127.0.0.1 tee | nerdy | Redbubble (pending) | Ready | $0 | 0 |
| B-003 | git blame tee | techy | Redbubble (pending) | Ready | $0 | 0 |
| B-004 | on-call emotionally unavailable tee | profession | Redbubble (pending) | Ready | $0 | 0 |
| B-005 | SELECT coffee mug | profession | Redbubble (pending) | Ready | $0 | 0 |

> Wave 1 dual-brand pack (2026-08-04): Brand A (A-001–A-005) + Brand B (B-001–B-005). Assets in `assets/wave-1/`.

### Design Details Template

```markdown
## Design: [NAME]

**ID:** D-XXX
**Niche:** [Niche]
**Created:** YYYY-MM-DD
**Status:** Draft / Live / Paused / Retired

### Concept
**The Joke/Message:**
[Explanation]

**Text (if any):**
[Exact text on design]

### AI Generation

**Winning Prompt:**
```
[The prompt that generated the final design]
```

**Prompt Variations Tried:**
1. [Summary of variation 1]
2. [Summary of variation 2]
3. [Summary of variation 3]
4. [Summary of variation 4]
5. [Summary of variation 5]

**Model Used:** [DALL-E 3 / Midjourney / Stable Diffusion / etc.]

### Products

| Product | Platform | Price | Margin | Sales |
|---------|----------|-------|--------|-------|
| T-shirt | Redbubble | $XX | $X | X |
| Sticker | Redbubble | $X | $X | X |
| Mug | Redbubble | $XX | $X | X |

### Performance

**Launch Date:** YYYY-MM-DD
**First Sale:** YYYY-MM-DD
**Total Revenue:** $XX
**Total Units:** X

**Traffic Sources:**
- [Source 1]
- [Source 2]

### Learnings
[What worked, what didn't]
```

---

## Ideas Backlog

### High Priority (Ready to Create)

| ID | Niche | Concept | Text | Urgency | Notes |
|----|-------|---------|------|---------|-------|
| — | — | — | — | — | Wave 1 concepts moved to Design Catalog (A/B) |

### Moved to Design Catalog (Wave 1 — 2026-08-04)

| Concept ID | Design ID | Niche | Concept | Notes |
|------------|-----------|-------|---------|-------|
| C-001 | B-001 | funny | Works on my machine robot | Ready — Redbubble pending |
| C-002 | A-005 | funny | Compiling progress mug | Ready — Redbubble pending |
| C-003 | B-003 | techy | git blame tee | Ready — Redbubble pending |
| C-005 | B-002 | nerdy | localhost home tee | Ready — Redbubble pending |
| C-007 | A-003 | ai-robot | prompt engineer tee | Ready — Redbubble pending |

### Medium Priority (Validated)

| ID | Niche | Concept | Text | Notes |
|----|-------|---------|------|-------|
| C-004 | techy | self-host sticker | I self-host everything | Partial: A-004 ready (robot variant) |
| C-006 | nerdy | pure math pun mug | (IP-safe) | Not yet designed |
| C-008 | ai-robot | robot soft rights sticker | (friendly rights joke) | Partial: A-001 ready (robot rights) |
| I-010 | | | | |
| I-011 | | | | |

### Low Priority (Raw Ideas)

- [ ] [Niche] - [Rough idea]
- [ ] [Niche] - [Rough idea]

### Seasonal/Event Ideas

| Event/Season | Concept | Window | Status |
|--------------|---------|--------|--------|
| Christmas | | Nov-Dec | |
| Back to School | | Jul-Aug | |
| [Holiday] | | | |

---

## Prompt Library (Saved)

### Saved Prompts by Style

**Kawaii/Cute:**
```
[Prompt template]
```

**Vintage/Retro:**
```
[Prompt template]
```

**Minimalist:**
```
[Prompt template]
```

**Meme-Style:**
```
[Prompt template]
```

**Fine Art Parody:**
```
[Prompt template]
```

### Negative Prompts

**Universal:**
```
watermark, signature, text artifacts, blurry, low quality, distorted, deformed
```

**For Flat Designs:**
```
realistic, photorealistic, 3D, complex shading, gradients, detailed textures
```

---

## Niche Research Log

### Explored Niches

| Niche | Date | Verdict | Reason | Revisit? |
|-------|------|---------|--------|----------|
| | | Pursue/Pass | | |

### Niches to Research

- [ ] [Niche 1]
- [ ] [Niche 2]
- [ ] [Niche 3]

### Niche Notes

**[Niche Name]:**
- Subreddits: [List]
- Competition level: [High/Med/Low]
- Inside jokes found: [List]
- Decision: [Pursue/Pass]

---

## Sales Tracking

### Monthly Revenue

| Month | Units | Revenue | Best Seller | Notes |
|-------|-------|---------|-------------|-------|
| Jan 2025 | | $ | | |
| Feb 2025 | | $ | | |

### By Product Type

| Product | Units | Revenue | Avg. Margin |
|---------|-------|---------|-------------|
| T-shirts | | $ | $ |
| Stickers | | $ | $ |
| Mugs | | $ | $ |
| Posters | | $ | $ |

### By Platform

| Platform | Units | Revenue | Fees | Net |
|----------|-------|---------|------|-----|
| Redbubble | | $ | $ | $ |
| TeePublic | | $ | $ | $ |
| Etsy | | $ | $ | $ |

### Top 10 Designs All-Time

| Rank | Design | Niche | Units | Revenue |
|------|--------|-------|-------|---------|
| 1 | | | | $ |
| 2 | | | | $ |
| 3 | | | | $ |
| 4 | | | | $ |
| 5 | | | | $ |
| 6 | | | | $ |
| 7 | | | | $ |
| 8 | | | | $ |
| 9 | | | | $ |
| 10 | | | | $ |

---

## Upload Schedule

### This Week

| Day | Platform | Designs | Niche |
|-----|----------|---------|-------|
| Mon | Redbubble | Wave 1 pack (A-001–A-005, B-001–B-005) | funny, techy, nerdy, ai-robot, profession |
| Wed | | | |
| Fri | | | |

**Wave 1 pack ready:** 10 designs in `assets/wave-1/` — dual brand (A + B). Status: Ready for upload; not live yet (2026-08-04).

### Upload Log

| Date | Design | Platform | Products Enabled |
|------|--------|----------|------------------|
| | | | |

---

## A/B Testing Log

### Active Tests

| Test | Design A | Design B | Start | Metric |
|------|----------|----------|-------|--------|
| | | | | |

### Completed Tests

| Test | Winner | Insight | Action |
|------|--------|---------|--------|
| | | | |

---

## Competitor Monitoring

### Similar Shops

| Shop | Niche Overlap | Strengths | Weaknesses |
|------|---------------|-----------|------------|
| | | | |

### Trending Designs (Observed)

| Date | Design Type | Platform | Notes |
|------|-------------|----------|-------|
| | | | |

---

## Weekly Review Template

```markdown
## Week of [DATE]

### Uploads
- [X] designs uploaded
- Platforms: [List]
- Niches: [List]

### Sales
- Units: X
- Revenue: $X
- Best seller: [Design]

### Learnings
- [What worked]
- [What didn't]

### Next Week Plan
- Designs to create: [X]
- Niches to explore: [List]
- Tests to run: [List]
```

---

## Monthly Review Template

```markdown
## [MONTH YEAR] Review

### Summary
- Designs uploaded: X
- Total live designs: X
- Revenue: $X
- Units sold: X
- New niches: X

### Top Performers
1. [Design] - [Units] - $[Revenue]
2. [Design] - [Units] - $[Revenue]
3. [Design] - [Units] - $[Revenue]

### Worst Performers (Learn From)
1. [Design] - Why: [Reason]

### Niche Performance
| Niche | Designs | Revenue | Verdict |
|-------|---------|---------|---------|
| | | $ | Continue/Pause/Stop |

### What Worked
1. [Style/niche/approach that worked]
2.

### What Didn't Work
1. [What flopped and why]
2.

### Next Month Plan
- Upload goal: X designs
- Niche focus: [Niches]
- New niches to test: [List]
- Experiments: [List]
```

---

## Quick Add Templates

### New Design

```markdown
**Design Name:**
**ID:** D-XXX
**Niche:**
**Date:** YYYY-MM-DD

**Concept:**
[Description]

**Text (if any):**
[Exact text]

**Prompt Used:**
```
[AI prompt]
```

**Products Enabled:**
- [ ] T-shirt
- [ ] Sticker
- [ ] Mug
- [ ] Poster
- [ ] Other:

**Platforms:**
- [ ] Redbubble
- [ ] TeePublic
- [ ] Etsy
```

### New Niche

```markdown
**Niche:**
**Date Researched:** YYYY-MM-DD

**Audience:**
- Who:
- Where they hang out:
- What they buy:

**Inside Jokes/Concepts:**
1.
2.
3.

**Competition Level:** Low / Medium / High

**Decision:** Pursue / Research More / Pass

**First 5 Design Ideas:**
1.
2.
3.
4.
5.
```

---

*Last updated: 2026-08-04*
