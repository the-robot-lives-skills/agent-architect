# Experimentation

The Experiment stage: converting uncertainty into decisions with controlled
exposure, and feeding the results back into the backlog.

> Formal hypothesis methodology, test design rigor, and ablation practice: **research-and-development**.
> Experiment outputs enter the backlog with provenance `experiment` — see **discovery-personas-and-backlog**.
> The flags/rollout substrate is a release-engineering concern: **devops-engineer**, **story-to-release**.

---

## When to Experiment vs Just Ship

An experiment costs time and splits traffic. Most changes do not deserve one.

| Reversible? | Confidence in value | Action |
|-------------|--------------------|--------|
| Yes (flag-off returns to status quo) | Low | **Experiment** — A/B or alpha; the point is learning |
| Yes | High | **Ship behind flag**, ramp by telemetry, no formal test needed |
| Yes | High + big blast radius | **Staged rollout** (1% → 10% → 50% → 100%) with guardrail watch |
| No (data migration, pricing change, API break) | Any | **Staged alpha** first (invite cohort), then staged beta — never big-bang |
| No | Low | Don't do it. Irreversible + unproven is the one quadrant with no good move |

Heuristics:

- If you can name the counterfactual ("what would have happened without this"),
  you can experiment. If you cannot, you are flying on vibes — instrument first.
- Experiments are for **decisions**, not decoration. If the decision is already
  made, ship it; if it cannot change either way, don't run the test.
- Anything touching pricing, trust, or data integrity defaults to the
  irreversible row regardless of how confident you feel.

---

## A/B Testing Practice

### Hypothesis format

```yaml
hypothesis: >
  Because <evidence>, we believe <change> for <segment/persona>
  will cause <primary metric> to <direction + minimum effect>.
  We will know this is false if <falsification condition>.
```

Example: "Because exit surveys cite slow exports (FB-88/91/104), we believe
streaming the CSV generation for exports over 5k rows for pro-plan users will
cause export completion rate to rise ≥ 3pp. False if completion moves < 1pp
either way at significance."

### Unit of randomization

- Default: **user id hash**. Never session or request — users flipping variants
  mid-flow corrupts everything downstream.
- Server-side features where per-user state is impossible (e.g., caching): use
  consistent bucketing on the stable key you do have, and say so in the spec.
- Log the variant assignment with every telemetry event, or the analysis is
  archaeology.

### Minimum detectable effect (MDE) and sample size intuition

Baseline conversion (or metric rate) drives everything. Rough required sample
**per arm** for 80% power, α=0.05, two-sided:

| Baseline rate | MDE = 1% abs (pp) | MDE = 2% abs | MDE = 5% abs | MDE = 20% rel |
|---------------|-------------------|--------------|--------------|---------------|
| 1% | ~150k | ~38k | ~6.3k | ~31k |
| 5% | ~440k | ~110k | ~18k | ~74k |
| 10% | ~700k | ~180k | ~29k | ~130k |
| 30% | ~1.5M | ~370k | ~60k | ~250k |
| 50% | ~1.7M | ~430k | ~70k | ~290k |

Read it honestly: at low traffic (most portfolio products), absolute-point MDEs
are fantasy. This is the practical argument for bandits (below) and for picking
metrics with high baseline variance exposure (e.g., time-to-complete rather than
conversion). Formula if you need precision: n ≈ 16·p(1−p)/MDE² per arm.

### Runtime rules

- **Pre-commit to a runtime** (typically 1-4 weeks) and a sample size; compute
  the end date up front. Full business cycles matter — weekdays ≠ weekends.
- **No peeking.** Checking significance daily and stopping at p<0.05 inflates
  false positives dramatically (the "garden of forking paths"). If you must
  monitor, monitor **guardrails** daily (kill criteria) but the primary metric
  only at the pre-committed endpoint.
- **One primary metric per experiment.** Secondary metrics are read-only
  context; if you find yourself shopping among them for a win, the experiment
  failed — write that down.

---

## Multi-Armed Bandits

When a bandit beats a classic A/B:

| Situation | A/B | Bandit |
|-----------|-----|--------|
| Traffic is abundant, decision is one-shot | Yes | Unnecessary |
| Traffic is starved (every arm-starved day is waste) | Slow | **Yes** |
| Opportunity cost of showing the worse arm is high (revenue surfaces) | Expensive | **Yes** |
| You need clean causal read for a roadmap decision | **Yes** | Bandits bias toward winners; the estimate is contaminated by design |
| Arms are nonstationary (seasonality, drifting preferences) | Messy | Caveat — see below |

