# Growth and Discovery Marketing

The Grow stage (stage 8) of the SDLC loop, and its feedback into Plan. sdlc-engineer runs growth as an engineering loop: hypothesis → experiment → measure → ticket.

> For launch messaging/positioning and channel craft, see **marketing**.
> For pre-launch niche/persona validation, see **market-intelligence**.
> For SEO audits and content optimization, see **seo-guru**. For content production/distribution, see **content-publishing**.
> For landing-page and conversion mechanics, see **conversion-engineer**.
> For running the experiments themselves, see **experimentation.md**.

## The growth loop

Growth is a funnel of four stages, each with its own constraint:

| Stage | Question | Signals |
|-------|----------|---------|
| Acquisition | do the right people arrive? | visitors, traffic sources, CAC |
| Activation | do they reach first value fast? | signup rate, onboarding completion, time-to-first-action |
| Retention | do they come back? | D7/D30 retention, churn, session frequency |
| Referral | do they bring others? | invite rate, share rate, NPS |

**Pick ONE constraint stage per cycle.** Working acquisition when activation is broken pours water into a leaky bucket. Diagnose the funnel before choosing: the weakest stage (relative to healthy ranges below) is the constraint; all growth experiments this cycle target it.

### Per-stage tactic menu

| Constraint stage | Highest-leverage tactics | Owning sibling |
|------------------|-------------------------|----------------|
| Acquisition | SEO content from real queries, launch spikes (PH/HN), referral loops, integrations/marketplace listings | **seo-guru**, **marketing** |
| Activation | cut onboarding steps, show value before signup (interactive demo), progress indicator + first-win ritual, empty states that teach | **user-experience-engineer**, **conversion-engineer** |
| Retention | habit loop (recurring value touchpoint), changelog cadence, email digests tied to user data, power-user features | **marketing** (changelog), **content-publishing** |
| Referral | invite with built-in value (collab features > reward coupons), public artifacts that link back, community | **user-experience-engineer** |

Tactics ship as tickets like anything else — growth is product work, not a mood.

## Launch taxonomy

| Launch type | Scope | Typical effort |
|-------------|-------|---------------|
| Feature launch | one capability behind a flag reaching GA | changelog + in-app announcement, 1-2 channels |
| Major release | versioned milestone, multiple features | full channel matrix, email + community push |
| New product | brand-new surface | validation first (market-intelligence), full GTM with **marketing** |

### Channel matrix

| Channel | Effort | Reach | Half-life | Best for |
|---------|--------|-------|-----------|----------|
| Public changelog | low | existing users | weeks | feature launches, retention, trust |
| In-app announcement | low | active users only | days | activation of shipped features |
| Email list | low-med | warm audience | days | major releases, re-engagement |
| Social (X/LinkedIn) | med | broad, spiky | hours-days | major releases, personality/brand |
| Product Hunt / HN / Reddit | high spike | broad, one-shot | 1-3 days | new products, major releases; needs a story, not a feature list |
| SEO content | high, compounding | broad, targeted | months-years | acquisition flywheel, evergreen demand |
| Community (Discord/forum) | ongoing | niche, deep | ongoing | retention, referral, feedback |

Rules:

- One launch, one primary channel + two supporting. Spraying all channels dilutes each.
- Community/PHN/HN posts die if they read like ads; lead with the problem and the build story.
- Match channel to constraint stage: acquisition → SEO/social/PHN; activation → in-app + email; retention → changelog + community.

## Validation debt and signals

- **Pre-launch**: market-intelligence owns niche/persona/demand validation. sdlc-engineer does not launch a new product on an unvalidated audience — the loop's Discover stage consumes their validation artifacts as Plan input.
- **Post-launch signals flow back**: conversion data, audience quality, message resonance. These are evidence for the next validation cycle — a launch is an experiment whose results refine the persona model.

## Changelog-as-marketing

The public changelog is the cheapest retention channel and the most neglected.

- **Cadence**: ship-visible entries at least every 1-2 weeks while actively developing. A stale changelog signals a dead product.
- **Announce-worthy vs fix note**: a user can *feel* the difference → full entry (what it does for them, screenshot/GIF, why). Internal-only (refactors, dep upgrades, CI) → one-line fix note or omitted entirely.
- Write entries as outcomes ("Export boards to PDF") not internals ("Added PDF export module").
- Link the changelog from in-app announcements — the announcement is the hook, the changelog is the habit.

## SEO / content flywheel

The compounding acquisition channel. Content written for real queries keeps acquiring for months.

- **Topic selection comes from actual demand**: user queries (site search, support inbox, docs 404s) are keyword research. The support inbox is a keyword goldmine — every question asked twice deserves a page that answers it forever.
- **seo-guru** owns audits (crawlability, schema, AI-answer-engine visibility); **content-publishing** owns production and distribution cadence.
- Flywheel: support question → article → ranks → acquires → reduces support load → frees time for more articles. Feed it weekly, measure monthly; SEO is judged in quarters, not days.

### Content topic pipeline

