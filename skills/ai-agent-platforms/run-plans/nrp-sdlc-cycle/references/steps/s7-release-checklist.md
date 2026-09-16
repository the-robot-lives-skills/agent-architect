# s7 — Assemble the release checklist

Goal: the release is reversible before it is possible — the sdlc-engineer exit gate
("dashboards exist, alerts armed, rollback tested") as a checklist a human can veto.

## Required sections (the gate counts `^## ` >= 4)

`{runs_dir}/m5-release-checklist.md`:

```markdown
## Scope
What ships this cycle: tkt-001, tkt-003 (merged + QA PASS). Deferred: tkt-002 (reason).
Target: origin/develop HEAD = <sha>.

## Telemetry
Dashboards: which tiles exist and where; alerts: which armed, thresholds, and which
are missing (each missing one is a retro candidate, not a silent gap). Quote the
state: "checkout funnel tile live; no alert on p3 conversion — armed alert
`checkout-p3-drop` at 2pp/1h" or the honest "none — dashboard infra absent".

## Rollback
Kill switches: every flag introduced this cycle, where it lives, and how to flip it
off in one action. Rollback test: the merge-revert or flag-off path exercised or
explicitly reasoned safe (quote which). Rollback is the DEFAULT first response to a
guardrail breach — write it that way.

## Changelog
Draft entry for what shipped (user-facing changes only, one line each). s12 publishes it.

## Release decision
(appended at s8 — user-authorized promote/defer line lands here)
```

## Honesty rules

- A cycle that shipped no user-facing behavior records that no-op with reason — the
  gate's judge-checked item accepts a quoted no-op, not silence.
- "Rollback tested" means someone exercised or concretely reasoned the kill path this
  cycle. "We could revert" is not a state line.

## What this step does NOT do

No merging to main, no deploy triggering. The decision step (s8, user-gated) records
the authorization; the promotion itself is **nrp-release-promote**'s job (handoff).

> For rollout strategies, staged rollouts, and the kill-switch doctrine this checklist
> summarizes, see **sdlc-engineer** (`references/build-verify-release.md`).
