# The Improvement Loop

The SDLC as a closed loop, not a pipeline. Value ships, telemetry comes back,
telemetry becomes tickets, tickets become releases. The orchestrator's job is to
keep the loop spinning without stalls (no releases) or leaks (signals that die in
a channel nobody owns).

> This file is the loop model. Discovery/backlog mechanics: **discovery-personas-and-backlog**.
> Human feedback capture: **feedback-systems**. Controlled experiments: **experimentation**.

---

## The 8 Stages

| # | Stage | Goal | Key Artifacts | Owning Skill / Reference | Exit Gate |
|---|-------|------|---------------|--------------------------|-----------|
| 1 | Discover | Know who you build for and what they need | Persona files, user stories, market notes | **user-experience-engineer** (personas), **market-intelligence** (market), **site-walkthrough** (behavioral evidence) | Personas exist and are cited by stories; top pain ranked |
| 2 | Plan | Turn demand into a prioritized, loop-ready backlog | Scored backlog, PRDs, tickets w/ telemetry + rollout + kill criteria | **agentic-project-manager**, **story-to-release** (readiness) | Ticket has acceptance criteria AND telemetry plan AND kill criteria |
| 3 | Build | Implement the ticket | Branch, PR, passing CI | **story-to-release** (impl + DoD) | CI green, acceptance checks pass, code review done |
| 4 | Verify | Prove it works for the user, not just the machine | E2E suite results, a11y/perf checks, staging smoke | **ui-test-engineer** (E2E), **site-walkthrough** (journey), **user-experience-engineer** (usability) | Smoke + targeted E2E pass on the release candidate |
| 5 | Release | Ship safely behind flags with a rollback path | Release notes, feature flag state, deployment record | **story-to-release** (rollout), **devops-engineer** (pipeline), **kubernetes-engineer** (runtime) | Deployed + flag available + kill switch verified |
| 6 | Operate | Keep it healthy in production | Dashboards, alerts, incident notes | **signoz-terraform-provider** (dashboards/alerts), **kubernetes-engineer** | SLO dashboard live for the new surface; alert routed |
| 7 | Learn | Convert telemetry + feedback into decisions | Feedback items, metric reviews, experiment readouts | **feedback-systems** (this skill's references), **research-and-development** (method) | Every signal triaged: ticket, hypothesis, or archived-with-reason |
| 8 | Grow | Bring demand to the loop | Campaign results, SEO wins, conversion data | **marketing**, **seo-guru**, **content-publishing**, **conversion-engineer** | Channel metrics flowing back into Operate/Learn dashboards |

Stages 7-8 feed stage 2. The loop is: `1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 2 → …`
Discovery (1) is not a phase you do once — it re-runs whenever Learn or Grow
produces a new persona insight or audience signal.

---

## Loop Invariants

Break any of these and the loop degrades into a one-way conveyor belt:

1. **Every release produces telemetry.** A shipped change with no dashboard,
   flag, or event attached is invisible. If you cannot observe it, you did not
   ship it — you guessed.
2. **Every telemetry signal has a triage home.** Each alert, feedback item, and
   metric anomaly maps to a named owner and a queue (ticket tracker, experiment
   backlog, marketing insights). No orphan channels.
3. **Every learning becomes a ticket or an explicit kill decision.** Insights
   either turn into backlog work or a documented "we are not doing this, because
   X." The failure mode is the third option: insights that just accumulate.
4. **Every experiment ends in a decision record.** Ship / iterate / kill — with
   evidence links. No experiment that "ran out of steam" without a verdict.
5. **Every release has a kill switch.** Flag-gated or revertable. If neither,
   the release gate does not open.
6. **Backlog provenance is recorded.** Every ticket traces to a source: user
   feedback, incident, experiment, marketing signal, or tech debt. Provenance is
   what makes later prioritization defensible.

---

## Stage Gates (Definitions of Done)

| Gate | Name | DoD Checklist |
|------|------|---------------|
| G1 | Discovery complete | Personas current (< 1 quarter old) · top-3 pains written · stories pass INVEST · work sourced from ≥ 2 channels |
| G2 | Ticket ready | Acceptance criteria testable · telemetry plan names metric + dashboard · rollout plan has stages · kill criteria falsifiable · impact×confidence×effort scored |
| G3 | Build done | CI green · acceptance checks pass · no new critical lint/type debt · PR reviewed · flag stub exists if rollout is staged |
| G4 | Verified | Staging smoke pass · targeted E2E pass · a11y baseline for new UI · perf budget not blown · journey walkthrough for new flows |
| G5 | Released | sha-tagged image pushed by CI (never hand-bumped) · ArgoCD synced · release notes published · flag at target rollout % · rollback tested or trivially provable |
| G6 | Observed | Dashboard covers new surface · alert thresholds set · on-call/owner knows · first 24-48h reviewed |
| G7 | Learned | All signals triaged · retro held (or skipped with reason) · metric deltas annotated · learnings written as tickets or kill decisions |
| G8 | Grown | Campaign assets published · channel metrics in dashboards · conversion data attributed to the release where applicable |

---

## Artifact Flow DAG

How one unit of value moves through the loop. Every artifact has a downstream
consumer; an artifact nobody consumes is waste.

```mermaid
flowchart LR
    P[Persona file] --> S[User story]
    S --> R[PRD]
    S --> T[Ticket]
    R --> T
    T --> B[Branch / PR]
    B --> REL[Release]
    REL --> D[Dashboard / telemetry]
    REL --> F[Feedback items]
    F --> T
    D --> T
    T --> X[Experiment spec]
    X --> D
    X -->|decision record| T
```

Rules that keep the DAG honest:

- **Persona → story**: every story cites at least one persona. An orphan story
  is a feature looking for a user.
- **Story → PRD is conditional** (see decomposition rules in
  **discovery-personas-and-backlog**). Most stories go straight to tickets.
- **Ticket → branch**: one ticket, one branch, one PR. Squash scope creep into
  follow-up tickets, not the same branch.
- **Release → dashboard**: the dashboard predates or ships with the release,
  never after the first alert fires.
- **Feedback → ticket**: verbatims get quantified (frequency × severity ×
  segment) before they enter the backlog; one loud user is not a priority.

---

## Worked Trace: One Unit Through the Loop

A concrete pass, to calibrate what "loop-ready" looks like end to end:

```yaml
trace:
  - stage: discover
    artifact: "persona solo-dev-dana.md (success signal: first success < 10 min)"
  - stage: plan
    artifact: "TRK-142 export-to-CSV — telemetry/rollout/kill present, score 3x4/2=6.0"
    gate: G2
  - stage: build
    artifact: "branch trk-142-csv-export, PR merged, CI green"
    gate: G3
  - stage: verify
    artifact: "staging smoke + E2E export.spec.js pass; journey walkthrough done"
    gate: G4
  - stage: release
    artifact: "sha-a1b2c3d via GHA -> ArgoCD synced; flag export_csv @ 10%; release notes"
    gate: G5
  - stage: operate
    artifact: "dashboard exports-funnel live; alert on export error_rate > 2%"
    gate: G6
  - stage: learn
    artifact: "24-48h review: completion 91%; retro follow-up TRK-150 (progress bar)"
    gate: G7
  - stage: grow
    artifact: "changelog entry + in-app announcement; conversion data attributed"
    gate: G8
  - loop: "retro follow-up TRK-150 enters next grooming with provenance: incident-adjacent retro"
```

Notice the properties that make this a loop, not a pipeline: the release
produced telemetry before it produced applause; the retro produced a ticket,
not a sentiment; the ticket that re-entered the backlog carried provenance.

---

## Loop Cadences

| Cadence | Ritual | Inputs | Outputs | Timebox |
|---------|--------|--------|---------|---------|
| Per release | Post-release review | Deploy record, 24-48h telemetry, flags | Retro notes, follow-up tickets, retro-skip reason if none | 30 min |
| Weekly | Signal triage | Feedback queue, alerts, anomaly reports | Routed items: tickets / hypotheses / archives | 45 min |
| Monthly | Metric review | KPI dashboards, cohort trends, guardrail health | Themed insights, backlog re-scoring, kill decisions | 60 min |
| Quarterly | Roadmap refresh | Everything above, market intelligence, growth results | Updated personas, re-ranked roadmap, sunsets announced | half day |

Cadence discipline beats intensity. A skipped triage week doubles the next
week's queue; two skipped weeks and signals start dying (violates invariant 2).

---

## Loop Maturity Levels

Score each stage independently; the loop runs at its weakest stage.

| Level | Name | You are here if… | Smallest upgrade step |
|-------|------|------------------|----------------------|
| L0 | Ad-hoc | Work starts from vibes; no personas; releases are hand-run; no dashboards | Write one persona + one dashboard for the most-used flow |
| L1 | Instrumented | Telemetry exists on main flows; releases git-driven; feedback arrives ad hoc | Add a triage queue with an owner per channel |
| L2 | Gated | Stage gates enforced (G1-G8); every ticket carries telemetry/rollout/kill; alerts routed | Add per-release retros with follow-up tickets |
| L3 | Experimenting | Regular experiments with decision records; guardrail metrics defined pre-launch; feedback SLAs met | Run 2+ experiments per quarter to decision; start bandits where traffic is scarce |
| L4 | Self-optimizing | Roadmap prioritization is data-weighted; experiments feed tickets automatically; loop cadences never slip; kill decisions are routine, not political | Automate triage routing; measure the loop itself (cycle time, signal-to-ticket rate) |

Assessment checklist per level (score honestly, target the weakest stage first):

```yaml
loop_maturity:
  discover: L1   # personas exist but not cited by stories
  plan: L2       # tickets loop-ready, scoring in place
  build: L2      # CI green gates enforced
  verify: L1     # E2E exists, no journey walkthroughs
  release: L2    # git-driven, flags on risky changes
  operate: L1    # dashboards exist, alert routing partial
  learn: L0      # feedback collected, never triaged   <-- weakest
  grow: L1       # campaigns run, no attribution loop
# Rule: invest in the lowest level first; a loop spins at its weakest link.
```

---

## Anti-Patterns

| Anti-pattern | Symptom | Fix |
|--------------|---------|-----|
| **Vanity metrics** | Dashboards only show counts that always go up (signups, page views) with no tie to retention or revenue | Every KPI pairs with a counter-metric (signups ↔ activation rate; views ↔ depth) |
| **Feedback black hole** | Users submit; nothing changes; nobody is told | Enforce feedback SLAs + close-the-loop replies (**feedback-systems**) |
| **Releasing without a kill switch** | "It's a small change, we'll revert if needed" — then the revert needs a release | Kill switch is a G5 gate, non-negotiable |
| **Experiment zombies** | Flags at 50% for months; nobody remembers the hypothesis | Flag expiry dates in the experiment spec; zombie sweep at monthly review |
| **Pipeline not loop** | Ship → silence → next feature, forever | Audit invariants 1-3; the gap is usually Learn (triage queue missing) |
| **Retro skip spiral** | "Too busy to retro" every release | Timebox to 30 min; skipping requires a written reason that the monthly review can challenge |
| **Priorities by loudest voice** | Backlog reorders after every executive comment | Impact×confidence×effort scoring + recorded provenance make reordering a discussion about data |
| **Orphan channels** | Support inbox, Discord, and app reviews each have partial views nobody reconciles | One dedup + tag pass in weekly triage; channel inventory in **feedback-systems** |

---

## Cross-References

- Stage mechanics by stage: **discovery-personas-and-backlog** (1-2), **feedback-systems** (7), **experimentation** (7→2 bridge)
- Build/verify/release depth: **story-to-release**, **ui-test-engineer**, **devops-engineer**, **kubernetes-engineer**
- Observability IaC: **signoz-terraform-provider**
- Growth-side loops: **marketing**, **seo-guru**, **conversion-engineer**, **content-publishing**
- Multi-agent delivery planning: **agentic-project-manager**
