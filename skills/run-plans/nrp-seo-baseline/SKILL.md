---
name: nrp-seo-baseline
description: Executable run plan that applies the Noizu fleet SEO baseline to one site repo — robots with the 9 AI crawlers allowed, sitemap, JSON-LD via @noizu/seo, metadataBase/OG/Twitter, llms.txt, build + post-deploy verification, and an ops handoff note. Use via the run-planner runner.
---

# nrp-seo-baseline — SEO Baseline for a Site

Gate-by-gate execution of the codified fleet baseline (`docs/seo/planning.md`,
`docs/seo/social-sharing-og.md`) for a single site: crawlability (robots + AI-crawler
allowlist), structure (sitemap + JSON-LD + Metadata API), AI surface (llms.txt), and
evidence-backed verification (local build, then live curl battery post-deploy).

## When to use

- Onboarding a site to the fleet SEO baseline (most sites are RED/YELLOW per the audit
  in `docs/seo/planning.md` §2).
- Re-baselining after a rebuild or stack migration.
- The per-site pass of a fleet rollout wave.

## How to run

Do not execute this skill ad hoc — invoke it through the **run-planner** runner, which
parses `plan.yaml`, collects inputs (repo path, domain, site type, production URL),
walks the milestone gates, and resumes safely after interruptions.

> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).
> For the domain baseline this plan codifies, see the monorepo's `docs/seo/planning.md`.

## What a run produces

- `seo.config.ts` in the site repo (plus robots / sitemap / JSON-LD / metadata / llms.txt
  wiring at the stack-appropriate locations).
- Run artifacts under the run directory: intake notes, build transcript, rendered-home
  capture, post-deploy verification results, baseline-audit report, ops handoff note.

## Related plans

- **nrp-landing-page** — run first for stub/parked domains (prerequisite).
- **nrp-seo-audit** — natural next step after the baseline (handoff; deeper content,
  authority, and citation audit).

## Scope boundaries

This plan does NOT: claim Search Console/Bing properties, apply Cloudflare WAF bot
rules, mint OG artwork, or wire GA4 — those are live-infra/asset actions recorded in the
m6 ops handoff note for a human or a follow-up run, each pointing at the owning
terraform/Infisical stack.
