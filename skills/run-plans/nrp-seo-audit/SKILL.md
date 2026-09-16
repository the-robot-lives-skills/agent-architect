---
name: nrp-seo-audit
description: Executable run plan promoting the seo-guru skill's AUDIT/OPTIMIZE/GENERATE/MEASURE modes into a per-site SEO audit-and-optimize run — crawlability, schema, content, and AI-citation audit of the live site, code fixes applied to the repo working tree, before/after delta measurement, and a user-confirmed PR handoff. Use via the run-planner runner.
---

# nrp-seo-audit — Per-Site SEO Audit & Optimize Run

The recurring, per-site depth pass behind the fleet baseline: audit the live site across
seo-guru's four dimensions (crawlability, schema, content, citations), disposition every
finding, apply the code-fixable ones to the repo working tree, re-run the checks to
record deltas, and close with a fixed-format audit report plus a PR step.

## When to use

- A site is at (or near) the fleet baseline and needs the deeper recurring audit —
  content structure, authority signals, AI answer-engine citations.
- Periodic re-audit of a live site (the measurement window documents the delta cadence).
- After material content or IA changes, to re-check schema and citation posture.

## How to run

Do not execute this skill ad hoc — invoke it through the **run-planner** runner, which
parses `plan.yaml`, collects inputs (site URL, optional repo path, focus, measurement
window), walks the milestone gates, and resumes safely after interruptions.

> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).
> For the domain method this plan codifies, see the **seo-guru** skill
> (`kb/summary.md` and the numbered guides under its `kb/`).

## What a run produces

In the run directory (`runs/nrp-seo-audit/<run_id>/`):

- `findings-register.md` — dispositioned findings across all audited dimensions
- `fix-plan.md` — triage: fix / handoff / defer-with-reason, per finding
- `delta-register.md` — before/after check rows + documented measurement window
- `audit-report.md` — recommendations in seo-guru's fixed format
- evidence: live-surface snapshots, check outputs, content audit, citation probe

In the site repo (when a repo was provided): working-tree fixes for code-level findings,
packaged as a PR to `develop` by the final step.

## Related plans

- **nrp-seo-baseline** — the initial fleet sweep; run it first when the site lacks the
  baseline (prerequisite). Baseline gaps found here are recorded, fixed there.
- **nrp-release-promote** — how working-tree fixes reach the live site (handoff).

## Scope boundaries

This plan does NOT touch the live site. Live-facing work — deploys, Cloudflare bot
rules, Search Console/Bing claims, GA4 wiring, og:image artwork — is recorded as
handoff findings in the fix plan and routed to the owning plan/stack. The citation
probe documents the measurement window; actual rank/SoV tracking over time is a
follow-up run.
