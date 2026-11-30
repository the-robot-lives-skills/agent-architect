---
name: marketing
description: >
  Plan and execute positioning, messaging, GTM launches, announcements, social campaigns,
  demo scripts, landing copy, and landing-page conversion experiments (A/B and
  multi-armed bandit). Copy is audience-tailored: target audience and voice (tone,
  register, colloquialisms) are profiled before any copy is drafted. Use for launch,
  publicity, press kits, Product Hunt, Hacker News, changelog marketing, ads/campaigns,
  or conversion testing of landing pages; excludes SEO, pricing strategy, and page design.
extended_description: >
  Product marketing and launch execution: positioning, messaging, go-to-market (GTM)
  planning, and announcement campaigns. Use this skill (or /marketing) to launch a
  product, position or message it, plan a Product Hunt or Hacker News launch, write
  announcements or a press release, run a social campaign, promote a release, write
  landing-page copy, or plan an A/B or multi-armed-bandit landing-page experiment —
  even if they don't say "marketing." Also trigger on: launch, GTM,
  press kit, publicity, demo script, changelog marketing, A/B test, split test,
  bandit, variant testing, conversion experiment, target audience, tone of voice,
  voice profile, ad copy. NOT for SEO (seo-guru),
  newsletters (content-publishing), niche validation (market-intelligence),
  page design (user-experience-engineer), or pricing strategy (monetization-strategy —
  but designing the *test* of proposed price schemes lives here).
ch-description: >
  規劃產品定位、訊息、上市策略、公告、公關、社群、示範腳本及登陸頁文案，並規劃登陸頁 A/B 與多臂老虎機轉換實驗。適用於發布、宣傳、媒體包、Product Hunt、Hacker News、更新日誌行銷；不含 SEO、定價策略、頁面設計。
---

# Marketing

Position, package, and launch products so the right people hear about them at the right moment — from messaging framework through launch week execution and retro.

## Overview

The Marketing skill turns a finished (or nearly finished) product into a launch: a positioning statement people repeat, announcements people share, and a launch sequence that compounds across channels instead of fizzling in one post. It is built for solo developers and small teams shipping portfolio products (codefre.sh, derobot.is, aifighter.com, gotta.cc, iotgo.io) and skills/tools-as-products. It provides:

- **Positioning & messaging frameworks** — jobs-to-be-done analysis, category point-of-view, message hierarchy from headline to feature bullet
- **Launch planning** — launch-type selection (soft launch, Product Hunt, Hacker News, community-first, staged rollout) with timeline-phased checklists
- **Announcement writing** — changelogs-as-marketing, release posts, demo scripts, and platform-native launch copy
- **Social campaign execution** — X/LinkedIn/Reddit/Discord/Bluesky content patterns, thread architecture, and cadence planning
- **Press & outreach** — press kits, embargo mechanics, and influencer/dev-advocate outreach sequences
- **Launch measurement** — activation funnels, UTM discipline, and structured launch retros that feed the next launch
- **Landing-page experimentation** — A/B and multi-armed-bandit experiment design (price schemes, copy, layout variants) with sticky consent-gated assignment, source-attributed funnels, and social-share-stable URLs
- **Audience & voice profiling** — every copy deliverable is tailored to its target audience: speech rules (register, tone, colloquialisms, jargon policy, proof style) are profiled before drafting and scored after
- **marketing-overview.yaml ownership** — the per-product source of truth (audiences, voice, demo, campaigns, ads, experiments) that marketing maintains and copy/UX/design/ads all read

## Core Philosophy

**Five Principles:**

1. **Positioning before promotion** — A launch amplifies your message; it cannot create one. If you can't state who it's for, what job it does, and why it beats the alternative in two sentences, fix that before scheduling anything.
2. **Launch is a sequence, not a day** — Momentum comes from staged beats: private beta → soft launch → community launch → main launch → follow-up wave. One-day launches waste the asset you built.
3. **Platform-native or invisible** — A press release pasted into Reddit dies. Each channel gets content shaped to its norms: show-don't-tell on HN, tagline-plus-GIF on Product Hunt, thread architecture on X.
4. **The changelog is a marketing channel** — Every release is an announcement opportunity. Small teams win by shipping visibly and narrating the work, not by big-bang campaigns.
5. **Measure the funnel, not the applause** — Upvotes and impressions are inputs. Signups, activation, and week-one retention are outputs. Every link gets a UTM; every launch gets a retro.

## When to Use This Skill

