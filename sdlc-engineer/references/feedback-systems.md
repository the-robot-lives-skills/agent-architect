# Feedback Systems

The human half of the Learn stage. No sibling skill owns this — this file is
canonical for feedback capture, triage, and synthesis.

> Signal triage enters the backlog via **discovery-personas-and-backlog** (provenance
> tags, scoring). Controlled validation of a feedback-driven hypothesis: **experimentation**
> and **research-and-development**. Behavioral evidence from live journeys: **site-walkthrough**.

---

## Feedback Channel Inventory

Pick channels by the decision you need to feed, not by what is trendy.

| Channel | Cost to run | Signal quality | Volume | Best for |
|---------|-------------|----------------|--------|----------|
| In-app feedback form (contextual) | Low | High — attached to the exact surface | Medium | Surfacing UX friction at the moment it happens |
| Support inbox / ticket system | Medium | High — users describe real blockers in detail | Medium | Bug discovery, workflow gaps, tone of pain |
| App-store reviews | Zero | Low-medium — noisy, but segment + version data come free | High (consumer apps) | Release-level sentiment, store-ranking feedback |
| Community / Discord | Medium | High for power users; biased toward enthusiasts | Medium | Feature direction, power-user workflows, early warnings |
| Session recordings / replays | Medium (tooling) | High — shows what users do, not what they say | Low sample | Validating reported friction; finding unreported confusion |
| NPS survey (relationship) | Low | Medium — directional only | Low | Quarterly trajectory, churn-risk segments |
| CSAT survey (transactional) | Low | High right after the event | Medium | Rating specific flows, releases, support interactions |
| CES survey (effort) | Low | High for workflow products | Medium | Finding high-friction flows worth rebuilding |
| Exit / cancellation survey | Low | Very high — churn reasons are gold | Low | Pricing, missing features, onboarding failures |
| Interviews (5-user) | High (time) | Very high — why behind the what | Very low | Persona refresh, deep workflow understanding |

Rules of thumb:

- Minimum viable set for most products: **in-app form + support inbox + exit
  survey**. Add NPS/CSAT/CES only when you will actually act on them quarterly.
- Every channel must appear in the weekly triage inventory. An unwatched channel
  is a feedback black hole (loop invariant 2).
- Segment everything: plan tier, persona, signup cohort, platform. Verbatims
  without segments cannot be prioritized (see anti-patterns).

---

## Survey Design Rules

1. **≤ 5 questions.** Every extra question halves completion and biases the
   sample toward the invested (i.e., unrepresentative).
2. **Exactly one free-text question** — usually "what almost stopped you?" or
   "what's the one thing you'd change?" Free-text is where verbatims come from;
   scale questions are where trend lines come from. You need both, in that order
   of scarcity.
3. **Ask the job-to-be-done**, not the feature: "What were you trying to do
   when you got stuck?" beats "Did you like the export feature?"
4. **No leading questions.** "How much do you love the new dashboard?" is
   marketing, not measurement. Neutral: "How well does the new dashboard fit
   your workflow? (Not at all / Slightly / Moderately / Very / Perfectly)"
5. **Never survey before you can act.** A survey whose results have no routing
   destination is survey spam in slow motion.

Sample survey config:

```yaml
survey:
  id: export-flow-csat
  type: csat                     # csat | nps | ces | exit | research
  trigger:
    event: export_completed      # transactional: fires on the action
    delay_seconds: 30
    frequency_cap: once_per_user_per_90d
  questions:
    - id: q1
      type: scale_1_5
      text: "How easy was it to export your data?"
      metric: ces
    - id: q2
      type: single_choice
      text: "What did you do with the exported file?"
      options: [spreadsheet, backup, share-with-team, other]
    - id: q3
      type: free_text
      text: "What almost stopped you from completing the export?"
      required: false
  segmentation: [plan, persona, cohort_month]
  routing:                       # answers become triage input automatically
    q1_score_lte_2: ticket       # low effort scores → friction ticket
    q2_spreadsheet: tag:job Spreadsheet analysis
    q3_any: verbatim_queue
```

---

## NPS vs CSAT vs CES

| | NPS | CSAT | CES |
|---|-----|------|-----|
| Question | "How likely to recommend? (0-10)" | "How satisfied? (1-5)" | "How easy? (1-7 or 1-5)" |
| Measures | Loyalty trajectory, word-of-mouth potential | Moment-in-time satisfaction | Friction in a specific task |
| Cadence | Quarterly, relationship-level | Per-transaction or per-release | Per-workflow |
| Acts on | Churn-risk segments, positioning | Specific flows, releases, support | Which workflows to simplify |
| Warning | Directional only; never a target — Goodhart's law applies instantly | Inflates if triggered only on successes | The best predictor of retention for tools/workflows |

Decision: **are you measuring the relationship (NPS), the moment (CSAT), or the
task (CES)?** Workflow-heavy products should weight CES; consumer brands weight
NPS; everything gets CSAT at release boundaries. Never run all three everywhere —
each is a channel with a triage cost.

---

## Feedback Triage Pipeline

```
capture → dedupe → tag → quantify → route
```

| Step | What happens | Output |
|------|--------------|--------|
| 1. Capture | All channels land in one queue with segment metadata + channel + timestamp | Raw feedback items |
| 2. Dedupe | Merge items describing the same underlying issue; keep counts and all verbatims; link merged ids | Deduped items with `frequency` |
| 3. Tag | Classify each item | Tag: `bug` / `ux` / `pricing` / `missing-feature` / `delight` |
| 4. Quantify | Score: frequency × severity × segment-weight | Priority score per item |
| 5. Route | Send to its destination with provenance | Ticket / experiment hypothesis / marketing insight / archive |

