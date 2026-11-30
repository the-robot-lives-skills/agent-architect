---
name: marketing
version: "1.1"
compatible_with:
  - claude-code
  - claude-teams
  - codex
  - grok
last_updated: 2026-08-31
---

# Marketing — Introduction

Product marketing and launch execution for solo developers and small teams shipping portfolio products and tools-as-products. Takes a built (or nearly built) product and produces positioning, messaging, launch plans, announcement sets, social campaigns, press/outreach materials, and launch retros. Its value is turning "it's done, now what?" into a sequenced launch with measurable outcomes. It does not do SEO, audience-building content, market validation, page design, or pricing *strategy* — see handoffs below. It does plan landing-page conversion experiments (A/B / multi-armed bandit) over copy, layout, and price-scheme variants.

## Input Contract

> The `marketing/{product}/` root means an output directory named for the product within the current working repo (operator's choice of location) — not a path in this skills repo.

```yaml
inputs:
  arguments:
    - name: task
      type: freeform
      required: true
      description: "What to do: position, plan a launch, write announcements, run a campaign, plan a landing-page experiment, or retro"
      example: "plan a Product Hunt launch for gotta.cc"
    - name: product
      type: freeform
      required: false
      description: "Product name/URL and one-line description if not in repo context"
      example: "shipctl — one-command deploy CLI"

  file_conventions:
    - pattern: "marketing/{product}/messaging-worksheet.md"
      format: markdown
      description: "Completed positioning intake (copy of assets/messaging-worksheet.md); created if absent"
      schema: "assets/messaging-worksheet.md"
      example: |
        ## Product
        Name: shipctl
        One-liner: One-command deploys without CI YAML
    - pattern: "marketing/{product}/launch-checklist.md"
      format: markdown
      description: "Active launch checklist with dates filled in (copy of assets/launch-checklist.md)"
      schema: "assets/launch-checklist.md"
    - pattern: "marketing/{product}/experiment-plan.md"
      format: markdown
      description: "Landing-page experiment plan (copy of assets/experiment-worksheet.md); created for experiment tasks"
      schema: "assets/experiment-worksheet.md"

  context_expectations:
    - "A working or demoable product (marketing amplifies; it does not validate)"
    - "README or landing page draft describing the product, if one exists"
    - "Optional: prior launch retros in marketing/{product}/"
```

## Output Contract

```yaml
outputs:
  artifacts:
    - name: "Positioning brief"
      path: "marketing/{product}/positioning.md"
      format: markdown
      description: "Positioning statement, message hierarchy, landing-page copy block"
      example: |
        # shipctl — Positioning
        ## Statement
        For solo devs who deploy side projects, shipctl is a deploy CLI
        that ships in one command — unlike CI pipelines, it needs no YAML.
    - name: "Launch plan"
      path: "marketing/{product}/launch-plan.md"
      format: markdown
      description: "Launch type, timeline (T-30→T+7), channel assignments, asset list"
    - name: "Announcement set"
      path: "marketing/{product}/announcements/"
      format: directory-tree
      description: "Release post, launch thread, per-platform posts, PH tagline/first comment, demo script"
    - name: "Launch retro"
      path: "marketing/{product}/retro-{date}.md"
      format: markdown
      description: "Funnel numbers, channel attribution, keep/change/try decisions"
    - name: "Experiment plan"
      path: "marketing/{product}/experiment-plan.md"
      format: markdown
      description: "Landing-page experiment spec: variant matrix, assignment precedence, URL strategy, per-source funnel, stopping rule; plus the UXE implementation spec"

  side_effects:
    - "None — all output is file-based; posting to platforms is done by the operator"

  handoff:
    - skill: seo-guru
      artifact: "Announcement set + landing copy"
      description: "Optimize published launch content for search and AI answer engines; review canonicalization of experiment variant URLs"
    - skill: content-publishing
      artifact: "Launch retro + audience learnings"
      description: "Convert launch attention into newsletter/audience via ongoing content"
    - skill: user-experience-engineer
      artifact: "Landing-page copy block in positioning.md; experiment implementation spec"
      description: "Design and implement the landing page around the copy; implement variant pages, consent-gated sticky assignment, and event tracking per the experiment plan"
    - skill: monetization-strategy
      artifact: "Experiment plan (price-scheme rows)"
      description: "Propose the purchasable price schemes to test when the experiment dimension is pricing"
```

## Conventions

```yaml
conventions:
  naming:
    - "All output files kebab-case under marketing/{product}/"
    - "Announcement files named {channel}-{date}.md (e.g. x-thread-2026-07-20.md)"
  structure:
    - "One product per invocation; one launch plan per launch beat"
    - "Every outbound link in copy carries UTM parameters (source/medium/campaign)"
  anti_patterns:
    - "Do not write copy before the messaging worksheet is complete — positioning before promotion"
    - "Do not reuse identical copy across platforms — each channel gets platform-native content"
    - "Do not plan SEO keywords, newsletter funnels, or pricing strategy here — hand off instead"
    - "Never set tracking cookies or form cross-visit identity before the visitor approves consent; experiment events always record consent_state"
    - "One dimension family (copy / layout / price) per experiment — do not test all three in one unpowered matrix"
  prerequisites:
    - "Product must be demoable; if the niche is unvalidated, route to market-intelligence first"
```

## Reading Order

| Priority | File | When to Read |
|----------|------|-------------|
| 1 (always) | `INTRODUCTION.md` | Before any interaction (you're reading it now) |
| 2 (before executing) | `SKILL.md` | Launch-type/channel selection tables and workflow |
| 3 (during execution) | `references/agent-playbook.claude-code.md` | When running a specific workflow |
| 4 (as needed) | `references/positioning-and-messaging.md` | Positioning or landing-copy tasks |
| 4 (as needed) | `references/launch-playbook.md` | Launch planning tasks |
| 4 (as needed) | `references/announcement-writing.md` | Announcement/changelog/demo-script tasks |
| 4 (as needed) | `references/social-campaign-patterns.md` | Social campaign tasks |
| 4 (as needed) | `references/press-and-outreach.md` | Press kit / outreach tasks |
| 4 (as needed) | `references/launch-metrics.md` | Funnel setup and retro tasks |
| 4 (as needed) | `references/landing-experimentation.md` | A/B / bandit landing-page experiment tasks |

## Quick Examples

### Full launch
`/marketing plan and prep a Show HN launch for codefre.sh`

### Single announcement
`/marketing write the v2.0 release announcement set for derobot.is`

### Landing-page experiment
`/marketing plan a multi-armed bandit experiment on codefresh's landing page testing three price schemes and two headline variants`

### Handoff downstream
After announcements ship, invoke `/seo-guru optimize marketing/codefresh/announcements/ for AI answer engines`