1. **Harvest** (weekly, 15 min): support inbox tags, site-search zero-result queries, docs 404s, community questions, sales/discovery objections. One running list.
2. **Score**: demand evidence (asked how often) × strategic fit (leads to product use?) × competition (can we realistically rank?).
3. **Produce**: brief per topic targeting the actual phrasing users used, not internal vocabulary. **content-publishing** handles production.
4. **Audit** (monthly): **seo-guru** reviews what's ranking, what's stuck on page 2 (refresh candidates), what's cannibalizing.

Rule: no article ships without a harvesting-origin. "We should blog about X" without demand evidence is content debt, not content marketing.

## A/B the marketing itself

Marketing copy is a hypothesis like any code change — instrument it.

- Landing headlines: test 2 variants against signup rate before committing brand voice.
- Pricing pages: test framing (per-seat vs flat, monthly-vs-annual default) against upgrade rate. Pricing experiments are the highest-leverage marketing tests.
- Email subject lines and CTA copy: cheap to test, compounding list effects.
- Discipline: one variable per test, pre-registered success metric, minimum sample before declaring. Full method: see **experimentation.md**.

## Measurement

### Acquisition funnel with healthy-range intuition

| Stage metric | Formula | Healthy intuition (B2B SaaS-ish) |
|--------------|---------|----------------------------------|
| Visitor → signup | signups / visitors | 2-5% cold traffic, 8-15% warm/referral |
| Signup → activation | users reaching first-value / signups | ≥ 40-60%; below 25% = onboarding is the product's biggest bug |
| Activation → D7 retention | returning D7 / activated | ≥ 30-40% |
| D7 → D30 retention | returning D30 / D7 | ≥ 50-60% |
| Free → paid | paid / activated free | 2-5% self-serve; 10%+ excellent |
| Referral coefficient | % new users from invites | >10% = compounding; near 0 = fine, not every product is viral |

These are intuition anchors, not gospel — track each product against its own baseline trend; deltas matter more than absolutes.

### UTM / tagging discipline

Untagged traffic is unattributable and therefore unimprovable.

- Every outbound link (email, social, changelog CTAs, community posts) carries UTMs: `utm_source` (channel), `utm_medium` (type: email/social/referral), `utm_campaign` (launch id, e.g. `v2-launch-2026-09`).
- Naming convention is a table, not vibes: lowercase, hyphenated, campaign = `<product>-<launch>-<date>`. Document it once; never invent names ad hoc.
- In-app announcement links get `utm_medium=in-app` so shipped-feature adoption is attributable.
- Sanity check per launch: analytics source breakdown reconciles with channel effort. Missing attribution = broken links, not missing interest.

## Growth signals → backlog

Growth data is a requirements source. The Grow stage feeds Plan like Operate incidents do:

| Signal | Interpretation | Backlog action |
|--------|----------------|----------------|
| High traffic + low signup | message/landing mismatch or friction | onboarding/landing ticket; **conversion-engineer** for mechanics |
| High signup + low activation | first-value path broken or unclear | onboarding UX ticket; **user-experience-engineer** |
| Feature requested repeatedly in public (changelog reactions, community, Reddit) | demand signal with witnesses | prioritize in Plan with link count as evidence |
| Search console queries with impressions but poor rank | content exists, under-optimized | content refresh ticket; **seo-guru** |
| Support inbox question frequency | docs/self-serve gap | docs ticket; **technical-writer** |
| One channel outperforming | opportunity to concentrate | double down next cycle's plan |

Rule: growth insights enter the backlog as tickets with the data attached (numbers, not adjectives). "Users seem confused" is not a ticket; "activation 18%, drop-off cluster at step 3" is.

## Launch brief template

```yaml
# launch-brief.yaml — one per launch, lives with the epic/release
launch: v2-launch-2026-09
product: <name>
type: feature | major-release | new-product
audience:
  persona: <primary persona from Discover>
  segment: <plan/cohort/invite-list>
  pain: <the problem in their words, one line>
message: <one sentence: what changes for them and why it matters>
channels:
  primary: <one of: changelog | email | social | phn-hn-reddit | seo-content | community>
  supporting: [<max two>]
  in_app: true|false
success_metric:
  primary: <single metric + target, e.g. "activation rate 40% -> 55% within 14d">
  secondary: [<optional, max two>]
window:
  start: 2026-09-01
  watch: 14d
feedback_capture:
  quantitative: [<dashboards/UTMs to watch>]
  qualitative: [<community thread, support tag, reply inbox>]
risk_notes: <what could backfire; kill path for the announcement>
```

A launch without a brief does not run. The brief's `success_metric` and `feedback_capture` feed the post-launch review, whose findings become Plan tickets — closing the Grow → Plan loop.

### Post-launch review (every launch, within the watch window)

Checklist against the brief:

- [ ] Primary success metric: hit / missed / under-measured (and why)?
- [ ] Channel reconciliation: did UTMs match planned channels? Which channel over/under-performed?
- [ ] Qualitative capture actually collected (threads read, replies logged) or did we only look at numbers?
- [ ] Funnel stage shift: did this launch change the constraint stage? (Drives next cycle's focus.)
- [ ] Signals → tickets: at least one backlog entry created per actionable finding, with data attached.
- [ ] Lessons recorded where the next launch brief will see them (one paragraph, honest).

Same doctrine as postmortems (see operate-and-observe.md): blameless, evidence-based, and every finding ends in either a ticket or an explicit decision to do nothing.
