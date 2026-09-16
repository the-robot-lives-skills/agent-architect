---
name: nrp-test-hardening
description: Executable run plan giving an app with CI but thin/no e2e a real test lane — inventoried gap analysis over critical user paths, cypress smoke + critical-path suites that pass locally, tiered CI wiring that keeps the fast lane fast, and a PR into develop. Use when an app needs e2e coverage or a test tier structure without slowing its pipeline.
---

# nrp-test-hardening

Takes an app from "CI runs unit tests, e2e is thin or absent" to "tiered e2e lane,
evidence-backed, fast lane preserved" — gate by gate. The manifest (`plan.yaml`,
`noizu.run-plan/v1`) is normative — this file orients; the runner executes from the
manifest.

## The lane (30 seconds)

1. **Audit**: inventory every existing suite and CI job, then name the app's critical
   user paths in a gap table with a current-coverage column — coverage claimed without
   a row is not coverage.
2. **Tier design**: smoke / critical-path (optionally full) tiers, each with a runtime
   budget and a trigger (push / PR / schedule). The push lane must not get slower.
3. **Implement**: smoke specs first, then critical-path specs — both green locally
   against the dev server before any CI edit.
4. **CI wiring**: tier-separated jobs in the existing workflow; the runner inspects the
   yaml and quotes the job blocks as evidence the budgets survived.
5. **Ship**: hardening record + PR into develop. The PR step is user-gated.

## Milestones

| # | Gate | Evidence |
|---|------|----------|
| m1 | Audit & gaps named | gap inventory with coverage column, every critical path row filled |
| m2 | Tier design | budget table: tier × duration × trigger |
| m3 | Smoke tier green | ≥2 smoke specs, local run transcript with passing summary |
| m4 | Critical tier green | ≥3 critical specs mapped to gap rows, transcript within budget |
| m5 | CI tiered | workflow edited in working tree; tier jobs quoted by the runner |
| m6 | Record + PR (USER GATE) | hardening record; open PR from the work branch into develop |

## Standing rules this plan encodes

- **The fast lane is sacred.** Any CI change that slows the default push lane beyond the
  smoke budget is a failed gate (m5), not a trade-off to note.
- **Local green before CI edit.** Specs that only pass in CI are flake farms; both
  tiers must pass locally at m3/m4 first.
- **Work on a branch, PR into develop.** Never direct-push test infra to develop or
  main; the PR step waits for explicit user authorization.
- Fleet patterns baked into the guides: tier-by-exclusion precedent (BOE `@moduletag :
  acceptance`, `mix test --exclude acceptance` on fast lanes), one cached auth session
  per spec (`cy.session`) with SSO-bounce/503 retries (TRP quirks), cookie-consent
  dismissal before any click (tobor-stage), per-group `specPattern` configs when the
  base config filters specs.

> For tier design rationale and budgets, see **references/steps/s3-tier-design.md**.
> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).
