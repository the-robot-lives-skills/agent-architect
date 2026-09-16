# s5 — Tier the tests (smoke PR lane, async full regression)

Goal: merges gate on a hermetic tier-1 suite; the exhaustive tier runs async. "Tier
the tests, not the confidence."

## The recipe (fleet-proven: therobotdrafts, BOE)

1. **Tag the slow suites.** Elixir: `@moduletag :acceptance` on suites measured slow in
   s1 (bcrypt-heavy fixture suites are the usual culprits — one controller was 28.5s on
   fixtures alone). JS: mark slow e2e specs or move their pattern to the nightly job.
   If suites had no tags before ("acceptance" was a directory convention, not a
   selector — BOE precedent), the tags ARE the change.
2. **Gate on tier-1.** Push/PR lane runs `mix test --exclude acceptance` (or the JS
   equivalent: typecheck + unit + smoke e2e only). Verify the exclusion actually
   appears in the workflow command — the grep gate for this milestone checks for it.
3. **Move the rest async** — a separate job or workflow with `workflow_dispatch:` and/or
   `schedule:` (cron off `:00` — the whole fleet fires at the hour mark otherwise),
   with its own concurrency group so nightly runs don't cancel each other. Partition
   shared environments if the full suite can't share a DB: `MIX_TEST_PARTITION=ci`
   vs `=nightly`.
4. **Non-blocking, but visible**: the regression tier may be `continue-on-error`-style
   informational on its own schedule, but NEVER on the push path — a red test masked by
   `continue-on-error` let a bad deploy ship once (therobotdrafts, later removed).

## Judgment calls to record in the run log

- What is tier-1? Hermetic, deterministic, <2min target: unit + context tests, compile,
  lint/typecheck. Anything touching real fixtures-heavy setup, real HTTP, or multi-minute
  boot belongs in the async tier.
- If the user's smoke contract differs (e.g. SSO e2e must gate), take their contract —
  tiering moves work, it doesn't delete guarantees.
- Quote into the run log: the exact push-lane test command and the regression workflow's
  trigger block. The m3 gate is judge-checked on these two quotes.

> For suite-strategy depth (partitioning, fixture triage, what makes a suite
> tier-eligible), see **sdet-engineer**. For the gate/deploy interaction, see
> **devops-engineer** (`references/deploy-tiering-and-gates.md`).