Tag definitions and default routing:

| Tag | Means | Default route |
|-----|-------|---------------|
| `bug` | Product does not work as intended | Ticket (P1-P3 by severity); link incident if user-visible outage |
| `ux` | Works, but fights the user | Ticket or friction experiment; CES-adjacent |
| `pricing` | Objection to cost/plan structure | Marketing insight + pricing review (quarterly); rarely a direct ticket |
| `missing-feature` | Gap vs the job-to-be-done | Backlog with provenance `user-feedback`; may spawn experiment hypothesis if adoption is uncertain |
| `delight` | Praise / unexpected value | Marketing insight (testimonials, positioning evidence); also feeds persona success-signal validation |

Quantification (step 4) — the anti-anecdote step:

```yaml
quantify:
  frequency: deduped_count          # users, not mentions
  severity: 1-5                     # blocked=5, workaround-exists=3, annoyance=1
  segment_weight: 1-5               # per your personas: target-segment users weigh more
  priority: frequency * severity * segment_weight
  threshold: "score >= 12 enters top-of-backlog review; below waits for corroboration"
```

Routing destinations (each has a named owner — no owner, no route):

- **Ticket** → backlog, provenance `user-feedback`, with dedupe refs.
- **Experiment hypothesis** → when the fix is uncertain (would users use it?
  which design?) — format per **experimentation**.
- **Marketing insight** → positioning evidence, testimonial candidates,
  messaging validation — per **marketing**.
- **Archive with reason** → "declined: conflicts with persona X's success
  signal", "duplicate of TRK-142", "out of scope: enterprise-only ask". Archived
  items are searchable; archive ≠ delete.

---

## Synthesis Cadence

| Cadence | Ritual | Inputs | Outputs |
|---------|--------|--------|---------|
| Weekly (45 min) | Triage: steps 1-5 above on the week's intake | New raw items, open verbatim queue | Routed items; SLA acknowledgements sent |
| Monthly (60 min) | Themed review: cluster the quarter's items by theme; read theme trends, not item counts | Tagged items, NPS/CSAT/CES trends | Themed insights → backlog re-scoring or roadmap bets; survey adjustments |
| Quarterly | Feed into roadmap refresh (loop cadence table) | All of the above + metric review | Persona updates, sunsets, big bets |

Monthly themes to check explicitly: is any tag growing week-over-week? Is one
segment's severity creeping up? Is a CES score flat while usage grows (silent
resignation)? Theme-level reading is what turns feedback from a queue into
strategy.

---

## Turning Verbatims Into Tickets

A verbatim is evidence, not a requirement. The ticket translates it.

```markdown
# Ticket: Results table pagination loses filter state

**Provenance**: user-feedback · FB-104, FB-118, FB-121 (3 users, all pro plan,
all in first 2 weeks) · captured 2026-08-14 → 2026-08-28

**Verbatims** (verbatim, not paraphrase):
> "Sorted by date, clicked page 2, sort reset. Had to redo it every page." — FB-104
> "Filters vanish when I paginate. I thought the product forgot my settings." — FB-118

**Translation** (what we will actually build — verbatims constrain, not define):
Preserve active filter + sort state across pagination. Scope: results table only.

**Acceptance criteria**: [per ticket template — telemetry_plan, rollout_plan,
kill_criteria all present — see discovery-personas-and-backlog]
```

Rules: verbatims quoted verbatim (paraphrase destroys signal); at least 2
independent items before a UX verbatim becomes a ticket unless severity = 5;
the translation section is mandatory — it is where anecdote becomes requirement.

---

## Feedback SLAs

| SLA | Target | Mechanism |
|-----|--------|-----------|
| Acknowledge reporter | < 48h | Automated ack on submission + human reply for tagged `bug` severity ≥ 3 |
| First triage | < 7 days from capture | Weekly triage cadence; items older than 7d escalate at next session |
| Close the loop on shipped fixes | Same day as release | Notify every reporter of a shipped fix ("you asked, we shipped") — highest-retention message in product |
| Close the loop on declines | < 30 days | Archive note → personal reply when the reporter is reachable |
| Survey results published internally | < 1 week from close | Monthly review packet |

Close-the-loop replies are not courtesy — they are the mechanism that keeps
channels alive. Users who see their feedback shipped become the highest-quality
reporters you have.

---

## Anti-Patterns

| Anti-pattern | Symptom | Fix |
|--------------|---------|-----|
| Survey spam | Quarterly 15-question surveys nobody finishes | ≤ 5 questions, frequency caps, act visibly or stop surveying |
| Only collecting praise | Testimonial wall, zero friction data; CES always high | Make friction reporting one tap from every surface; track complaint rate as a health metric, not a failure |
| Feedback without segments | "Users want dark mode" — which users? churning or retained? | Segmentation is mandatory at capture; unsegmented items cap at severity 3 |
| Triage theater | Items tagged and scored forever, never routed | Every item leaves triage with a destination and owner; queue age > 14d is the metric to watch |
| Loudest-voice bias | One enterprise prospect's asks dominate the backlog | frequency × severity × segment_weight; single-reporter items need corroboration or severity 5 |
| Verbatim paraphrase | Tickets say "users found export confusing" with no quotes | Quote verbatim; the exact words carry the diagnosis |
| NPS as a KPI | Teams gaming the referral question | NPS is directional input to quarterly review; never a target or compensation metric |
