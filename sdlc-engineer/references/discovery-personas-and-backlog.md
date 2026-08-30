# Discovery, Personas, and the Backlog

Stages 1-2 of the loop: turning "who is this for" into loop-ready tickets.

> Deep persona craft, story formats, and design research: **user-experience-engineer**.
> Story → implementation readiness and DoD: **story-to-release**.
> Backlog as a multi-agent DAG: **agentic-project-manager**.

---

## Persona Authoring

One persona per file. Keep it to one screen — a persona nobody rereads is
decoration. Defer depth (research method, journey maps, empathy canvases) to
**user-experience-engineer**; the orchestrator needs the decision-grade minimum.

File layout: `project-management/personas/<name>.md`

```markdown
# Persona: Solo Dev Dana

## Identity
- Role / context: indie developer, ships side projects on weekends
- Segment: self-serve, price-sensitive
- Environment: macOS + CLI-first, low tolerance for setup friction

## Goals
1. Ship a working prototype in one evening
2. Avoid infra yak-shaving

## Pains
- OAuth setup takes longer than the feature itself
- Docs assume a team, not a soloist

## Tech Comfort
- Expert in her stack; zero patience elsewhere. Punish clever defaults.

## Success Signal
- "First deploy in under 10 minutes, no docs open"
- Observable proxy: time-from-signup-to-first-successful-action < 10 min
```

Rules:

- **Every persona needs an observable success signal.** If you cannot measure
  it, it is a wish, not a signal. This is the hook that ties Discover → Operate.
- Personas cite sources: interviews, support tickets, analytics cohorts, or
  explicit assumptions (tag them `[assumed]` — they are experiment candidates).
- Refresh quarterly or when Learn produces contradictory evidence.
- 3-5 personas per product. More means segments, not personas.

---

## User Story Authoring

Format: `As <persona>, I want <capability>, so that <outcome tied to their
success signal>.`

INVEST check (each letter must survive scrutiny):

