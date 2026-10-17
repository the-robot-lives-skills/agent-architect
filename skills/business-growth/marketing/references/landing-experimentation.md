# Landing-Page Experimentation (A/B and Multi-Armed Bandit)

Plan conversion experiments on landing pages: variant design (price scheme, copy,
layout), sticky visitor assignment, source-attributed funnel tracking, and
social-share-stable URLs. This skill **plans and specs** the experiment; it does not
implement pages or tracking code.

## Scope and Handoffs

| Concern | Owner |
|---------|-------|
| Experiment design: hypothesis, variant matrix, metrics, stopping rule | **This skill** (`experiment-plan.md`) |
| Copy variants (headline/CTA/benefit hierarchy) | This skill — `positioning-and-messaging.md` |
| Price schemes to test | **monetization-strategy** proposes the schemes; this skill designs how they are *tested* |
| Page implementation of variants, assignment logic, event tracking | **user-experience-engineer** (builds from the spec below) |
| Canonicalization/SEO impact of variant URLs | **seo-guru** |
| Whether the niche is worth optimizing at all | **market-intelligence** (upstream) |

Anti-scope clarification: "excludes pricing" means pricing *strategy* is decided in
monetization-strategy. Testing which of several proposed price schemes converts best
is an experiment design task and lives here.

## Bandit vs Fixed A/B

| | Fixed A/B | Multi-armed bandit |
|---|---|---|
| Traffic | High enough for min sample per arm | Scarce; every visitor matters |
| Goal | Clean causal answer (pricing/legal decisions, case studies) | Maximize conversions *while* learning |
| Arms churn | Fixed upfront | Can add/drop arms mid-flight |
| Stop rule | Precomputed sample size | Convergence (credible-interval dominance) |
| Use when | Two clear contenders, launch-linked deadline | 3+ variants (price × copy × layout), ongoing campaign |

Default for portfolio products with modest traffic: **bandit (Thompson sampling)**.
Use fixed A/B when a decision needs statistical defensibility, not just a winner.

Bandit algorithm spec (hand to implementer): Thompson sampling with Beta posteriors
on per-arm conversion rate, one arm per (variant × source) cell when traffic allows,
otherwise per variant with source as a covariate in analysis. Never peek-adjust a
fixed A/B; bandits are designed to be read continuously.

## Variant Design

One **dimension family per experiment**. Price, copy, and layout interact; testing
all three simultaneously with a small portfolio-product audience produces
underpowered cells. Sequence:

1. Copy experiment (cheapest to produce, usually largest effect)
2. Layout/style experiment (build cost — route variants to UXE)
3. Price-scheme experiment last (affects existing-user perception; run as fixed A/B if results will justify a pricing change)

**Voice/tone is a valid copy dimension family**: register shift (casual vs
professional), jargon density, or CTA verb style — arms differ only in voice and
each names the voice profile it derives from (`audience-voice-profiling.md`).
The baseline arm is the card in `marketing-overview.yaml`; a winning voice variant
is promoted by *updating that card*, so the profile never diverges from the live page.

Variant matrix rules:
- 2–4 arms per experiment. More arms = slower convergence than the traffic supports.
- One control = current default page. Every arm differs from control in exactly the
  dimension family under test.
- Each arm gets: id (`lp-2026-09-copy-b`), the dimension value, hypothesis
  ("anchored pricing copy lifts CTA click-through ≥15%"), and the metric it moves.

## Assignment and Stickiness

**Consent first. No tracking cookie is set, and no cross-visit identity is formed,
before the visitor approves cookie/tracking consent.** The consent banner is a
prerequisite of the experiment, not an afterthought.

Assignment precedence (first match wins, spec for implementer):

| Priority | Mechanism | Consent | Notes |
|----------|-----------|---------|-------|
| 1 | URL param (shared/inbound link carries variant) | none | Social-share stickiness; see below |
| 2 | First-party cookie (e.g. `lpvariant=lp-2026-09-copy-b; SameSite=Lax; Max-Age=2592000`) | **required** | Sticky across visits; set only after approval |
| 3 | Salted IP hash → variant | declined/no banner answer | Hash with daily-rotating salt, store only the arm id, never the hash; NAT/shared-IP users get consistent-but-not-personal assignment. Privacy review before shipping — treat IP as personal data (GDPR) |
| 4 | Per-request random (untracked) | none | Baseline assignment when nothing may be persisted |

