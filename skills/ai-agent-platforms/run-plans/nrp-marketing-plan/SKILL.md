---
name: nrp-marketing-plan
description: >
  Executable run plan (noizu.run-plan/v1) that produces a positioning doc and a channel
  marketing plan for a product: every channel with an owner, budget, and measurable KPI,
  plus the first three dated actions — gated by a bundled scorecard, crash-safe resumable.
  Run it with the run-planner runner; do not execute milestones ad hoc.
---

# nrp-marketing-plan — Channel Marketing Plan

A gated, resumable run plan for the repeated pattern behind "we keep producing channel
marketing plans ad hoc and every one forgets something": a channel without an owner, a
budget nobody measured, no first actions. This plan makes the artifact set repeatable and
evidence-backed.

The normative contract is `plan.yaml` (schema `noizu.run-plan/v1`). The runner validates
it, collects inputs, executes steps in order, enforces milestone gates, and supports
crash-safe resume. Pilot-proven at v1.0.0; v1.1.0 added the first-actions step.

## When to use

- A product has messaging scattered across docs and needs a single positioning doc plus a
  channel plan where nothing ships without an owner, a budget, and a KPI.
- A stakeholder keeps asking "so what do we do Monday?" at the end of marketing work —
  the first-actions step exists for exactly that.
- Do NOT use for: SEO audits (nrp-seo-baseline), building the page itself
  (nrp-landing-page), or one-off copy requests (marketing skill, no run plan).

## What a successful run produces

- `marketing/positioning.md` — audience, promise, three proof points
- `marketing/plan.md` — ≥2 channel sections (Owner/Budget/KPI each) plus three dated
  first actions
- `{runs_dir}/context-notes.md` — discovery notes parked beside the run log

## Inputs

- `product` (required) — which product the plan is for
- `audience` (required) — primary audience in one sentence
- `budget_note` (optional, default "unconstrained") — budget constraint on record

## The gate

m2 and m3 run `{plan_root}/bundled/scorecard.sh marketing/plan.md`: exit 0 only when
≥2 `## Channel` sections exist and every one lists `- Owner:`, `- Budget:`, and `- KPI:`.
The script needs `awk` (declared as a required CLI utility with an install hint; the
runner blocks and waits — it never installs unasked).

## How to run

Hand `plan.yaml` to the run-planner runner (or execute it step-by-step honoring every
gate's `verify:` evidence). Steps carry their own guides under `references/steps/`.

## Related plans

- **nrp-landing-page** — handoff: this plan settles the messaging; that plan turns it
  into a shipped, verified front-end page
- **nrp-seo-baseline** — related: if SEO/content survives channel selection, the SEO
  baseline plan provides the audit layer beneath it

> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).
> For positioning and channel frameworks, see **marketing**
> (`references/positioning-and-messaging.md`).
