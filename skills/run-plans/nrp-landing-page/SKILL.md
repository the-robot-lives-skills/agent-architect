---
name: nrp-landing-page
description: >
  Executable run plan (noizu.run-plan/v1) that takes a planning stub or product repo
  from nothing to a shipped, verified public landing page: copy authored under
  campaign-voice conventions, eval-gated media art with a 1200x630 OG card, SEO/meta
  baseline (robots, sitemap, JSON-LD, llms.txt), release through the repo's own
  feature-PR into develop then manual release-merge, and a live HTTPS verification
  record. Run it with the run-planner runner; do not execute milestones ad hoc.
---

# nrp-landing-page — Landing Page (stub to live)

A gated, resumable run plan for the portfolio's most repeated pattern: **library or
tool repo + small marketing landing on an owned domain** (`genai` + `elixirgenai.dev`,
`media-tool` + `media-tool.therrobotlives.com` — repeated for every P0 row in
`docs/repo-to-site.md`).

The normative contract is `plan.yaml` (schema `noizu.run-plan/v1`). The runner
validates it, collects inputs, executes steps in order, enforces milestone gates, and
supports crash-safe resume.

## When to use

- A repo has a planning stub, a parked domain, or no web presence and needs a real
  landing page shipped and verified.
- A `nrp-marketing-plan` run completed and its declared handoff (a landing page) is
  next.
- Do NOT use for: deep product web apps (that's product engineering, not a landing),
  SEO audits (seo-guru), or pricing/positioning strategy (marketing).

## What a successful run produces

- `{landing_dir}/copy.md`, `index.html`, `assets/og-image.png` (1200x630),
  `robots.txt`, `sitemap.xml`, `llms.txt`
- A release merged through the repo's own flow (feature PR → develop → manual
  develop→main release merge; CI + ArgoCD do the deploy)
- `{runs_dir}/launch-verify.md` — the live HTTPS verification record

## How to run

Hand `plan.yaml` to the run-planner runner (or execute it step-by-step honoring every
gate's `verify:` evidence). Steps carry their own guides under `references/steps/`.

## Related plans

- **nrp-marketing-plan** — prerequisite: its positioning doc feeds this plan's copy
- **nrp-release-promote** — handoff: further promotion/fleet rollout after release

> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).
> For positioning frameworks, see **marketing** (`references/frameworks.md`).
