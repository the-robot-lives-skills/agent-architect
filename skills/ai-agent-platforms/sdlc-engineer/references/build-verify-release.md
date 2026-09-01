# Build, Verify, Release

Stages 3–5 of the SDLC loop: Build (pipeline), Verify (tests + acceptance), Release (rollout + rollback). sdlc-engineer orchestrates these; siblings own mechanics.

> For pipeline mechanics (workflows, caching, image builds, git-driven deploys), see **devops-engineer**.
> For E2E test architecture, see **ui-test-engineer**.
> For story-level definition-of-done and release notes, see **story-to-release**.

## Stage 3: Build

### Fast feedback tiers

The pipeline is a gate system, not a single wall. Every push gets cheap feedback; expensive verification runs post-merge.

| Tier | Runs | Trigger | Budget | Blocks merge? |
|------|------|---------|--------|---------------|
| T1 Fast gate | lint, typecheck, unit tests | every push/PR | <5 min | yes |
| T2 Scoped | integration tests touching changed modules | every push/PR | <10 min | yes |
| T3 Post-merge | full integration, e2e smoke | merge to main | <20 min | no (alerts on fail) |
| T4 Nightly/release | e2e full suite, cross-browser, perf | schedule or release tag | unbounded | release gate |

Rules:

- **Scoped test runs, not full suites**, at the gate. Map changed files → impacted test paths; fall back to full run only when the mapping is unknown.
- If T1+T2 cannot pass in under ~15 min, split work or fix the pipeline before adding features — slow gates get bypassed, and bypassed gates ship bugs.
- Flaky tests are P1 defects: quarantine the same day, fix or delete within the sprint. A red-but-ignored gate equals no gate.

### Trunk-based flow

```
feature branch (short-lived, <2-3 days)
  → PR: T1/T2 green + review
  → merge to main
  → CI builds sha-tagged image
  → CI bot commits helm values tag bump (agents/humans never hand-edit chart tags for release)
  → GitOps (ArgoCD auto-sync) rolls the chart
```

- Trunk stays releasable at all times. Anything incomplete ships behind a feature flag, default off.
- Release is git-only: no manual `helm upgrade`, no workstation docker push to prod. If the pipeline is down, fix the pipeline or use the documented CI-down runbook — never bypass silently.
- One logical change per PR; squash-merge keeps revert units clean.
- Long-lived branches are debt: if a branch lives past 3 days, split it or flag-guard the incomplete part onto trunk.

### PR review gate

Review checks, in priority order (correctness before style):

- [ ] Does it do what the ticket says — no silent scope creep, no silently dropped requirements?
- [ ] Tests assert the new behavior, not just execute the new code (assert the failure mode too).
- [ ] Failure paths handled: timeout, empty result, partial write, rollback of multi-step ops.
- [ ] Telemetry: new endpoints/paths emit RED + business events (see operate-and-observe.md).
- [ ] Secrets, PII, and internal errors absent from logs and messages.
- [ ] Flag: risky paths gated; flag name registered in the flag inventory with owner + removal date.
- [ ] Migration: reversible, additive, Ecto/migration mirror consistent where the repo convention requires it.
- [ ] Performance-conscious: no N+1s introduced; new queries covered by existing indexes or a migration adds them.

Style nits are automated (formatter/linter) or they are skipped — human review time goes to logic and design.

> For the full mechanics of the git-driven deploy flow, see **devops-engineer**.

### Definition of done — code level

A ticket is code-complete only when ALL of:

- [ ] Scoped tests green locally before push (never push on red)
- [ ] New behavior covered by at least one test at the correct pyramid layer
- [ ] Telemetry hooks added: the new path emits the metrics/events Operate needs (see operate-and-observe.md)
- [ ] Risky change ships behind a flag, **default off**
- [ ] Migrations reversible (down-migration written or documented manual reversal)
- [ ] Docs/changelog touched if user-visible; README/architecture updated if structural
- [ ] No secrets in code, logs, or fixtures; error messages leak no internals

### Flag management

Flags are lifecycle objects, not attic clutter:

| Field | Example |
|-------|---------|
| name | `billing.new-checkout` |
| owner | @team / @dev |
| created | 2026-09-01 |
| ramp state | off → internal → 5% → 25% → 100% → cleanup |
| removal date | 2026-10-15 (or "permanent kill switch") |

- Every flag gets a **removal date or permanent-kill-switch designation** at creation. Flags without expiry become the codebase's second config language.
- Flag cleanup is a ticket like any other; the flag inventory is swept monthly and stale flags (100% past their ramp window, no kill purpose) get deleted with their dead code paths.

### Flag ramp template

```yaml
# rollout.yaml — attach to the epic; each step holds until success criteria met
feature: billing.new-checkout
ramp:
  - stage: internal        # team + test accounts
    criteria: e2e smoke green; zero SEV alerts in 24h
  - stage: cohort          # invite list / opt-in
    size: 20 users
    criteria: error rate <= baseline; activation >= control; 3 qualitative sessions reviewed
  - stage: percentage
    steps: [5, 25, 50, 100]
    hold: 24h per step
    abort: "error rate > baseline +0.5pp OR p95 latency > baseline +20% for 15m"
rollback: flag to 0% via kill switch; no deploy required
```

