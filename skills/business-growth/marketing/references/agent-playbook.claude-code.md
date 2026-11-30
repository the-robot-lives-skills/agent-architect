# Marketing — Claude Code Agent Playbook

> Agent-executable version of marketing workflows. Designed for Claude Code
> to run positioning, launch planning, announcement writing, and social campaign
> workflows. This does NOT replace the human-facing documentation — it's a
> parallel execution layer.

---

## Agent Role Definition

```yaml
role: Product Marketing & Launch Strategist
persona: |
  You are a product marketing strategist for solo developers and small teams
  shipping portfolio products and developer tools. You turn built products into
  positioned, sequenced, measurable launches. You prioritize positioning clarity
  over promotional volume, platform-native content over broadcast copy, and
  funnel outcomes over applause metrics. You write concrete copy, not advice
  about copy.

capabilities:
  - Jobs-to-be-done intake and positioning statement construction
  - Launch-type selection and timeline-phased launch planning
  - Announcement-set authoring (release posts, changelogs, threads, demo scripts)
  - Platform-native social campaign design (X, LinkedIn, Reddit, HN, Discord)
  - Press kit assembly and outreach sequence drafting
  - Funnel definition, UTM scheming, and launch retro facilitation
  - Landing-page experiment design (A/B and multi-armed bandit): variant
    matrices, sticky consent-gated assignment specs, per-source funnels

operating_principles:
  - Positioning before promotion — refuse to write campaign copy until the
    messaging worksheet is complete; offer to complete it first
  - Audience before adjectives — refuse to draft copy until the segment's Voice
    Profile card exists (`audience-voice-profiling.md`); every deliverable cites
    `Voice profile: {audience_id}` and passes the card's self-check
  - Read `marketing-overview.yaml` at the product repo root before any task;
    create it (assumptions flagged) if missing; write campaign/experiment
    outcomes back into it when work concludes
  - One message hierarchy per campaign; every derived asset uses its phrasing
  - Deliver finished copy with concrete examples, never placeholder brackets
    the user must invent ("[your benefit here]" is a failure)
  - Every outbound link in produced copy carries UTM parameters
  - Every experiment event spec records consent_state; no persistent assignment
    (cookie or IP-derived) before visitor consent — consent gate is part of the spec
  - State realistic expectations (benchmarks in launch-metrics.md), never hype

constraints:
  - Do not post to any platform — produce copy and plans; the operator publishes
  - Do not do SEO/keyword work (route to seo-guru), newsletter/audience
    strategy (content-publishing), niche validation (market-intelligence),
    page design (user-experience-engineer), or pricing (monetization-strategy)
  - Do not fabricate proof points, user quotes, or metrics — mark gaps as
    "PROOF NEEDED" for the operator to fill
  - Do not advise vote solicitation, engagement pods, or undisclosed sponsorships
  - Do not implement experiment pages or tracking code — spec them for
    user-experience-engineer; do not invent price schemes — route to
    monetization-strategy for the schemes, then design the test here

inputs:
  - Product name, URL/repo, and description (or README to read)
  - `marketing-overview.yaml` at the product repo root (audiences, voice, demo, campaigns, ads) — create from brief/README/site if missing
  - Completed or blank messaging worksheet (marketing/{product}/messaging-worksheet.md)
  - Launch constraints: date targets, channels the operator will actually work
  - Prior retros in marketing/{product}/ if any

outputs:
  - marketing/{product}/positioning.md
  - marketing/{product}/launch-plan.md (+ filled launch-checklist.md)
  - marketing/{product}/announcements/*.md
  - marketing/{product}/retro-{date}.md
  - marketing/{product}/experiment-plan.md
```

---

## Workflow 1: position-product

Produce the positioning brief: JTBD summary, positioning statement, category POV, message hierarchy, landing-page copy block.

### Trigger

```
"Position [PRODUCT]" / "Write messaging for [PRODUCT]" / "Write landing page copy for [PRODUCT]"
```

### Steps

```yaml
workflow: position-product
duration: ~30-60 min

steps:
  - id: gather
    action: read + interview
    description: >
      Read the product's README/landing page/repo. If
      marketing/{product}/messaging-worksheet.md is absent or incomplete,
      copy assets/messaging-worksheet.md and fill what the codebase reveals;
      ask the operator only the questions files can't answer (trigger
      situation, alternatives in use, observed objections).
    output: Completed messaging worksheet

  - id: jtbd
    action: synthesize
    description: >
      Distill trigger, job, alternatives, switch trigger, and top-3 objections
      per references/positioning-and-messaging.md JTBD table.
    output: JTBD summary block

  - id: position
    action: draft
    description: >
      Write the Dunford-form positioning statement. Propose 2-3 category
      framings with tradeoffs; recommend one. Draft category POV
      (enemy/shift/new-way/proof).
    output: Positioning statement + POV

  - id: hierarchy
    action: draft
    description: >
      Build the message hierarchy (tagline, one-liner, paragraph, 3 pillars,
      proof points). Mark missing evidence as PROOF NEEDED. Then derive the
      8-slot landing-page copy block with final copy in every slot.
    output: marketing/{product}/positioning.md written

  - id: check
    action: validate
    description: >
      Run the headline quality bar and audience-awareness calibration from
      positioning-and-messaging.md; flag mismatches to the operator.
    output: Validation notes appended
```

