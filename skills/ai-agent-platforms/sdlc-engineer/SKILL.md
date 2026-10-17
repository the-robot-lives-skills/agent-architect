---
name: sdlc-engineer
version: 1.0
last_updated: 2026-08-31
description: >-
  Orchestrate a product through the full SDLC as a continuous improvement loop —
  personas, user stories, build pipeline, release, monitoring, user feedback,
  experimentation, and marketing feeding back into new tickets. Use for loop
  orchestration, stage-gate checks, feedback triage, experiment programs, or
  converting signals into work items; not deep single-domain execution.
extended_description: >
  Use this skill when the user wants to: run or audit the end-to-end delivery
  loop for a product; turn personas and user stories into groomed, loop-ready
  tickets; design a release process with staged rollouts and kill switches;
  stand up monitoring, SLOs, alerts, or incident/postmortem practice; build
  user feedback systems (forms, surveys, NPS/CSAT) and triage verbatims into
  tickets; run A/B tests, multi-armed bandits, or alpha/beta feature programs;
  plan launches and close the loop between marketing signals and the backlog;
  or run a retrospective that converts signals into the next cycle's work.
  Also trigger when users mention: continuous improvement loop, SDLC, build-
  measure-learn, stage gates, rollout, feature flags, SLO/error budget,
  postmortem, backlog grooming, voice of the customer, NPS, guardrail metrics,
  kill switch, launch checklist.
  NOT for: deep CI/CD pipeline mechanics (devops-engineer), k8s runtime ops
  (kubernetes-engineer), single-story implementation (story-to-release),
  formal research methodology (research-and-development), persona/story
  authoring depth (user-experience-engineer), SEO audits (seo-guru).
---

# SDLC Engineer

Orchestrate the whole lifecycle as one loop: every stage consumes the last stage's artifacts and feeds the next, and every cycle ends with signals converted into the next cycle's tickets.

## Overview

Most skills do one stage well. This skill owns the **loop that connects them** — the operating system for continuously improving a software product from first persona to compounding iteration. It provides:

- **Loop orchestration** — 8 stages (Discover → Plan → Build → Verify → Release → Operate → Learn → Grow) with explicit stage gates and artifact handoffs
- **Signal-to-work conversion** — the triage discipline that turns telemetry, feedback, incidents, and experiment results into provenance-tagged tickets
- **Loop-ready work items** — every ticket carries a telemetry plan, rollout plan, and kill criteria, so shipped work is observable and reversible by construction
- **Feedback systems** — surveys, forms, NPS/CSAT, and verbatim triage (no sibling skill owns this; this skill is canonical)
- **Product experimentation** — A/B tests, multi-armed bandits, alpha/beta programs with guardrail metrics
- **Operate practice** — SLOs, alert design, incident ladder, blameless postmortems that yield action items

