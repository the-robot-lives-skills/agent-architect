# INTRODUCTION — nrp-seo-baseline

## Purpose

Bring one site from its current state to the fleet SEO baseline with mechanical proof at
every gate: AI crawlers explicitly allowed, public routes discoverable, facts machine-
extractable, social unfurls complete, and the shipped HTML verified — locally before
deploy and live after.

## Inputs a run needs

| Input | Ask | Required |
|---|---|---|
| `repo_path` | Path to the site repo (working-directory-relative or absolute) | yes |
| `domain` | Bare production domain (e.g. `therobotplans.com`) | yes |
| `site_type` | `Organization` (brand/portfolio) · `WebSite` (default) · `VideoGame` (game) · `SoftwareApplication` (SaaS/app) — drives the primary JSON-LD factory | yes |
| `production_url` | Production URL including scheme, for post-deploy curl verification | yes |

## Artifacts out

In the site repo (locations vary by detected stack; the bundled checker locates
variants):

- `seo.config.ts` — site values in `@noizu/seo` `SeoConfig` shape
- robots source — `src/app/robots.ts` (Next.js) / `public\|priv/static\|site robots.txt`
- sitemap source — `src/app/sitemap.ts` / static `sitemap.xml` variants
- JSON-LD + metadata wiring in the root layout (`metadataBase`, OpenGraph, Twitter,
  canonical)
- `llms.txt` at the served root

In the run directory (`runs/nrp-seo-baseline/<run_id>/`):

- `intake.md` — stack detection + site facts
- `build-verify.md` — local build transcript
- `rendered-home.html` — captured homepage HTML (checked by the `html` gate)
- `post-deploy-verify.md` — live curl battery results
- `ops-handoff.md` — Search Console / Bing / Cloudflare bot-rules / GA4 / npm-publication
  pointers (advisory; not executed by this plan)
- `baseline-audit.md` — pass/fail line for every check (the acceptance evidence rollup)

## Milestones

1. **Intake & Stack Detection** — detect Next.js app-router vs static-export vs
   Phoenix/Hologram vs static HTML; confirm site type
2. **Robots & Sitemap** — 9 AI crawlers allowed, public routes enumerated
3. **Structured Data & Social Metadata** — JSON-LD factories + Metadata API
4. **llms.txt & AI-Crawler Posture** — factual AI-facing summary, allowlist re-checked
5. **Build Verification** — local build passes; rendered HTML carries the tags
6. **Post-Deploy Verify & Ops Handoff** — live curl battery (user-confirmed deploy) +
   advisory ops note

## Dependencies

- `@noizu/seo` (`Portfolio/Libs/frontend/seo`) — factories used by Next.js sites;
  static/Phoenix sites inline the equivalent markup per the step guides.
- Prerequisite plan: **nrp-landing-page** when the repo is still a stub.
