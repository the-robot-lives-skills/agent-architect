# Audience & Voice Profiling

The mandatory step before any copy is drafted. Output of this file: one or more **Voice Profile cards** that every downstream deliverable (landing hero/subhead/sections/CTA, ads, social, emails, launch posts, Product Hunt, Hacker News, demo scripts) must cite, plus a self-check that scores the finished draft against the card. Store the derived profile in the product's `marketing-overview.yaml` (`audiences[].voice`) so copy, UX, and design reuse one source (schema: `marketing-overview-schema.md`).

Positioning decides *what* you say; the voice profile decides *how the audience hears it*. The same product, correctly positioned, still fails if it addresses a skeptical HN crowd in ad-copy register or pitches an enterprise buyer in Discord slang.

## The Method

Run all five steps in order. Steps 1–3 happen **before** any copy is drafted — no exceptions, including "just a quick tweet."

### 1. Identify the Target Audience

Derive from the brief, the product README/site, `marketing-overview.yaml`, and existing personas (user-experience-engineer owns persona artifacts; this step consumes them). For each segment capture:

| Dimension | What to Record | Example (fictional CLI `shipctl`) |
|-----------|----------------|-----------------------------------|
| Segment + role/JTBD | Who they are and the job they hire the product for | Solo devs shipping side projects; "get code live tonight" |
| Awareness stage | unaware → problem-aware → solution-aware → product-aware (Message-Market Fit Matrix in `SKILL.md`) | Problem-aware — they feel deploy pain, haven't found a fix |
| Sophistication | How fluent they are in the category's language and alternatives | Knows CI YAML exists, resents it, doesn't know the alternatives |
| Pains / desires / objections | Top 2-3 each, in their words where possible | Pains: fragile scripts, 11pm breakage. Objections: "another tool to learn?" |
| Where they hang out | Subreddits, Discords, HN, newsletters, X lists | r/sideproject, HN, build-in-public X |
| Demographics / region / language | **Only when relevant** — locale drives spelling, idiom, examples | Global EN; US spelling default |

**Evidence discipline:** when evidence is thin, state assumptions explicitly in the profile (`evidence: ASSUMED`) and flag them to the operator — never present an invented audience as researched. Two hours of complaint-mining (reviews, Reddit, GitHub issues on alternatives) upgrades most assumptions; the JTBD intake in `positioning-and-messaging.md` is the intake form.

### 2. Derive Speech Rules

For each segment, fix every dimension below. These are the profile's rules — the self-check scores against them verbatim.

| Rule | Decide | Notes |
|------|--------|-------|
| Register / formality | casual ↔ professional ↔ formal | Enterprise buyers tolerate warm-formal; HN punishes polished-marketing voice |
| Tone (+ per-section shifts) | Base tone + allowed shifts | e.g. plain and confident overall; objection row may get dry humor; pricing section strictly matter-of-fact |
| Reading level | Grade band or plain-language rule | Dev tools: fluent-technical, short. Consumer: ~8th grade, no unexplained terms |
| Sentence length / rhythm | Typical range + variation rule | Landing headlines ≤8 words; body 8-20 words, vary rhythm; demo scripts: spoken cadence |
| Person / POV | you/we; first vs third | "you/your" for outcomes; "we" only for founder voice; never "users" in user-facing copy |
| Jargon policy | Which in-group terms build credibility vs exclude | "zero YAML" = credibility for devs; "synergistic workflow orchestration" = exclusion |
| Colloquialisms / idioms / slang | Use-list and avoid-list, **with examples** | Use: "duct tape," "ship it." Avoid: dated slang you don't own ("yeet"), in-group memes you can't execute |
| Regional spelling / locale | US/UK/other; date and number format | One locale per profile; mixed spelling reads as machine-generated |
| Humor level | none / dry / playful, and where | HN Show HN: dry at most; PH tagline: playful OK; enterprise landing: none above the fold |
| Emoji / punctuation norms | Frequency, placement, exclamation policy | X/PH: some emoji fine; HN: zero; never more than one `!` per document |
| Taboo / cringe phrases | Words that kill trust with this audience | Devs: "game-changer," "revolutionize," "10x your productivity," "we're excited to announce" |
| Trusted proof style | data / peer stories / authority / demo | Devs: live demo + public numbers. Enterprise: logos + compliance. Consumers: reviews + before/after |
| CTA verb style | Concrete-verb pattern the audience acts on | Devs: "Install in 30 seconds." Enterprise: "Book a 15-min walkthrough." Consumers: "Try it free" |

### 3. Write the Voice Profile Card

One compact card per segment (template: [`../assets/voice-profile-template.md`](../assets/voice-profile-template.md)):

- **Do / don't word lists** — the colloquialism and jargon verdicts as scannable lists
- **3-5 sample lines in voice** — headline, subhead, CTA, social opener, changelog line
- **One "wrong voice" counter-example** — real copy of the failure mode, so the self-check has a target
- Evidence flags — which rules are researched vs `ASSUMED`

**Multiple segments ⇒ one card each.** A landing page serving mixed audiences picks a **primary** card and notes per-section shifts (e.g. enterprise buyer primary; developer evaluator voice for the "How it works" section; existing users only in the changelog).

### 4. Apply and Cite

Every copy deliverable states which profile it uses — a `Voice profile: {audience_id}` line in the deliverable header or worksheet. Platform notes:

- **Landing pages** — primary card governs; per-section shifts annotated in the copy block
- **Ads** — each platform/ad-group names its audience_id; ad copy follows the platform's char and norm constraints *plus* the card
- **Social** — per-channel posts may shift tone within the card's allowed shifts, never to another card's register
- **Emails** — match the awareness stage of the list segment as well as the voice
- **Launch posts / Product Hunt** — card governs within PH's tagline-plus-gallery norms
- **Hacker News / dev-community posts** — expect the audience to reject hype by policy, not preference: strip marketing register to plain factual voice, lead with the technical story; the card's taboo list is usually *longest* here