- **Positioning a new product** — You built something and need to articulate who it's for and why it matters
- **Planning a launch** — Choosing between soft launch, Product Hunt, HN Show HN, or community-first, and sequencing the beats
- **Writing announcements** — Release posts, changelog entries worth sharing, launch tweets, demo scripts
- **Running a social campaign** — Multi-day, multi-platform promotion around a launch or major release
- **Press and outreach** — Assembling a press kit, pitching newsletters/podcasts, recruiting dev advocates
- **Landing-page messaging** — Headline/subhead/CTA copy hierarchy (copy only — not page design)
- **Copy for a specific audience** — Landing pages, ads, social, emails, launch posts written in the audience's voice: profile tone/register/colloquialisms first (`references/audience-voice-profiling.md`)
- **Post-launch analysis** — Activation funnel review, UTM attribution, launch retro
- **Planning landing-page experiments** — A/B or multi-armed-bandit tests of price schemes, copy, or layout, with sticky cookie/IP assignment (consent-gated), per-source funnel tracking, and share-stable variant URLs
- **Running a name/domain focus group** — synthetic-persona gut-feel testing of domain/product names before committing branding, placeholder content, or registrations

> For search-engine and AI-answer-engine optimization of your launch content, see **seo-guru** (`SKILL.md`).
> For newsletters, tutorials, and long-term audience building, see **content-publishing** (`SKILL.md`).
> For validating that a niche or audience exists before you build and launch, see **market-intelligence** (`SKILL.md`).
> For landing-page visual design, wireframes, and component implementation, see **user-experience-engineer** (`references/outputs/landing-pages.md`).
> For pricing models and monetization stream selection, see **monetization-strategy** (`SKILL.md`). It proposes the price schemes; designing the experiment that tests them is in scope here (`references/landing-experimentation.md`).
> For rigorous fixed-sample experiment methodology beyond landing-page conversion, see **research-and-development** (`SKILL.md`).
> **skill-evaluator** tests *skills* against evals; focus-group simulation (`references/focus-group-simulation.md`) tests *names/brands* against synthetic personas.

## Launch-Type Selection

Pick the launch type before writing a word of copy — it determines timeline, assets, and tone.

| Launch Type | Best For | Timeline | Key Asset | Risk |
|-------------|----------|----------|-----------|------|
| **Soft launch** | Unproven product, need real-usage feedback | 1-2 weeks | Working onboarding + feedback channel | Low — quiet by design |
| **Show HN** | Dev tools, technical products, open source | 1 day + 1 week prep | Honest technical post + live demo | Comment scrutiny; no do-overs for 6-12 months |
| **Product Hunt** | Consumer/prosumer SaaS, visual products | 1 day + 3 weeks prep | Tagline, gallery, first-comment story | Algorithm/timing variance; needs upvote network |
| **Community-first** | Products serving an existing community (Reddit/Discord) | 2-4 weeks | Genuine participation history + value post | Ban risk if you skip the participation |
| **Staged rollout** | Products with capacity limits or activation risk | 4-8 weeks | Waitlist + invite-wave comms | Momentum loss between waves |
| **Changelog cadence** | Existing product, continuous releases | Ongoing | Release posts worth sharing | Requires shipping rhythm |

Most portfolio products should run **soft launch → community launch → Show HN or PH main launch**, in that order. Details, decision tree, and per-type playbooks: `references/launch-playbook.md`.

## Channel Selection

| Channel | Audience | Format That Works | Cadence | Kill Signal |
|---------|----------|-------------------|---------|-------------|
| **X (Twitter)** | Dev/indie-hacker, fast-moving | Build-in-public threads, demo GIFs, launch thread | 3-5x/week during launch window | <1% engagement after 10 posts |
| **LinkedIn** | B2B, hiring managers, enterprise | Narrative posts (lesson + product), native video | 2-3x/week | No comments from target buyers |
| **Reddit** | Niche communities, skeptics | Value-first posts, honest "I built X" with lessons | Per-subreddit rules; sparse | Downvotes / mod removal |
| **Hacker News** | Technical early adopters | Show HN, substantive technical writeups | Rare — save for launches | Front-page miss is fine; flagged is not |
| **Discord/Slack communities** | Engaged niche users | Show-and-tell channels, genuine help + soft mention | Continuous participation | Called out for drive-by promo |
| **Bluesky/Threads/Mastodon** | Early-adopter tech, X-diaspora | Same as X, less thread-centric | Cross-post from X, adapt | Negligible traffic after 4 weeks |
| **Newsletters/podcasts (earned)** | Whoever the operator reaches | Pitch + press kit + exclusive angle | Per-launch outreach | <10% pitch response after 20 sends |