| Letter | Test | Common failure |
|--------|------|----------------|
| **I** Independent | Does not require another story to ship first | "Phase 2 of the wizard" without phase 1 value |
| **N** Negotiable | Implementation approach is open | Story prescribes the UI layout |
| **V** Valuable | Traces to a persona goal + success signal | "Refactor for cleanliness" (that's a tech-debt ticket, tagged as such) |
| **E** Estimable | Team could size it from the description | "Improve search" |
| **S** Small | Fits in one branch/PR cycle | Multi-week epics in disguise |
| **T** Testable | Acceptance criteria can be checked mechanically or by scripted walkthrough | "Make it feel faster" |

Fail INVEST? Either split, merge, or reclassify (epic / spike / tech debt).
Do not groom a broken story into the backlog.

---

## Story → PRD → Ticket Decomposition

Decision rule:

```
Story is INVEST + one persona + one surface + no data-model change
  → direct ticket (most stories; the fast path)

Story spans multiple releases, changes data models or pricing,
or has genuine design unknowns
  → write a PRD, then split it into tickets

Story is really a question ("can we even do X?")
  → spike / prototype (rapid-prototype), not a ticket
```

PRD minimum (one page; full product docs are a different artifact):
problem + persona + success metric + guardrail metrics + scope in/out +
rollout sketch. If the PRD is over 2 pages, it is hiding unresolved decisions.

**What makes a ticket loop-ready**: acceptance criteria alone make a ticket
*buildable*. Telemetry plan, rollout plan, and kill criteria make it *loop-
ready* — they are what lets the release feed Learn and the loop continue. A
ticket missing any of the last three is not done being planned; it is merely
buildable.

---

## Loop-Ready Ticket Template

```yaml
ticket:
  id: TRK-142
  title: Add export-to-CSV on results table
  persona: solo-dev-dana            # must match a persona file
  provenance: user-feedback         # user-feedback | incident | experiment | marketing | tech-debt | roadmap
  provenance_ref: "FB-88, FB-91 (3 users, plan=pro)"   # deduped source items
  story: >
    As Solo Dev Dana, I want to export my results table to CSV,
    so that I can reuse my data in spreadsheet tools I already rely on.

  acceptance_criteria:
    - "Export button renders on results table for all authenticated plans"
    - "Exported CSV matches current filter + sort state"
    - "Export of 10k rows completes < 5s (p95)"

  telemetry_plan:
    events:
      - name: export_clicked
        props: [plan, row_count, format]
      - name: export_completed
        props: [duration_ms, row_count, success]
    dashboard: "exports-funnel"          # SigNoz dashboard id/name
    success_metric: "export_completed / export_clicked > 0.9 within 2 weeks"

  rollout_plan:
    strategy: flag                       # direct | flag | staged-alpha | staged-beta
    flag: export_csv
    stages: [internal 1d, 10% 3d, 50% 3d, 100%]
    owner: "@dana-team"

  kill_criteria:
    - "export error rate > 2% over any 24h window → flag off, incident"
    - "adoption < 1% of WAU after 3 weeks at 100% → archive + close-loop note"

  score:
    impact: 3        # 1-5: reach × depth of pain
    confidence: 4    # 1-5: evidence quality behind provenance
    effort: 2        # 1-5: rough t-shirt; lower = cheaper
    priority: impact * confidence / effort    # = 6.0
```

---

## Grooming Ceremony

Cadence: weekly, before signal triage (triage output enters the same backlog).
Cap at 60 minutes; anything unresolved dies or becomes a spike.

Order of operations:

1. **Ingest** — new items from all sources (below), each with provenance.
2. **Dedupe** — merge overlapping feedback items; keep counts.
3. **Classify** — story / ticket / spike / tech debt / marketing insight.
4. **Score** — impact × confidence ÷ effort for every new item; re-score
   anything whose provenance evidence changed this week.
5. **Sequence** — order the top of the backlog; the rest stays unscored-pile,
   not a fake-precise ranking.
6. **Enforce WIP limits** — see below.

Scoring rubric:

| Dimension | 1 | 3 | 5 |
|-----------|---|---|---|
| Impact | 1 user, cosmetic | Segment-level friction | Blocks a persona success signal |
| Confidence | Single anecdote | Multiple consistent sources | Measured data (telemetry, experiment) |
| Effort | Weeks+ | Days | Hours |

Priority = impact × confidence ÷ effort. Ties break toward higher confidence —
cheap validation beats expensive bets at equal EV.

**WIP limits** (the point of grooming is to protect these):

```yaml
wip_limits:
  in_progress_tickets_per_track: 2     # more = nothing finishes
  prds_being_written: 1                # PRDs are WIP too
  experiments_running: 3               # beyond this, decisions stop happening
  escalation: "WIP breach at weekly grooming → stop-start rule: nothing new enters until something exits"
```

---

## Sources of Work (with Provenance Tags)

Every backlog entry records where it came from. Provenance drives later
confidence scoring and makes prioritization defensible.

| Source | Provenance tag | Enters via | Typical confidence |
|--------|---------------|------------|-------------------|
| User feedback (forms, support, reviews, community) | `user-feedback` | Weekly triage, deduped + quantified — see **feedback-systems** | 2-4 depending on volume × segment |
| Incidents / alerts | `incident` | Retro follow-up tickets — every retro asks "is there a feature fix hiding in this bug?" | 4-5 (measured) |
| Experiments | `experiment` | Decision records: ship → cleanup tickets; iterate → follow-up; kill → archive note — see **experimentation** | 5 (measured, by construction) |
| Marketing / growth signals | `marketing` | Campaign reviews, SEO query data, conversion funnels — see **marketing**, **seo-guru**, **conversion-engineer** | 2-4 |
| Tech debt | `tech-debt` | Retro pain notes, build-time regressions, dependency drift | 3-5 (often directly measurable) |
| Roadmap bets | `roadmap` | Quarterly planning; explicitly lower confidence until evidence arrives | 1-2 initially |
| Market intelligence | `roadmap` (sub: market) | Competitor moves, niche validation — see **market-intelligence** | 2-3 |

Ingestion rules:

- No item enters the backlog without a provenance tag. Untagged = it dies in
  grooming.
- `user-feedback` items carry their dedupe count; the count is the frequency
  input to triage quantification.
- `incident`-sourced items link the incident record; retro-adjacent, so they
  arrive pre-triaged.
- `roadmap` bets must name what evidence would raise their confidence — that
  evidence hunt is itself a spike candidate.

---

## Anti-Patterns

| Anti-pattern | Symptom | Fix |
|--------------|---------|-----|
| Persona theater | Beautiful persona decks nobody references in tickets | Enforce persona field on every ticket; rewrite thin personas to one screen |
| PRD worship | Every story gets a PRD; planning is the bottleneck | Default to direct tickets; PRD only per the decision rule |
| Buildable ≠ loop-ready | Tickets ship with no telemetry plan; Learn stage starves | G2 gate rejects tickets missing telemetry/rollout/kill |
| Zombie backlog | 400 items, nothing pruned, top-10 re-litigated weekly | Archive-by-default after 2 quarters unscored; resurrecting costs one line of justification |
| Scoring theater | Everything scores 3×3÷3 | Anchor the rubric with 2-3 real past examples; audit scores monthly |
| WIP infinity | 12 in-progress tickets, 0 finished | WIP limits + stop-start rule; the limit is the feature, not the count |