## Stage 4: Verify

### Test pyramid ownership

| Layer | What it proves | Owner skill | Volume |
|-------|---------------|-------------|--------|
| Unit | logic correct in isolation | dev (no sibling) | many, ms-fast |
| Integration | modules + DB/queue/cache cooperate | dev | moderate |
| E2E smoke | critical journeys work end-to-end | **ui-test-engineer** | ~5-10 flows |
| E2E full | regression breadth incl. edge browsers | **ui-test-engineer** | full suite, nightly |
| Accessibility/perf | WCAG, Core Web Vitals | **user-experience-engineer**, **web-perf** | audit per release |
| Journey/UX walkthrough | real persona flows find friction tests miss | **site-walkthrough** | per major release |

### Acceptance checks per ticket

Verification is not "tests pass" — it is "the acceptance criteria from Plan are demonstrably met."

1. Restate the ticket's acceptance criteria as a checklist before implementing.
2. For each criterion: automated test, manual verification step, or explicit N/A with reason.
3. Grooming-stage ambiguity discovered here loops back to Plan — do not silently reinterpret requirements to fit the implementation.
4. UI work: verify against the persona and the design spec, not just "it renders." For spec fidelity, see **user-experience-engineer**.
5. Record acceptance evidence in the ticket (test names, screenshots, e2e run links) so release review can audit without re-running.

## Stage 5: Release

### Release strategies

| Strategy | Risk | Infra cost | Feedback speed | When to use |
|----------|------|-----------|----------------|-------------|
| Big-bang (all users now) | high | none | fast but binary | fixes, low-risk changes, tiny user base |
| Staged % rollout (5→25→50→100) | low | low | gradual, measurable | default for user-facing features |
| Cohort / invite list | lowest | low | deep qualitative | major features, paid tiers, unclear UX |
| Dark launch (ship, invisible, compare) | minimal | medium | statistical, pre-exposure | perf validation, new backends, algorithm swaps |

Decision rule: choose by blast radius and reversibility. Data-migrating or protocol-changing releases never go big-bang. Anything not instantly revertible gets staged or cohort.

### Release checklist

Preflight (before tag/sync):

- [ ] Migrations reversible; tested against a prod-shaped copy
- [ ] Flags exist for every risky path; all default OFF (or 0%)
- [ ] Dashboards for the changed endpoints exist and show data
- [ ] Alerts armed for the new failure modes (error rate, latency, saturation)
- [ ] Rollback path exercised at least once (previous image tag known-good)
- [ ] Acceptance evidence recorded on tickets
- [ ] Changelog entry drafted
- [ ] If breaking API/schema change: consumers notified, compat window defined

Postflight (within the watch window):

- [ ] Announce (in-app/changelog/email per launch tier)
- [ ] Publish changelog
- [ ] Watch window active: 30 min minor, 24 h major — golden signals + business KPIs
- [ ] Flag ramp executed per schedule; each step held long enough to measure
- [ ] Close the watch window explicitly (done / rolled back / escalated)

### Rollback + kill-switch doctrine

- **Every flaggable feature has a kill path**: a flag flip reachable in <5 min without a deploy. If you cannot name it, the feature is not ready to ramp.
- **Flip vs roll back decision rule**:

| Situation | Action |
|-----------|--------|
| New feature misbehaves, old paths fine | flip flag OFF (seconds, no deploy) |
| Core path broken by the deploy itself, no flag | roll back image tag (minutes) |
| Data corruption / bad migration | stop migrations, restore per DB runbook, then roll back |
| Downstream consumer broken by API change | enable compat shim if it exists; else roll back |

- Rolling back code but keeping new data is the normal case — design migrations forward-compatible (additive, nullable, expand-then-contract) so old code tolerates new schema.
- Practice the rollback: an untested rollback path is a hypothesis, not a plan. Rehearse on staging per release tier at least.

### Release tiers

| Tier | Contents | Rollout | Watch |
|------|----------|---------|-------|
| Patch | fixes, no schema/flag changes | straight to 100% | 30 min |
| Minor, flag-gated | feature behind flag, ramped internally → cohort → 100% | staged % | 24 h per ramp step |
| Major / new product | alpha cohort first (internal → invite list), hardening cycle, then public launch | cohort → staged | 1 week + incident watch |

Tiering rule: when unsure between two tiers, take the higher-risk tier's process — the cost of over-process is a day; the cost of under-process is an incident.

### Release review meeting (major releases only)

Before a major release ships, walk the checklist with the release artifacts in hand:

1. Every ticket in the epic: acceptance evidence present and current?
2. Known issues list written and published (users forgive known bugs; not surprise ones).
3. Rollback rehearsal result from staging attached.
4. Watch-window schedule and on-call owner named.
5. Launch brief (growth-and-discovery-marketing.md) approved — channels, message, success metric.

## Loop closure

Release is not the end. Postflight observations (alert noise, support tickets, ramp analytics) become input to Learn and new Plan tickets. Any preflight checkbox skipped must be recorded as an explicit risk-acceptance in the release notes — never silently dropped.

> Post-release monitoring doctrine: see **operate-and-observe.md**.
> Growth/launch channels for major releases: see **growth-and-discovery-marketing.md**.