Pick 2 primary + 1 experimental channel per launch. Platform-native copy patterns: `references/social-campaign-patterns.md`.

## Message-Market Fit Matrix

Match message emphasis to how aware the audience is of the problem and of you:

| Audience State | Lead With | Headline Pattern | Example (fictional CLI `shipctl`) |
|----------------|-----------|------------------|-----------------------------------|
| **Unaware of problem** | The pain, dramatized | "You're doing X wrong" / cost framing | "Your deploy scripts are 40 lines of duct tape" |
| **Problem-aware** | The job to be done | "Finally, [outcome] without [pain]" | "One-command deploys without writing CI YAML" |
| **Solution-aware** | Differentiation vs. category | "[Category], but [key difference]" | "Like a deploy pipeline, but it lives in your terminal" |
| **Product-aware** | Proof + urgency | Numbers, testimonials, what's new | "shipctl 2.0: deploys 3x faster, now with rollbacks" |
| **Existing users** | Momentum + insider status | Changelog narrative, roadmap | "What we shipped this month (and what's next)" |

Full framework with jobs-to-be-done intake and message hierarchy: `references/positioning-and-messaging.md`.

## Audience & Voice Profile (mandatory, before any copy)

**No copy is drafted until the target audience is identified and a Voice Profile card exists for it.** Method, heuristics table, and pitfalls: `references/audience-voice-profiling.md`; card template: `assets/voice-profile-template.md`.

1. **Read `marketing-overview.yaml`** at the product repo root (schema: `references/marketing-overview-schema.md`). Missing → create it from the brief/README/site/personas, flagging assumptions. **Every marketing activity — ads, campaigns, social, email, launches, PR, A/B tests, landing pages — reads the overview first and writes outcomes/learnings back after.**
2. **Identify the audience** — segment(s), role/JTBD, awareness stage (matrix above), sophistication, pains/desires/objections, where they gather. Thin evidence ⇒ state assumptions explicitly and flag them; never invent.
3. **Derive speech rules** — register/formality, tone (+ per-section shifts), reading level, POV, jargon policy, colloquialisms/slang use-and-avoid lists (with examples), locale, humor level, emoji/punctuation norms, taboo phrases, proof style the audience trusts, CTA verb style.
4. **Write the Voice Profile card** — do/don't word lists, 3-5 in-voice sample lines, one wrong-voice counter-example. One card per segment; mixed-audience landing pages pick a primary and note per-section shifts. Store it in `marketing-overview.yaml` (`audiences[].voice`) so copy, UX, and design reuse one source.
5. **Apply and self-check** — every deliverable (landing hero/subhead/sections/CTA, ads, social, emails, launch posts, PH/HN — dev audiences reject hype by policy) cites `Voice profile: {audience_id}`; the finished draft is scored pass/fail against the card's rules, failures rewritten. Voice/tone can be an experiment dimension (`references/landing-experimentation.md`); winners update the card, not just the page.

## Launch Workflow

```
Phase 0: Position     Phase 1: Prepare      Phase 2: Soft       Phase 3: Main         Phase 4: Sustain
(1 week)              (T-30 → T-7)          (T-7 → T-0)         (T-0 → T+3)           (T+7 →)
─────────────         ─────────────         ─────────────       ─────────────         ─────────────
JTBD interviews/      Launch type chosen    Private/beta users  Announcement live     Retro (T+7)
 self-audit           Assets drafted        Feedback loop       Founder present in    Changelog cadence
Positioning stmt      Press kit built       Fix onboarding       comments all day     Follow-up content
Message hierarchy     Outreach list warm    Seed testimonials   Cross-post wave       Next-beat planning
Voice profiles        UTMs assigned         Dry-run demo        Metrics live
Landing copy
```

## Visual Direction Mockups

Before committing to a visual style for campaign or launch creative, run the shared
mockup-direction workflow ([references/shared/mockup-direction-workflow.md](references/shared/mockup-direction-workflow.md)):
plan 3–5 style directions → prepare `.media.prompt` prompts (nano banana /
`gemini-2.5-flash-image` preferred) → **hard gate: user approves plan + prompts** →
generate → agent critique + user feedback loop → proceed only with the
user-selected direction. Tool detection: `generate-media-prompt` CLI first,
npl-mcp media tool when live, inline SVG/HTML fallback with disclosed downgrade.

This skill's mockups: campaign key visuals plus OG/social variants.
Gate trigger: any campaign or launch that needs key-visual / campaign art direction.
Lock-in: campaign key-visual spec, reused as `role: reference` for all downstream campaign assets.
Bypass: only on explicit "skip mockups" — note it in the project tracker.