Algorithms in plain terms:

- **Epsilon-greedy**: mostly show the current best arm; with probability ε
  (e.g., 10%) explore a random arm. Dead simple, fine default.
- **Thompson sampling**: maintain a belief distribution per arm; sample from it
  to pick. Explores exactly as much as uncertainty justifies — better when arms
  differ a lot in true rate or traffic is really scarce.

Nonstationarity caveat: bandits converge on a winner and then stop exploring.
If preferences drift (seasonal, trend-driven), add a forced exploration floor
(e.g., ≥ 5% traffic to every arm forever) or restart periodically. A bandit that
converged in March may be milking a dead arm in June.

---

## Alpha / Beta Feature Programs

| | Alpha | Beta |
|---|-------|------|
| Cohort | Invite-only, 5-20 users, hand-picked per persona | Broader opt-in or percentage flag, 100s |
| Instrumentation | Feedback form + usage telemetry + direct channel | Full telemetry, support-tagged, rollback plan armed |
| Gate to next stage | see checklist below | graduation criteria or kill |
| Exit | Graduate, iterate, or kill — written decision either way | GA decision record |

**Alpha graduation checklist** (all boxes or explicit waivers):

- [ ] ≥ 70% of alpha cohort used the feature ≥ 2 sessions
- [ ] No severity-1/2 bugs open
- [ ] Success-signal telemetry moves in the intended direction (even noisily)
- [ ] < 30% of alpha users asked for the same missing piece (else scope was wrong)
- [ ] Guardrail metrics flat in aggregate (small n: check per-user, not rates)
- [ ] Support/inbox has no repeating confusion theme
- [ ] Written go/no-go with evidence links

**Beta graduation** adds: guardrails clean at beta scale, rollout plan rehearsed
(flag ramp + kill switch verified), support runbook written, telemetry dashboard
GA-ready. Kill at beta is a success of the program, not a failure — the cost of
a beta kill is a rounding error next to a GA revert.

---

## Guardrail Metrics

Define **before** launch, per experiment — they are the tripwires that let you
monitor daily without peeking at the primary metric.

Standard set (pick the ones that apply; add domain-specific ones):

```yaml
guardrails:
  - name: error_rate
    limit: "<= baseline + 0.5pp"
  - name: p95_latency
    limit: "<= baseline * 1.1"
  - name: churn_7d            # or retention_proxy for young products
    limit: "not worse than control beyond noise"
  - name: support_volume      # tickets per 1k active users
    limit: "<= baseline * 1.2"
  - name: conversion_rate     # whatever "downstream revenue event" means here
    limit: "no significant decrease"
  - name: page_perf_budget    # e.g. LCP
    limit: "within budget on variant surface"
```

Rules: every guardrail has a numeric limit and an action (auto-flag-off vs
alert-and-review); guardrail breaches during ramp are kill criteria in action,
not discussion topics; a guardrail breach discovered at GA review means the
monitoring was misconfigured — fix that too.

---

## Feature Flags: the Experimentation Substrate

All of the above — staged rollouts, A/B arms, kill switches — runs on flags.

**Flag taxonomy** (the name should declare its type):

| Type | Purpose | Expected lifetime |
|------|---------|-------------------|
| `release/*` | Gate a feature during staged rollout | Days-weeks; removed after 100% |
| `experiment/*` | Split traffic for a test | The pre-committed runtime only |
| `ops/*` | Operational toggle (load shedding, degraded mode) | Permanent, rarely flipped |
| `killswitch/*` | Instant off for a risky surface | Permanent, tested quarterly |

**Flag debt hygiene**:

- Every `release/*` and `experiment/*` flag has an expiry date in its spec;
  the monthly review sweeps expired flags (removal ticket or explicit extension).
- Flags live in config, not code branches — dead flag paths get deleted in the
  same release that retires the flag.
- A flag nobody can name the owner or expiry for is a zombie; see
  **the-improvement-loop** anti-pattern "experiment zombies".
- Kill-switch paths are exercised (staged, never prod-first) at least quarterly,
  or they are decorative.

---

## Experiment Spec Template

