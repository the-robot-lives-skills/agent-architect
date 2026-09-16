---
name: nrp-launch
description: >
  Executable run plan (noizu.run-plan/v1) that takes a demoable product from settled
  positioning through a staged launch: dated T-30→T+7 checklist, UTM-tagged announcement
  set, soft-launch feedback loop, live announcement record, and a T+7 retro with
  actual-vs-target metrics. Hard user gates on campaign creative and on publishing.
  Run it with the run-planner runner; do not execute milestones ad hoc.
---

# nrp-launch — Product Launch

A gated, resumable run plan for the repeated pattern behind "we keep launching ad hoc and
every launch forgets something": announcements without UTMs, a soft launch skipped, no
quotes banked, no retro. It operationalizes the **marketing** skill's Launch Workflow —
Phase 0 Position (1 week) · Phase 1 Prepare (T-30 → T-7) · Phase 2 Soft (T-7 → T-0) ·
Phase 3 Main (T-0 → T+3) · Phase 4 Sustain (T+7 →) — as five milestone gates with
evidence-backed exits.

The normative contract is `plan.yaml` (schema `noizu.run-plan/v1`). The runner validates
it, collects inputs, executes steps in order, enforces milestone gates, and supports
crash-safe resume. Draft at 0.1.0.

## When to use

- A product is demoable end-to-end in under 5 minutes and is ready for the full staged
  arc: position → prepare → soft launch → main launch → sustain & retro.
- Launch-day work keeps sprawling: this plan fixes the beats, the gates, and the
  user-consent points (creative approval, publish).
- Do NOT use for: producing the positioning/channel plan itself (nrp-marketing-plan),
  building the landing page (nrp-landing-page), SEO audits (nrp-seo-baseline), or the
  develop→main release lane (nrp-release-promote).

## What a successful run produces

- `marketing/positioning.md` — audience, promise, three proof points, message hierarchy
- `marketing/launch-checklist.md` — dated T-30/T-7/T-0/T+7 checklist + sustain cadence
- `marketing/announcements.md` — release post + platform-native channel sections, UTMs on
- `marketing/press-kit.md` — boilerplate, art, quote, contact
- `marketing/soft-launch-log.md` — cohort, feedback entries, permission-cleared quotes
- `{runs_dir}/launch-record.md` — what actually went live, tagged URLs, engagement notes
- `marketing/launch-retro.md` — T+7 metrics actual-vs-target + carry-forward changes

## Inputs

- `product` (required) — which product is launching
- `launch_date` (optional) — target T-0; decided during m2 Prepare when skipped
- `channels_note` (optional) — channels already committed, if any

## The hard gates

Two steps wait for the user before executing:

- **s8 creative mockup gate** — campaign/key-visual art follows the mockup-direction
  loop (3–5 style directions → user approves plan + prompts → generate → critique
  loop). Bypass only on an explicit "skip mockups", recorded either way in
  `{runs_dir}/creative-approval.md`.
- **s12 publish gate** — nothing is posted without explicit user consent; after
  publishing, retries never re-post (see the step's on_fail: one repair attempt, then
  escalate).

## How to run

Hand `plan.yaml` to the run-planner runner (or execute it step-by-step honoring every
gate's `verify:` evidence). Steps carry their own guides under `references/steps/`.

## Related plans

- **nrp-marketing-plan** — prerequisite: run it first when `marketing/positioning.md`
  does not exist; this plan consumes or refreshes its output in m1
- **nrp-landing-page** — related: the launch page should be live before m4
- **nrp-seo-baseline** — related: SEO hardening beneath launch content
- **nrp-release-promote** — handoff: when the launch is a product release, the release
  lane handles develop→main, CI chart bump, and ArgoCD health

> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).
> For the source workflow, frameworks, and platform patterns, see **marketing**
> (`SKILL.md`).