### 5. Self-Check Before Delivery

Score the finished draft against every card rule — pass/fail per rule, rewrite on fail. Minimum bar: zero fails on taboo phrases, register, and CTA style; tonal softness elsewhere is judgment. Log persistent disagreements (the audience data may be stale) as `open_questions` in `marketing-overview.yaml` rather than silently bending the profile.

## Audience-Type → Voice Heuristics

Starting points, not verdicts — calibrate against the actual segment and override with evidence.

| Audience | Register | Tone / Humor | Jargon & Colloquialisms | Proof That Lands | Traps |
|----------|----------|--------------|--------------------------|------------------|-------|
| **Developers / dev-tool buyers** | Casual-technical, plain | Dry, understated; irony OK, hype fatal | In-group terms build trust (`CLI`, `YAML`, `rollback`); avoid marketing adjectives; idioms like "duct tape," "batteries not included" land; dated slang doesn't | Live demo, real numbers, source/docs links, honest limitations | Marketing voice on HN; fake metrics; "we're excited to announce" |
| **Enterprise buyers** | Professional-formal | Measured, confident, zero slang | Role vocabulary (their KPIs, their compliance terms); no memes | Logos, case studies, security/compliance posture, ROI framing, named humans | Over-casual CTAs, unexplained acronyms from *your* product's world, emoji anywhere |
| **SMB owners** | Warm-professional, plain | Encouraging, practical; light humor fine | Business-outcome words, not category words ("get paid faster," not "AR automation"); avoid tech-stack talk | Peer stories of similar-sized businesses, concrete time/money saved, free-trial ease | Jargon imported from enterprise vendors; features-over-outcomes copy |
| **Consumers — Gen Z** | Very casual | Playful, fast; self-aware humor | Platform-native slang **only if current** — slang ages in months; meme literacy assumed | Creator/influencer voices, real usage footage, peer counts | Corporate slang cosplay (instant cringe), force-fitted memes, over-emoji |
| **Consumers — millennial / Gen X** | Conversational | Friendly, practical; irony acceptable, sincerity works | Everyday idiom; light nostalgia OK; avoid both corporate-speak and youth-slam | Reviews, before/after, price transparency, "why people trust us" | Trying too hard to be young; stock-photo voice |
| **Consumers — boomers+** | Clear, respectful, unhurried | Straightforward, reassuring; gentle warmth | No slang; no unexplained tech terms; short common words | Authority (press, credentials), guarantees, phone/human contact, large-type trust signals | Trendy phrasing, tiny-print urgency, irony (reads as confusion) |
| **Creators / gamers** | Casual, high-energy | Enthusiastic, in-the-know; banter welcome | Platform vernacular (clip, meta, grind) used *natively*; over-explaining a term kills credibility | Creator testimonials, watch-time/usage proof, community size | Tourist slang; explaining the meme; sponsoring-tone disclosures ignored |
| **Regulated industries (health, finance, legal)** | Formal-precise | Calm, expert, zero humor in claims | Precise terminology mandatory; disclaimers exact; no invented shorthand | Certifications, citations, named experts, methodology transparency | Casual claims near regulated statements, unverifiable superlatives, colloquial risk language |

## Colloquialism Sourcing

Do/don't word lists must come from the audience's own words, not the writer's imagination:

- **Reviews** — G2/Capterra/app-store reviews for the category: the exact phrases buyers use for pains and outcomes
- **Forums & Reddit** — the subs and Discords where the segment gathers; sort by top posts, harvest recurring phrasings
- **HN threads** — for dev audiences: how practitioners describe the problem *before* a solution appears
- **Support tickets / sales calls** — your own highest-signal source; customers pre-write your copy
- **Competitor copy** — what register they use (differentiate or match deliberately) and what their reviews mock as phony

Date-check every slang candidate: if you can't find organic use in the last 6-12 months in that community, it goes on the avoid-list.

## Pitfalls

- **Fake slang** — a brand account using slang it doesn't organically own is the fastest trust kill; when in doubt, plain beats performative
- **Stereotype** — heuristics are entry points; a 60-year-old developer and a 22-year-old CFO both exist; the segment's *behavior*, not birth year, is the target
- **Over-casual in trust-heavy markets** — finance, health, security, enterprise: casual register in a claims-adjacent sentence costs more than it earns
- **One voice for all segments** — mixed-audience pages with a single blended voice read wrong to everyone; pick primary + shifts
- **Voice drift mid-campaign** — the profile is written once per campaign and cited thereafter; re-deriving voice per asset is how "zero YAML" becomes "no configuration files"
- **Uncited assumptions** — an `ASSUMED` flag left off turns a guess into policy; leave it on until evidence lands

## Voice as an Experiment Variable

Voice/tone can be a dimension family in a landing-page experiment (`landing-experimentation.md`): register shift (casual vs professional), jargon density, or CTA verb style — one family per experiment, arms differing only in voice. Keep the profile card as control; a winning variant is promoted *by updating the card*, so the profile never silently diverges from the live page. Log the result in `marketing-overview.yaml` (`experiments[]`).

## Deliverables

- Voice Profile card(s) — from [`../assets/voice-profile-template.md`](../assets/voice-profile-template.md), stored per segment in `marketing/{product}/` and mirrored into `marketing-overview.yaml` (`audiences[].voice`)
- `Voice profile: {audience_id}` citation on every copy deliverable
- Self-check scorecard appended to the deliverable (pass/fail per rule; rewrites on fail)
- Colloquialism sourcing notes (where the do/don't lists came from) kept with the card