## Quick Start Guides

### Path 1: "I built something, help me launch it" (full launch, ~4 weeks)
1. Read/create `marketing-overview.yaml` at the product repo root (`references/marketing-overview-schema.md`)
2. Fill out `assets/messaging-worksheet.md` — product, audience, job-to-be-done, alternatives
3. Draft positioning statement and message hierarchy (`references/positioning-and-messaging.md`)
4. Build Voice Profile card(s) per audience segment (`references/audience-voice-profiling.md`); store in `marketing-overview.yaml` (`audiences[].voice`)
5. Select launch type from the Launch-Type Selection table; copy `assets/launch-checklist.md` and set dates
6. Write the announcement set — release post, launch thread, platform posts (`references/announcement-writing.md`), each citing its `Voice profile: {audience_id}`
7. Execute launch week per the checklist; run the retro at T+7 (`references/launch-metrics.md`) and write outcomes back to `marketing-overview.yaml`

### Path 2: "Announce this release" (single announcement, ~1 day)
1. Read `marketing-overview.yaml`; identify the audience state (Message-Market Fit Matrix) — usually product-aware or existing users — and pull the segment's Voice Profile card
2. Write changelog-as-marketing entry + one platform-native post per active channel (`references/announcement-writing.md`) in that voice
3. Add UTM tags, post, engage with replies for 24 hours, log metrics in `assets/project-tracker.md`; write results back to `marketing-overview.yaml`

### Path 3: "Write my landing-page copy" (~half day)
1. Read/create `marketing-overview.yaml`; complete the positioning sections of `assets/messaging-worksheet.md`
2. Build the Voice Profile card for the page's primary audience (`references/audience-voice-profiling.md`) — before drafting, including per-section shifts for mixed audiences
3. Build the copy hierarchy — headline, subhead, CTA, three benefit blocks, objection row (`references/positioning-and-messaging.md`, "Landing-Page Copy Hierarchy"); self-check against the card before delivery
4. Hand copy to **user-experience-engineer** for page design and implementation

### Path 4: "Set up a landing-page experiment" (~half day plan, 2+ weeks run)
1. Pick the dimension family and bandit-vs-A/B type; fill `assets/experiment-worksheet.md` (`references/landing-experimentation.md`) — voice/tone (register, jargon density, CTA verb style) is a valid dimension family; read the baseline card from `marketing-overview.yaml`
2. Have **monetization-strategy** propose price schemes (if testing price) and draft copy variants from `positioning.md`
3. Hand the spec to **user-experience-engineer**: variant URLs, consent-gated sticky assignment, event schema
4. Wire campaign/social links to variant URLs with source UTMs; run per the stopping rule; close out into the retro, `positioning.md`, and `marketing-overview.yaml` (`experiments[]`) — winning voice variants update the card

### Path 5: "Run a name/domain focus group" (~1 session)
1. Build the persona roster (8–12, one axis per perception driver) and the stimulus list from `references/focus-group-simulation.md`; copy the templates in `assets/focus-group-form.md`
2. Spawn one persona agent per persona, each with its bio and its own shuffled stimulus order
3. Run randomized batches of ~5 stimuli per sitting until every stimulus has a form from every persona (track coverage)
4. Have a separate aggregator agent convert the forms into per-name means, metaphor profiles, polarization flags, and branding notes
5. Feed the winning names' branding notes into `assets/messaging-worksheet.md` positioning

## Reference Guide

### When to Read Each Reference

| Task | Read These |
|------|-----------|
| **Create/read the product's marketing-overview.yaml** | `marketing-overview-schema.md` |
| **Profile the target audience's voice before any copy** | `audience-voice-profiling.md` |
| **Position or message a product; landing copy** | `positioning-and-messaging.md` |
| **Choose launch type; plan the sequence** | `launch-playbook.md` |
| **Write release posts, changelogs, demo scripts** | `announcement-writing.md` |
| **Plan platform posts, threads, cadence** | `social-campaign-patterns.md` |
| **Build press kit; pitch newsletters/advocates** | `press-and-outreach.md` |
| **Set up funnels, UTMs; run the retro** | `launch-metrics.md` |
| **Plan A/B or bandit landing-page experiments** | `landing-experimentation.md` |
| **Test domain/name gut-feel with synthetic personas** | `focus-group-simulation.md` |
| **See it all end-to-end** | `worked-example-devtool-launch.md` |
| **Run a workflow as an agent** | `agent-playbook.claude-code.md` |
| **Plan campaign/key-visual art direction** | `references/shared/mockup-direction-workflow.md` (shared doc, outside `references/`) |