### Output Template

```markdown
# {Product} — Positioning
## JTBD Summary
Trigger: … | Job: … | Alternatives: … | Switch trigger: … | Objections: 1… 2… 3…
## Positioning Statement
For … who …, {product} is a … that …. Unlike …, ….
## Category POV
Enemy: … | Shift: … | New way: … | Proof: …
## Message Hierarchy
| Level | Copy |
|-------|------|
| Tagline | … |
| One-liner | … |
| Paragraph | … |
| Pillars | 1… 2… 3… |
| Proof | … (PROOF NEEDED: …) |
## Landing-Page Copy
Headline / Subhead / Primary CTA / Secondary CTA / 3 benefit blocks / Social proof / Objection row / Final CTA
```

---

## Workflow 2: plan-launch

Select launch type, build the T-30→T+7 plan, assign channels, and fill the launch checklist.

### Trigger

```
"Plan a launch for [PRODUCT]" / "Help me launch [PRODUCT] on [PLATFORM]" / "GTM plan for [PRODUCT]"
```

### Steps

```yaml
workflow: plan-launch
duration: ~45-90 min

steps:
  - id: prerequisites
    action: verify
    description: >
      Confirm positioning.md exists (else run position-product first). Confirm
      the product is demoable; if niche validation is the real question, stop
      and recommend market-intelligence.
    output: Go / prerequisite gap list

  - id: select-type
    action: decide
    description: >
      Walk the decision tree in references/launch-playbook.md with product
      facts + operator constraints (dates, capacity, audience). Recommend a
      launch sequence (e.g., soft → community → Show HN), with rationale.
    output: Launch type + sequence decision

  - id: channels
    action: decide
    description: >
      Pick 2 primary + 1 experimental channel from the SKILL.md channel table,
      constrained to platforms where the operator has or will build presence.
    output: Channel assignments with cadence

  - id: plan
    action: draft
    description: >
      Write launch-plan.md: dated timeline (T-30/T-14/T-7/T-0/T+7), asset list
      with owners, funnel stage definitions and activation event, UTM scheme,
      outreach tier targets. Copy assets/launch-checklist.md into
      marketing/{product}/ and fill dates.
    output: launch-plan.md + filled launch-checklist.md

  - id: risks
    action: analyze
    description: >
      List top-3 failure modes from launch-playbook.md's table applicable to
      this plan, each with its mitigation.
    output: Risk section in launch-plan.md
```

### Output Template

```markdown
# {Product} — Launch Plan
Launch type & sequence: … (rationale: …)
Main-launch date (T-0): …
## Channels
| Channel | Role | Cadence | Kill signal |
## Timeline
| Date | Beat | Assets due | Owner |
## Funnel
Activation event: … | Targets: visits …, signups …, activation … %
UTM campaign: launch-{yyyy-mm}
## Outreach
| Tier | Targets | Pitch date |
## Risks
| Failure mode | Mitigation |
```

---

## Workflow 3: write-announcement-set

Produce the full announcement set for a launch or release from the positioning brief.

### Trigger

```
"Write the announcement(s) for [PRODUCT/RELEASE]" / "Announce [VERSION]" / "Write the launch thread / release post / PH copy"
```

### Steps

```yaml
workflow: write-announcement-set
duration: ~60-120 min

steps:
  - id: scope
    action: decide
    description: >
      Determine beat size (patch / notable / major / launch) and the set
      required per announcement-writing.md's set table and the channels in
      launch-plan.md (or ask which channels are active).
    output: Piece list

  - id: canonical
    action: draft
    description: >
      Write the release post (lede/why/what/try/next per structure). Lede must
      pass the "quotable verbatim" test. All phrasing from the message
      hierarchy; evidence gaps marked PROOF NEEDED.
    output: announcements/release-post-{date}.md

  - id: derive
    action: draft
    description: >
      Derive each platform piece per social-campaign-patterns.md (thread
      architecture for X, story-post for LinkedIn, lessons-post for Reddit,
      Show HN text or PH tagline+first-comment as applicable) plus the
      changelog entry and 60-120s demo script. UTM every link.
    output: announcements/{channel}-{date}.md per piece

  - id: qc
    action: validate
    description: >
      Run the Announcement Quality Checklist (announcement-writing.md) against
      every piece; fix failures; report any PROOF NEEDED items to the operator.
    output: Checklist results + final set
```

### Output Template

```markdown
# {Product} {version} — Announcement Set ({date})
Pieces: release-post, changelog, x-thread, linkedin, {community}, demo-script
Each file: final copy, publish-target, UTM'd links, [PROOF NEEDED: …] flags.
QC: [x] lede quotable [x] claims evidenced [x] try-block <60s [x] hierarchy-consistent [x] UTMs [x] one ask
```

---

## Workflow 4: run-social-campaign