Sticky means: the same visitor sees the same variant on every visit for the
experiment's lifetime, including return visits from social shares.

## Differentiation Strategies (URL Architecture)

Pick per subject — the strategy is chosen by what's being tested and where traffic
comes from, not by preference:

| Strategy | Shape | Best for | Costs |
|----------|-------|----------|-------|
| **Subdomain** | `price.aifighter.com`, `copy.derobot.is` | Large layout deltas, isolated caches, per-experiment analytics scopes | DNS + cert per arm; canonical tags mandatory or SEO splits |
| **Path** | `aifighter.com/landing-pages/anchor-pricing/` | Default. Copy/price variants, single-domain authority | Routing per arm; still needs canonical tags |
| **Query param** | `gotta.cc/?lp=copy-b&src=x` | Zero-infra quick tests, social-share carry | Cache-key pollution, param leakage into internal links — strip before internal nav |

Rules regardless of strategy:
- Every variant URL carries a canonical tag pointing at the base page, so bandit
  arms never compete in search. Confirm with seo-guru for indexed pages.
- Keep a stable base URL (the canonical) that always serves the current winner.

## Source Attribution and Funnels

Every experiment tracks the funnel **per marketing source**, not in aggregate: a
variant that wins with X traffic can lose with Reddit traffic (different audience
awareness — see the Message-Market Fit Matrix in `SKILL.md`).

- Inbound links carry `utm_source` (+ campaign `lp-{yyyy-mm}-{dimension}`); the
  landing page passes source into the assignment key.
- Event schema (implementer spec): `view → variant_assigned → cta_click → signup → activation`,
  each event tagged `{variant_id, utm_source, consent_state}`.
- Report the funnel per (source × variant) cell; declare winners per source or
  globally only when the direction agrees across primary sources.

## Social-Share Stickiness

Shares must reproduce the variant for clickers and previews:

- The **shared URL itself encodes the variant** — path (`/landing-pages/copy-b/`) or
  param (`?lp=copy-b`) — chosen per the differentiation strategy above.
- OG/meta tags on that URL describe the **variant's** headline and creative, so the
  preview card matches the page a clicker lands on (mixed previews kill trust and
  corrupt attribution).
- Assignment precedence honors the URL param over cookie, so a friend's click lands
  in the sharer's variant and their later consent-cookie keeps them there.
- Campaign posts (announcement set, social campaign) link to variant URLs per the
  experiment plan — the copy variants being tested usually *are* the campaign copy.

## Running and Closing an Experiment

1. Ship the spec (`experiment-plan.md`) → UXE implements → verify events fire
   correctly for one test visit per arm before announcing traffic to it.
2. Minimum per-arm sample before reading anything: ~100 conversions or 2 weeks,
   whichever is later. Below that, bandit output is noise.
3. Guardrails: sample-ratio mismatch (>±5% off expected assignment split = tracking
   bug, stop and fix); CTA click rate collapsing on any arm = bad copy, kill the arm.
4. Winner declared: credible interval for an arm's conversion clears all others.
   Promote winner to the base page, retire arm URLs with redirects, log the decision
   in `retro-{date}.md` and fold winning copy into `positioning.md`.
5. One experiment family at a time per page; queue the next dimension.

## Compliance Notes

- Cookie consent gate precedes any persistent assignment; log `consent_state` with
  every event so unconsented traffic is separable.
- No PII in variant ids or events. IP-derived assignment stores arm id only.
- Variant pages must not misrepresent price or terms — a price-scheme arm shows a
  real purchasable scheme, not a bait number. All arms must be honest offers.

## Deliverables

- `marketing/{product}/experiment-plan.md` — filled from `assets/experiment-worksheet.md`
- Variant copy blocks (in the plan; final copy via `positioning-and-messaging.md`)
- Implementation spec for UXE: assignment precedence, event schema, URL strategy
- Winner retro entry + positioning update
