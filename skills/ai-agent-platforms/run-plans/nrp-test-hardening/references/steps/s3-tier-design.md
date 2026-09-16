# s3 — Design tiers, budgets, and trigger policy

Write `test-hardening/{inputs.repo_name}/tier-design.md`. One `## ` section per tier
adopted from `{inputs.tier_scope}` (default: smoke + critical-path), then a budget
table. This file is the spec CI wiring (s8) is graded against.

## The standard three tiers (adopt what `{inputs.tier_scope}` names)

### `## Smoke` — is the app alive?

- **What**: homepage/deploy-marker load, health endpoint, login page renders (no
  full SSO), one authenticated happy-path ping if a cheap session seed exists.
- **Budget**: **≤ 3 minutes** wall-clock in CI.
- **Trigger**: every push to develop AND every PR — this is the fast lane's new floor.

### `## Critical path` — do the core flows work?

- **What**: one spec per `critical`-tier row from the gap table — full user paths:
  signup/login loop, the product's primary create-read-update loop, anything on the
  money path.
- **Budget**: **≤ 10 minutes** wall-clock in CI.
- **Trigger**: PRs only (not every push) — PRs are where a human is waiting for a
  verdict anyway.

### `## Full` (only when `{inputs.tier_scope}` includes it)

- Everything + slow/visual/load suites. **Trigger**: nightly schedule or manual
  dispatch. Never on push or PR.

## Budget table (required — the m2 gate greps for it)

```
| Tier | Runtime budget | Trigger | Spec groups |
```

Every row needs a concrete duration and a trigger event. This table is what m5's
judge-checked gate holds the workflow yaml against.

## Fleet fast-CI patterns to design against

- **Tier by exclusion, not by deletion** — precedent: BOE tags channel tests
  `@moduletag :acceptance` and runs `mix test --exclude acceptance` on the fast lane,
  full suite on PRs. For cypress the same shape is directory separation
  (`cypress/e2e/smoke/` vs `cypress/e2e/critical/`) plus `--spec` globs; if the app is
  Elixir-backend too, mirror the tag pattern there rather than inventing a third
  mechanism.
- **specPattern trap** (TRP): when a cypress config narrows `specPattern` (e.g. an
  auth-only pattern), `--spec` filters *within* it — new spec groups may need their own
  config file (`cypress.smoke.config.ts`). Check the app's cypress config before s4.
- **Budgets are verified, not aspirational**: s5/s7 record wall-clock times in the
  transcripts; a tier over budget is re-split or re-triggered, not waved through.

> For CI job mechanics (caching, job separation), see **devops-engineer**; s8's guide
> carries the minimum inline either way.