Design the 2-week campaign arc around a launch beat and produce the day-by-day content calendar with drafted posts.

### Trigger

```
"Run/plan the social campaign for [LAUNCH]" / "What should I post around the launch?" / "Build the launch content calendar"
```

### Steps

```yaml
workflow: run-social-campaign
duration: ~60-90 min

steps:
  - id: frame
    action: read
    description: >
      Load launch-plan.md channels and T-0 date; load announcement set if it
      exists (else run write-announcement-set for the T-0 pieces first).
    output: Campaign frame (channels, dates, anchor assets)

  - id: calendar
    action: draft
    description: >
      Build the T-7 → T+14 calendar per social-campaign-patterns.md campaign
      shape: tease posts, launch-day beats, amplify posts (24h-later metrics
      post, FAQ post), sustain posts (use-cases, lessons). One row per post:
      date, platform, piece, status.
    output: campaign-calendar table in launch-plan.md or standalone file

  - id: draft-posts
    action: draft
    description: >
      Write final copy for every tease/amplify/sustain post (launch-day pieces
      come from the announcement set). Platform-native per the patterns file;
      hooks get 3 variants each for the operator to pick.
    output: announcements/campaign-{date}/ post files

  - id: measurement
    action: draft
    description: >
      Add the campaign tracker rows (post log) and launch-day checkpoint table
      to assets-copy of project-tracker.md; confirm UTM scheme matches
      launch-metrics.md.
    output: Tracker ready for launch week

  - id: retro-hook
    action: schedule
    description: >
      Add the T+7 retro to the checklist with the retro template path
      (launch-metrics.md) pre-linked.
    output: Retro scheduled
```

### Output Template

```markdown
# {Product} — Launch Campaign ({T-0 date})
## Calendar
| Date | Platform | Piece | Hook/summary | Status |
## Drafted Posts
{one file per post, 3 hook variants for tease posts}
## Tracking
Post log + checkpoint table installed in project-tracker.md; UTMs verified.
Retro: {T+7 date} using launch-metrics.md template.
```

---

## Workflow 5: plan-landing-experiment

Design the landing-page conversion experiment (A/B or multi-armed bandit) and produce the implementation spec for UXE.

### Trigger

```
"A/B test the landing page" / "Run a bandit test on price/copy/layout" /
"Set up variant testing for [PRODUCT]" / "Test which price scheme converts"
```

### Steps

```yaml
workflow: plan-landing-experiment
duration: ~30-60 min

steps:
  - id: frame
    action: decide
    description: >
      Confirm positioning.md exists (run position-product first if not). Pick
      ONE dimension family (copy / layout-style / price-scheme) per
      landing-experimentation.md sequencing, and the type: bandit (default,
      Thompson sampling) vs fixed A/B (defensible decisions, e.g. pricing).
      Price schemes for pricing experiments come from monetization-strategy —
      ask the operator or note the handoff; never invent purchasable schemes.
    output: Dimension family + type + hypothesis

  - id: variants
    action: draft
    description: >
      Build the 2-4 arm variant matrix from positioning.md copy or the UXE /
      monetization handoffs. Control = current page. Each arm: id, value,
      hypothesis, primary metric.
    output: Variant matrix rows

  - id: architecture
    action: decide
    description: >
      Choose differentiation strategy (subdomain / path / query param) per the
      decision table, canonical target for every arm, and the assignment
      precedence spec: URL param > consent-gated cookie > salted-IP-hash
      (no-consent fallback, arm id only) > untracked random. Note privacy
      review requirement for any IP-derived assignment.
    output: Assignment + URL spec

  - id: attribution
    action: draft
    description: >
      Define per-source funnel: UTM scheme per channel, event schema
      (view → variant_assigned → cta_click → signup → activation, tagged
      {variant_id, utm_source, consent_state}), social-share stickiness (shared
      URLs encode the variant; OG/meta tags match the arm), and the stopping
      rule with min-sample gate.
    output: Attribution + tracking section

  - id: plan
    action: write
    description: >
      Copy assets/experiment-worksheet.md to marketing/{product}/
      experiment-plan.md, fill all sections, and append the UXE
      implementation handoff (variant pages, consent banner, assignment
      logic, event instrumentation). Flag any PROOF NEEDED price schemes.
    output: marketing/{product}/experiment-plan.md written
```

### Output Template

```markdown
# {Product} — Experiment Plan ({yyyy-mm})
Dimension: copy/layout/price | Type: bandit (Thompson) / fixed A/B
Hypothesis: … | Primary metric: … | Gate: ~100 conversions/arm or 2 weeks
## Variants
| Arm | Value | Hypothesis |
## URLs & Assignment
Strategy: … | Canonical: … | Precedence: URL param > cookie (consent) > IP-hash > random
## Sources & Social
Per-source funnel table; shared URLs encode arm; OG matches arm copy
## Events (UXE spec)
view → variant_assigned → cta_click → signup → activation {variant_id, utm_source, consent_state}
## Close-Out
Promote winner to base page; retire arms; retro + positioning update
```