> For deep execution inside a stage, the loop delegates to specialist skills — see [Related Skills](#related-skills). This skill stays useful with none of them loaded.

## Core Philosophy

**5 Principles:**

1. **The loop is the product process** — Shipping is not the end of work; it is the start of the measurement half. A feature without a telemetry plan is half-delivered.
2. **Every signal has a home** — Feedback, alerts, experiment results, and marketing data each have a defined triage path and SLA. Signals that route nowhere rot into noise.
3. **Reversible by default** — Roll out behind flags, in stages, with a kill path. Speed comes from cheap reversals, not confident guesses.
4. **Evidence before enthusiasm** — Roadmap items cite provenance (feedback, data, incident, experiment). Pet features must pass the same grooming gate as everything else.
5. **Cadence beats heroics** — Weekly triage, per-release retro, monthly metric review. The loop improves because it runs on schedule, not because someone fought a fire brilliantly.

## When to Use This Skill

- **Stand up the loop** — A new (or feral) product needs the full lifecycle defined: stages, gates, artifacts, cadences.
- **Run a cycle** — Execute one turn of the loop on an existing product: review metrics, form hypotheses, ship, measure, ticket.
- **Convert signals to work** — A pile of feedback/incidents/experiment results needs triage into the backlog.
- **Release safely** — A risky change needs a staged rollout, guardrails, and a rollback doctrine.
- **Audit loop health** — "Why do we keep shipping things nobody uses?" — maturity assessment against L0–L4.
- **Design an experiment program** — A/B vs bandit decision, alpha cohorts, graduation criteria.

> For authoring personas/user stories in depth, see **user-experience-engineer** and the `generate-personas-and-stories` companion command. For formal hypothesis-testing methodology beyond product experimentation, see **research-and-development**.

## The Improvement Loop

```mermaid
graph LR
    D[Discover<br/>personas · stories] --> P[Plan<br/>groom · ticket]
    P --> B[Build<br/>branch · CI]
    B --> V[Verify<br/>tests · acceptance]
    V --> R[Release<br/>stage · flag · roll out]
    R --> O[Operate<br/>monitor · respond]
    O --> L[Learn<br/>feedback · analytics]
    L --> G[Grow<br/>launch · market]
    G -->|new tickets| P
    L -->|experiments| X[Experiment<br/>A/B · bandit · alpha]
    X -->|ship / kill| R
```

| Stage | Goal | Key Artifacts | Exit Gate | Depth Reference |
|-------|------|---------------|-----------|-----------------|
| **Discover** | Know who and why | Personas, user stories | Personas cover the addressable segments; stories are INVEST | `references/discovery-personas-and-backlog.md` |
| **Plan** | Right work, right order | Groomed backlog, loop-ready tickets | Ticket has acceptance + telemetry + rollout + kill criteria | `references/discovery-personas-and-backlog.md` |
| **Build** | Working, reviewed code | Branch, PR, green scoped CI | Trunk merge with telemetry hooks in | `references/build-verify-release.md` |
| **Verify** | Confidence to ship | Test tiers green, acceptance checks | E2E smoke green; acceptance criteria demonstrated | `references/build-verify-release.md` |
| **Release** | Reversible rollout | Release checklist, flag state, changelog | Dashboards exist, alerts armed, rollback tested | `references/build-verify-release.md` |
| **Operate** | Keep promises | SLOs, alerts, incident records | Watch window closed; incidents have postmortems + tickets | `references/operate-and-observe.md` |
| **Learn** | Understand what happened | Feedback triage, metric review, NPS | Every routed signal has a destination | `references/feedback-systems.md` |
| **Experiment** | Resolve uncertainty | Experiment specs, decision records | Ship / iterate / kill decided with evidence | `references/experimentation.md` |
| **Grow** | Get it in front of people | Launch brief, changelog, funnel data | Launch shipped; acquisition data attributable | `references/growth-and-discovery-marketing.md` |

### Loop invariants (non-negotiable)

1. Every release produces telemetry — dashboards exist before rollout starts.
2. Every signal (feedback item, alert, experiment, marketing datum) gets triaged to a ticket, an experiment hypothesis, or an explicit archived-with-reason note. No black holes.
3. Every ticket that ships behavior carries a rollout plan and kill criteria.
4. Every cycle ends with a retro that names at least one loop improvement (not just product work).

### Cadences

| Cadence | Ritual | Output |
|---------|--------|--------|
| Per release | Watch window + mini-retro | Release notes, watch findings |
| Weekly | Feedback + alert triage | Routed tickets |
| Monthly | Metric review (funnel, SLO budget, experiment results) | Hypotheses, prioritized backlog |
| Quarterly | Roadmap + loop maturity assessment | L-level delta, next-quarter themes |

## Quick Start Guides

### New product, first cycle
1. Author personas + first stories (`references/discovery-personas-and-backlog.md`; depth via **user-experience-engineer**).
2. Groom to loop-ready tickets; build + verify per `references/build-verify-release.md`.
3. Ship behind a flag with the release checklist; stand up the minimum viable telemetry set (`references/operate-and-observe.md`).
4. Instrument one feedback channel + one survey; run first triage (`references/feedback-systems.md`).
5. Close the cycle: retro + provenance-tagged tickets for the next loop.

### Existing product, one improvement cycle
1. Pull the monthly metric review: funnel, SLO budgets, experiment results.
2. Segment until you have a hypothesis; choose experiment-vs-ship (`references/experimentation.md`).
3. Run the experiment or alpha cohort; decide ship/iterate/kill with a decision record.
4. Release staged with guardrails (`references/build-verify-release.md`); watch the window.
5. Retro; convert all signals to tickets with provenance tags.

### Triage a signal pile-up
1. Inventory channels and dump everything into the capture queue (`references/feedback-systems.md`).
2. Dedupe → tag → quantify (frequency × severity × segment).
3. Route: bug/UX → ticket; uncertainty → experiment hypothesis; positioning → marketing insight; archive the rest with reasons.
4. Set the weekly cadence so it never piles up again.

### Audit loop maturity
1. Score each stage L0–L4 (`references/the-improvement-loop.md` assessment table).
2. Find the weakest stage — that constraint gates the whole loop.
3. Plan exactly one structural fix per cycle for it.

## Reference Guide

### When to Read Each Reference

| Task | Read These |
|------|-----------|
| **Understand/audit the loop itself** | `references/the-improvement-loop.md` |
| **Personas, stories, grooming, tickets** | `references/discovery-personas-and-backlog.md` |
| **CI tiers, release strategies, rollouts, rollback** | `references/build-verify-release.md` |
| **SLOs, alerts, incidents, postmortems** | `references/operate-and-observe.md` |
| **Surveys, forms, NPS, verbatim triage** | `references/feedback-systems.md` |
| **A/B, bandits, alpha/beta programs** | `references/experimentation.md` |
| **Launches, changelog, funnel, growth signals** | `references/growth-and-discovery-marketing.md` |
| **See the loop run end-to-end (greenfield)** | `references/worked-example-greenfield-launch.md` |
| **See one mature-product cycle** | `references/worked-example-loop-cycle.md` |
| **Executing as the agent** | `agent-playbook.claude-code.md` |

All reference paths are relative to `references/`.

## Related Skills

**The loop delegates to these specialists per stage:**

- **user-experience-engineer** — persona/user-story depth, UX design for Discover
- **story-to-release** — single-story execution through grooming → implementation → rollout (the loop's Plan→Release path for one item)
- **agentic-project-manager** — multi-track DAG planning when a cycle decomposes into parallel work
- **devops-engineer** — CI/CD pipeline mechanics, container caching, deploy gates for Build/Release
- **sdet-engineer** — E2E/test-tier design for Verify
- **kubernetes-engineer** — runtime infra the product ships onto
- **signoz-terraform-provider** — dashboards/alerts as Terraform code for Operate
- **research-and-development** — formal hypothesis methodology underpinning Experiment
- **rapid-prototype** — spikes and feasibility probes that precede committed tickets
- **technical-writer** — changelogs, docs, release notes for Grow
- **marketing / content-publishing / seo-guru / conversion-engineer** — positioning, distribution, search, and funnel conversion for Grow
- **site-walkthrough** — persona-based journey audits feeding Discover and Learn
- **market-intelligence** — pre-build niche validation (the loop's upstream check)
- **skill-evaluator** — evaluating this or other skills themselves

> **Trigger boundary:** if the user wants one story shipped end-to-end → **story-to-release**. If they want the pipeline that ships it made faster → **devops-engineer**. If they want the whole flywheel — signals in, prioritized work out, every cycle — → this skill.

## Bundled Resources

### References

- [the-improvement-loop.md](references/the-improvement-loop.md) — loop model, stage gates, artifact DAG, cadences, L0–L4 maturity assessment, anti-patterns
- [discovery-personas-and-backlog.md](references/discovery-personas-and-backlog.md) — personas, INVEST stories, loop-ready ticket format, grooming, work provenance
- [build-verify-release.md](references/build-verify-release.md) — CI tiers, release strategies, preflight/postflight checklist, rollback + kill-switch doctrine
- [operate-and-observe.md](references/operate-and-observe.md) — minimum telemetry set, SLOs, alert design, incident ladder, postmortem template
- [feedback-systems.md](references/feedback-systems.md) — channel inventory, survey design, NPS/CSAT/CES, triage pipeline, close-the-loop SLAs
- [experimentation.md](references/experimentation.md) — A/B vs bandit, sample sizing, alpha/beta programs, guardrails, decision records
- [growth-and-discovery-marketing.md](references/growth-and-discovery-marketing.md) — growth loop, launch taxonomy, changelog marketing, funnel metrics, attribution
- [worked-example-greenfield-launch.md](references/worked-example-greenfield-launch.md) — one full loop on a new product
- [worked-example-loop-cycle.md](references/worked-example-loop-cycle.md) — one improvement cycle on an existing product
- [agent-playbook.claude-code.md](references/agent-playbook.claude-code.md) — agent role + executable workflows

### Assets

- [project-tracker.md](assets/project-tracker.md) — loop cycle tracker
- [loop-ready-ticket-template.yaml](assets/loop-ready-ticket-template.yaml) — canonical ticket format (acceptance + telemetry + rollout + kill criteria)
- [cycle-retro-template.md](assets/cycle-retro-template.md) — per-cycle retrospective: signals → actions → loop improvements