```yaml
experiment:
  id: EXP-014
  name: streaming-csv-export
  type: ab                        # ab | bandit | alpha | beta | staged-rollout
  flag: experiment/streaming_csv
  hypothesis: >
    Because exit surveys cite slow exports (FB-88, FB-91, FB-104),
    we believe streaming CSV generation for exports > 5k rows for pro users
    will cause export completion rate to rise >= 3pp.
    False if completion moves < 1pp either way at the pre-committed endpoint.
  provenance: FB-88,FB-91,FB-104

  variants:
    control: current batch export
    treatment: streamed export with progress state

  unit_of_randomization: user_id_hash
  segmentation: [plan=pro, row_count>5k]
  assignment_logging: export_experiment_arm on every export_* event

  primary_metric:
    name: export_completed / export_clicked
    baseline: 0.83
    mde: "+3pp absolute"
  guardrails:
    - {name: error_rate, limit: "<= baseline + 0.5pp", action: auto-flag-off}
    - {name: p95_latency, limit: "<= baseline * 1.1", action: alert-and-review}
    - {name: support_volume, limit: "<= baseline * 1.2", action: alert-and-review}

  sample_size_per_arm: 6300        # from MDE table / power calc
  expected_daily_arms: 450
  runtime: 4 weeks                 # = ceil(sample / daily); pre-committed
  start: 2026-09-07
  end: 2026-10-05                  # no peeking at primary before this date
  daily_monitoring: guardrails_only

  stop_rules:
    - "guardrail auto-flag-off triggers -> experiment over, write decision record"
    - "treatment catastrophic (errors > 5%) -> immediate killswitch, incident"
  decision_owner: "@dana-team"
```

---

## Decision Record: Ship / Iterate / Kill

Every experiment ends here — the artifact that closes invariant 4. Stored next
to the spec; linked from the backlog.

```markdown
# Decision Record: EXP-014 streaming-csv-export

**Decision**: SHIP            # SHIP | ITERATE | KILL
**Date**: 2026-10-06 · **Decider**: @dana-team

## Evidence
- Primary: completion 86.1% vs 83.2% control (+2.9pp, p=0.04, n=6.4k/arm)
  — just under MDE; decided SHIP because effect direction consistent across
  all segments and guardrails clean (see dashboard exports-funnel, 10-05 snapshot)
- Guardrails: error_rate +0.1pp (ok), p95 latency −40% (bonus), support flat
- Verbatims: 3 positive mentions in-app form week 4

## Why not the alternatives
- ITERATE: no coherent improvement hypothesis; effect is at target
- KILL: no guardrail concern; cost of GA is a flag retirement

## Follow-ups
- TRK-163: remove experiment flag after 100% ramp (provenance: experiment)
- TRK-164: streaming for exports > 50k rows (next MDE cycle)

## Loop back
- Close-the-loop replies sent to FB-88/91/104 reporters (feedback SLA)
- Learnings entered backlog: "export reliability is a pro-plan retention
  surface" → raises confidence on related backlog items
```

Rules: KILL decisions get the same rigor as SHIP — a kill with evidence is the
loop saving you money; "inconclusive" is not a decision — pick ITERATE with a
named change (bigger MDE, better instrumentation, more traffic) or KILL; every
decision record names its follow-up tickets the same day.

---

## Anti-Patterns

| Anti-pattern | Symptom | Fix |
|--------------|---------|-----|
| Peeking | "We hit significance on day 3, ship it" | Pre-committed endpoint; daily monitoring = guardrails only |
| Metric soup | Six primary metrics; one "won" | One primary metric; the rest are guardrails or context |
| Experiment zombies | Flags at 50% since March | Expiry dates + monthly zombie sweep |
| Testing the obvious | A/B testing a compliance fix | Reversibility × confidence table — high-confidence reversible changes just ship |
| Bandit for decisions | Bandit "proved" arm A wins; estimate is biased by design | Bandits optimize exposure; A/B answers roadmap questions |
| Guardrails after launch | Defined "health metrics" post-hoc | Guardrails are in the spec before start; post-hoc metrics are context, not verdicts |
| Unfalsifiable hypothesis | "We believe the redesign will improve engagement" | Hypothesis format requires direction, magnitude, and falsification condition |
| Decision-free endings | Experiment ends, nothing written | Invariant 4: no decision record, experiment isn't over — the record is the deliverable |