All reference paths are relative to `references/`.

## Related Skills

- **seo-guru** — Optimizes launch content and landing pages for search and AI answer engines; hand off announcement URLs post-launch
- **content-publishing** — Long-term audience building via newsletters and articles; the launch audience becomes its subscriber base
- **market-intelligence** — Validates the niche and audience *before* you position; feeds the messaging worksheet
- **user-experience-engineer** — Designs and implements the landing page this skill writes copy for
- **monetization-strategy** — Chooses pricing and revenue streams; pricing appears in messaging but is decided there. Proposes the price schemes this skill experiments on
- **research-and-development** — Rigorous experiment design and analysis for hypotheses beyond landing-page conversion
- **conversion-engineer** — Sequences marketing efforts across multiple products/streams
- **media-generator** — Author `.media.prompt` files + run `generate-media-prompt` to render direction mockups

Consumer skills — **user-experience-engineer**, **graphic-designer**, **content-generator**, **conversion-engineer**, **media-generator**, **seo-guru** — read `marketing-overview.yaml` at the product repo root for audiences, voice, demo, and campaign/ads rules before their own work; they propose changes to marketing-owned fields rather than overwriting them (`references/marketing-overview-schema.md`, "Consumer Rules").

## Bundled Resources

### References
- [marketing-overview-schema.md](references/marketing-overview-schema.md) — `marketing-overview.yaml` schema: the per-product source of truth (audiences, voice, demo, campaigns, ads, experiments) all go-to-market work reads and writes back
- [audience-voice-profiling.md](references/audience-voice-profiling.md) — Mandatory pre-copy step: audience identification, speech-rule derivation, voice heuristics per audience type, colloquialism sourcing, self-check
- [agent-playbook.claude-code.md](references/agent-playbook.claude-code.md) — Agent role + executable workflows (position, plan launch, write announcements, run campaign)
- [positioning-and-messaging.md](references/positioning-and-messaging.md) — JTBD intake, positioning statements, category POV, landing-page copy hierarchy
- [launch-playbook.md](references/launch-playbook.md) — Per-launch-type playbooks, timelines, decision tree
- [announcement-writing.md](references/announcement-writing.md) — Release posts, changelog-as-marketing, demo scripts, launch copy
- [social-campaign-patterns.md](references/social-campaign-patterns.md) — Platform-native patterns for X, LinkedIn, Reddit, Discord, HN, Bluesky/Threads
- [press-and-outreach.md](references/press-and-outreach.md) — Press kits, embargoes, influencer/dev-advocate outreach
- [launch-metrics.md](references/launch-metrics.md) — Activation funnels, UTM discipline, launch retro template
- [landing-experimentation.md](references/landing-experimentation.md) — A/B and multi-armed-bandit landing-page experiment design: variants, consent-gated sticky assignment, per-source funnels, share-stable URLs
- [focus-group-simulation.md](references/focus-group-simulation.md) — Synthetic-persona focus groups for domain/product names: persona construction, standardized impression forms, randomized batching, aggregation, limitations
- [worked-example-devtool-launch.md](references/worked-example-devtool-launch.md) — End-to-end launch of a fictional CLI product
- [references/shared/mockup-direction-workflow.md](references/shared/mockup-direction-workflow.md) — Shared mockup-direction loop: explore visual style directions with generated mockups before committing campaign creative (see Visual Direction Mockups)

### Assets
- [marketing-overview.template.yaml](assets/marketing-overview.template.yaml) — Fillable `marketing-overview.yaml` form (product, positioning, audiences + voice, demo, campaigns, ads, experiments)
- [voice-profile-template.md](assets/voice-profile-template.md) — Per-segment Voice Profile card (speech rules, do/don't lists, sample lines, wrong-voice example)
- [project-tracker.md](assets/project-tracker.md) — Launch pipeline and metrics tracking template
- [launch-checklist.md](assets/launch-checklist.md) — Fillable T-30/T-7/T-0/T+7 launch checklist
- [messaging-worksheet.md](assets/messaging-worksheet.md) — Positioning intake form (product, audience, JTBD, alternatives, proof)
- [experiment-worksheet.md](assets/experiment-worksheet.md) — Fillable landing-page experiment plan (variants, assignment, URLs, sources, close-out)
- [focus-group-form.md](assets/focus-group-form.md) — Persona bio template + per-stimulus impression form for name/domain focus groups
