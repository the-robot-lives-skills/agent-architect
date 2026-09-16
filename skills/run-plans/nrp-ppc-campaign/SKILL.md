---
name: nrp-ppc-campaign
description: >
  Executable run plan (noizu.run-plan/v1) for a budget-capped paid acquisition
  campaign: audience/keyword brief with pre-declared kill criteria, three-plus
  UTM-tagged ad variants, mechanically verified conversion tracking (NO-GO to launch
  without it), user-gated platform build and launch, bounded spend monitoring that
  never exceeds the declared daily cap, a numbers-quoted scale-or-kill review, and a
  retro that feeds this plan's next version. SPECULATIVE template plan — no fleet
  precedent; the first run IS the pilot. Run it with the run-planner runner; do not
  execute milestones ad hoc.
---

# nrp-ppc-campaign — Paid Acquisition Campaign (PPC)

A gated, resumable run plan for the repeated pattern behind "we keep talking about paid
acquisition but never structure it": spend without verified tracking, no budget cap
enforced anywhere but good intentions, kill decisions made on vibes after the money is
gone. This plan puts every one of those failure modes behind an evidence-backed gate.

**Provenance, stated honestly:** this is a SPECULATIVE TEMPLATE plan. Zero prior PPC
instances exist in fleet history — there is no worked example to copy from. The
structure is assembled from the **marketing** skill's campaign doctrine (variant design,
UTM discipline, experiment close-out) plus standard PPC practice (audience →
keyword/creative → budget caps → tracking → kill criteria). v0.1.0 is deliberately
draft; the first real run IS the pilot, and its retro `plan_feedback` items drive the
version bumps that prove the plan.

The normative contract is `plan.yaml` (schema `noizu.run-plan/v1`). The runner validates
it, collects inputs, executes steps in order, enforces milestone gates, and supports
crash-safe resume.

## When to use

- A landing page is **live and already proven to convert** (an nrp-landing-page output
  or equivalent evidence) and you want to put paid traffic on it without the classic
  paid-channel failure modes.
- You want the budget cap to be a *mechanical* gate, not a promise: the pacing gate
  fails the milestone the moment any daily spend row exceeds it.
- Do NOT use for: organic launch beats (nrp-launch), producing positioning (nrp-marketing-plan),
  validating the niche itself (nrp-niche-validation — validate first, then run this),
  or building the landing page (nrp-landing-page — prerequisite, not a step).

## What a successful run produces

- `marketing/ppc/audience-brief.md` — segments, negative seeds, pre-declared numeric
  kill criteria
- `marketing/ppc/creative-brief.md` — ≥3 angle-differentiated ad variants, each with
  its `utm_content`
- `{runs_dir}/tracking-verification.md` — UTM scheme + conversion tag + mechanical
  NO-GO evidence fetched from the live landing page
- `marketing/ppc/campaign-settings.md` — platform-side settings checklist, budget =
  cap, build status
- `{runs_dir}/spend-log.csv` — daily `date,spend,conversions,cost_per_conv` rows
- `{runs_dir}/campaign-record.md` — launch timestamp, monitoring highlights, final status
- `marketing/ppc/scale-kill-review.md` — pre-declared criteria vs actual numbers,
  scale|iterate|kill decision, user sign-off
- `marketing/ppc/campaign-retro.md` — actual-vs-target, learnings, plan_feedback

## Inputs

- `landing_url` (required) — the proven landing page the ads point at
- `platform` (required) — `google-ads | meta | other`
- `daily_budget_cap` (required) — hard daily cap, plain number; the plan refuses to run
  without one and never exceeds it
- `conversion_event` (required) — the event spend is judged against
- `monitor_days` (optional, default 7) — bounded post-launch monitoring window

## The hard gates

- **m2 tracking NO-GO** — launch does not proceed until the recorded conversion tag id
  is mechanically found in the live page markup (`curl` + `grep`) and the verification
  record is complete. Untracked spend is the single worst outcome in paid acquisition;
  this gate makes it structurally impossible.
- **s7 platform build gate (confirmation: user)** — platform-side setup is executed by
  the user or with explicit consent; settings are recorded to the checklist artifact.
- **s8 launch gate (confirmation: user)** — no money moves without explicit approval.
- **s9 pacing gate** — every daily spend row must be within the declared cap, for the
  full bounded window, before m4 passes.
- **s10 kill/scale decision gate (confirmation: user)** — the decision must cite the m1
  pre-declared kill criteria verbatim alongside the collected numbers; a decision that
  ignores them fails the gate.

## How to run

Hand `plan.yaml` to the run-planner runner (or execute it step-by-step honoring every
gate's `verify:` evidence). Steps carry their own guides under `references/steps/`.

## Related plans

- **nrp-landing-page** — prerequisite: no paid traffic to an unproven landing
- **nrp-launch** — related: paid campaigns often ride alongside an owned-channel launch
- **nrp-niche-validation** — related: when audience evidence is thin, validate first

> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).
> For variant design, UTM discipline, and experiment close-out doctrine, see
> **marketing** (`references/landing-experimentation.md`).
