# Worked Example — TaskFlow: Greenfield Product Through One Full Loop

This example walks a small team-task web app, **TaskFlow**, through one complete
turn of the SDLC loop. Every artifact below is the kind of thing you actually
commit: personas, a loop-ready ticket, a filled release checklist, SLOs, a
triaged survey, an experiment spec, a launch brief, and the four tickets the
cycle itself generates. Follow it chronologically; note how each stage's output
becomes the next stage's input. The final section tabulates **what the loop
caught** — the value is the closing of gaps, not the individual stages.

Skills invoked along the way: `user-experience-engineer` (Discover),
`agentic-project-manager` (Plan), `story-to-release` (Build/Verify/Release),
`kubernetes-engineer` + `signoz-terraform-provider` (Operate),
`market-intelligence` (Learn), `research-and-development` (Experiment),
`marketing` (Grow).

---

## Stage 1 — Discover: Personas and Stories

Two personas from interviews with the founding team's own networks. Canonical
format, one persona per file.

```yaml
# project-management/personas/maya-studio-lead.yaml
persona:
  id: maya-studio-lead
  name: Maya Chen
  role: Freelance design studio lead (3 contractors)
  goals:
    - Keep client work moving without daily standups
    - See at a glance which tasks are blocked or overdue
    - Hand contractors a board they can use without training
  frustrations:
    - Jira/Asana are built for 50-person orgs; setup cost exceeds value
    - "Who owns this?" is the question she answers most often
    - Deadline slippage is discovered at delivery, not at planning
  context_of_use: 10-minute morning check on laptop; contractor updates via phone
  quote: "I don't want a project tool. I want to know what's about to slip."
  success_signal: Catches a slipping task before the client does
```

```yaml
# project-management/personas/devon-contractor.yaml
persona:
  id: devon-contractor
  name: Devon Okafor
  role: Contractor designer working for 3 studios at once
  goals:
    - See only the tasks assigned to him, across studios
    - Flag blockers in one tap, not a form
    - Never be surprised by a due date
  frustrations:
    - Studio tools expect him to learn their workflow each time
    - Comment threads bury the actual ask
  context_of_use: Phone-first, 2-minute sessions, between other work
  quote: "Tell me the one thing you need from me today."
  success_signal: Zero 'status?' pings from Maya in a week
```

Six stories derived from these personas (IDs, one line each):

```text
TF-01  As Maya, I see an at-a-glance board showing owner, due date, and
       blocked state for every task, so I can spot slippage in under a minute.
TF-02  As Devon, I have a filtered "my tasks today" view, so I never scroll
       through work that isn't mine.
TF-03  As Devon, I mark a task blocked with a one-tap reason picker, so
       flagging costs less than a message.
TF-04  As Maya, I get a digest email each morning listing slipped and
       newly-blocked tasks, so the board tells me before I have to look.
TF-05  As Maya, I assign a task to a contractor by email invite, so
       onboarding a contractor takes one action.
TF-06  As either persona, I see a task's history (who changed what, when),
       so "who moved this?" has a self-serve answer.
```

### One story expanded to a loop-ready ticket

Grooming (`agentic-project-manager`) takes TF-03 — highest-value, smallest
surface — and expands it. The rest stay in backlog. What makes this
*loop-ready* is that the ticket carries its telemetry plan, rollout plan, and
kill criteria from birth, so Verify/Operate/Experiment stages inherit them
instead of inventing them later.

```yaml
# project-management/tickets/TF-03-blocked-reason.yaml
ticket: TF-03
title: One-tap blocked reason picker
story: As Devon, I mark a task blocked with a one-tap reason picker, so
  flagging costs less than a message.
persona: devon-contractor
stage: plan
estimate: 3d
acceptance_criteria:
  - Tap-and-hold a task card opens the blocked-reason sheet with options:
    waiting-on-client, blocked-by-dependency, need-info, technical-issue
  - Selecting a reason sets task.status=blocked, stamps reason and timestamp,
    and notifies the assigner within 30s
  - Clearing the block records reason_duration on the history timeline
  - Sheet is usable one-handed on a 375px viewport; all tap targets >= 44px
telemetry_plan:
  events:
    - name: task_block_reason_opened
      props: [task_id, source_view]
    - name: task_block_reason_set
      props: [task_id, reason]
    - name: task_block_cleared
      props: [task_id, duration_hours]
  derived_metrics:
    - block_flag_rate: blocked tasks / active tasks (daily)
    - flag_to_clear_median_hours: median duration_hours within 7d of set
  hypothesis: block_flag_rate rises (people actually flag now) and
    flag_to_clear_median_hours falls below 48h within 3 weeks of GA
rollout_plan:
  flag: taskflow-smart-priorities   # shares the block-sheet's flag family
  stages: [internal_dogfood_1w, 5_percent, 25_percent, 100_percent]
  guard_at_each_stage_48h:
    - task_create_latency_p95 < 400ms
    - block_sheet_error_rate < 1%
kill_criteria:
  - block_sheet_error_rate > 5% at any stage -> revert flag, open incident
  - flag_to_clear_median_hours rises 20%+ vs control after 3 weeks ->
    redesign picker, do not simply extend rollout
```

---

## Stages 3-4 — Build and Verify

Trunk-based: one branch off `main`, reviewed, merged behind the flag.

```text
git checkout -b tf03-block-reason-picker main
# implement, then:
npm run test -- --scope=block-reason    # scoped to impacted tests only
git rebase main && git push origin tf03-block-reason-picker
# PR reviewed -> squash-merge to main (CI builds sha-* image and bumps helm tag)
```

Telemetry hooks land with the feature, not after — the `telemetry_plan` events
are emitted from the same functions the UI calls, so the events and the behavior
cannot drift. The feature flag `taskflow-smart-priorities` ships default **off**;
only dogfood accounts get `10%` via the flag service. Verify adds three Cypress
specs (`ui-test-engineer`): sheet opens from each source view, notification
fires within 30s (asserted against the notification queue fixture), and the
history timeline renders the block duration. All green against the sha- image
on staging before ArgoCD syncs prod.

**Verify gate:** acceptance criteria demoed to the persona stand-in (Maya,
played by the founder), scoped tests green, events visible in staging SigNoz.
Only then does Release start.

---

## Stage 5 — Release: Staged Rollout

Release checklist, filled in as the rollout proceeds:

```yaml
# releases/2026-08-14-tf03-block-reason.md
release: TF-03 block-reason picker
image: sha-9f31c2e
flag: taskflow-smart-priorities
checklist:
  - {item: scoped tests green,               done: true,  when: "08-14 10:20"}
  - {item: telemetry events visible in stage, done: true,  when: "08-14 11:05"}
  - {item: 5% canary,                         done: true,  when: "08-14 14:00",
     gate: "48h: error<1%, latency p95 340ms — PASS"}
  - {item: 25%,                               done: true,  when: "08-16 14:00",
     gate: "48h: error 0.4%, block_flag_rate 0.31 (control 0.12) — PASS"}
  - {item: 100%,                              done: true,  when: "08-18 14:00",
     gate: "flag_to_clear_median 31h < 48h target — PASS"}
rollback: "kill path = flag to 0%; rehearsed in staging; <5 min to execute"
```

Each stage is held for 48h against the guard metrics named in the ticket. The
`block_flag_rate` jump from 0.12 to 0.31 is the *hypothesis confirming* — Devon
personas are actually flagging blocks now, which is the leading indicator the
ticket predicted.

---

## Stage 6 — Operate: SLOs and One Fired Alert

Two SLOs are defined for the block sheet surface (`kubernetes-engineer` +
`signoz-terraform-provider`), wired as code:

```yaml
# observability/slos/taskflow-block-sheet.yaml
slos:
  - name: block-sheet-availability
    sli: 1 - (task_block_sheet_errors / task_block_sheet_opens)
    target: 99.5%
    window: 30d
    alert:
      condition: error_rate > 1% for 15m
      severity: page
      channel: taskflow-oncall
  - name: block-notify-latency
    sli: p95(task_block_set_to_notify_seconds)
    target: < 30s
    window: 7d
    alert:
      condition: p95 > 60s for 30m
      severity: ticket
```

Day 6 of the 5% canary, the availability alert fires:

```text
08-15 09:42  ALERT taskflow-block-sheet-availability: error_rate 4.8% for 15m
             common attr: reason=need-info, browser=Safari iOS 17.5
             trace: POST /api/tasks/:id/block -> 500 (reason enum mismatch:
             client sends "need-info", server enum is "need_info")
```

Root cause: an underscore-vs-hyphen enum mismatch only iOS's serialized payload
shape triggers. **Mitigation is the kill path, not a hotfix race** — flag to 0%
at 09:51 (9 minutes after page), errors cease, incident opened. The enum fix
lands as a small follow-up commit, goes through the same 5%→25%→100% ladder,
and the incident spawns the ticket `TF-INC-114` (schema contract test for
client/server enum parity — see *The loop closes* below). Note what the loop
did here: Operate didn't just absorb the failure, it converted the failure into
a Plan-stage artifact.

---

## Stage 7 — Learn: Survey Verbatims Triaged

Two weeks post-GA, an in-app NPS survey runs. Definition:

```yaml
# feedback/surveys/taskflow-nps-2026-09.yaml
survey: taskflow-nps-2026-09
trigger: 14d after first blocked task cleared
prompt: "How likely are you to recommend TaskFlow to another studio? (0-10)
         What's the one thing we should fix first?"
nps_result: 41   # n=212, response rate 23%
segments:
  maya-studio-lead: nps 48
  devon-contractor: nps 33   # gap itself is a finding
```

The 10 verbatims below get triaged into exactly four routes: **ticket**
(Plan), **experiment** (Experiment stage), **archive-with-reason**, or
**product-conversation** (not actionable yet, keep the thread).

| # | Verbatim (condensed) | Persona | Route | Disposition |
|---|----------------------|---------|-------|-------------|
| 1 | "Love it but digest email is the real hero" | Maya | archive | Validation only — TF-04 already shipping next sprint |
| 2 | "Picker reasons don't match how I actually block" — wants 'waiting-on-teammate' | Devon | ticket | TF-07: extend reason enum + free-text after 2 uses |
| 3 | "Notification sound is too subtle on iOS" | Devon | experiment | EXP-02: notification prominence A/B |
| 4 | "I want to see blocked tasks across ALL my studios" (contractor with 3 accounts) | Devon | product-conversation | Multi-tenancy is roadmap-scale, not loop-scale |
| 5 | "Timeline view is confusing on phone" | Devon | ticket | TF-08: mobile timeline collapse |
| 6 | "Worth it for $8/mo? Maybe. $12, no." | Maya | archive | Pricing tracked by market-intelligence, not this loop |
| 7 | "Blocked task still shows green dot in list view" | Maya | ticket | TF-09: status color inconsistency (bug) |
| 8 | "Digest arrives at 6am, I read mail at 9" | Maya | experiment | EXP-03 folded into digest send-time test |
| 9 | "No idea how to invite someone" (sent by email outside app) | Devon | ticket | TF-10: invite affordance on task card |
| 10 | "Would recommend, but board needs keyboard shortcuts" | Maya | archive-with-reason | n=1 power-user ask; revisit if segment grows |

Three verbatims became experiments, four became tickets, three archived with
reasons recorded — nothing silently dropped, nothing over-promised.

---

## Stage 8 — Experiment: Signup Headline A/B

The Learn-stage gap between personas (Devon 33 vs Maya 48) traces to
activation: contractors who arrive via invite convert worse. Experimentation
starts where the funnel says the leak is — the signup page headline — before
touching the product.

```yaml
# experiments/EXP-01-signup-headline.yaml
experiment: EXP-01
hypothesis: >
  A outcome-focused headline ("Know what's about to slip before it does")
  beats the current feature-focused one ("Simple task boards for small
  teams") on signup conversion, because Maya's persona shops for an
  early-warning system, not a board.
variants:
  control: "Simple task boards for small teams"
  challenger: "Know what's about to slip before it does"
primary_metric: signup_completion_rate
guard_metrics: [page_load_lcp_p75, bounce_rate]
baseline: 0.22
mde: +0.02 absolute
sample_size_per_arm: 2400     # from power calc, alpha=0.05, power=0.8
expected_runtime: 14d at current traffic
stop_rules:
  - guard metric degrades >5% vs control -> stop immediately, keep control
  - challenger trails control by >3pp at midpoint peek -> stop early
  - 14d elapsed without significance -> keep control, record null result
decision_record:
  date: 2026-09-28
  outcome: challenger +3.1pp (p=0.012) — significant, guard metrics flat
  decision: ship challenger as new default
  followups: [test same framing on pricing page, EXP-02 proceeds independently]
```

The stop rules matter more than the hypothesis — a spec without them is an
invitation to peek-and-rationalize. Note the null-result clause: most
experiments fail, and the loop needs archives of *why*, not only wins.

---

## Stage 9 — Grow: Launch Brief and Changelog

Marketing (`marketing`) gets the feature *after* it's proven, which changes the
brief: claims can cite real numbers.

```yaml
# marketing/launches/2026-09-block-reason.yaml
launch: "Block reasons: flag it in one tap"
feature: TF-03 + TF-07 (extended enum from verbatim #2)
audience: maya-studio-lead (primary), devon-contractor (secondary)
proof_points:
  - "Studios using block reasons clear blockers 31h faster, median"
  - "NPS 41 in first 30 days"
channels:
  - changelog + email to existing workspaces
  - one blog post: "The one-tap fix for 'why is this stuck?'"
  - Product Hunt: deferred — wait for TF-04 digest (bigger story for launch)
excluded_claims: no AI/automation claims yet — smart-priorities is flag-gated
```

Changelog entry ships the same day as 100%:

```markdown
## v1.4 — Block reasons (2026-09-18)

Tap and hold any task to flag what's blocking it — waiting on client,
blocked by a dependency, need more info, or a technical issue. Your
assigner is notified instantly, and the task's history shows exactly how
long it was blocked. Studios in our beta clear blockers in a median of
31 hours.
```

---

## The Loop Closes: New Tickets With Provenance

The cycle-end retro turns the loop's own outputs into the next Plan queue.
Four tickets enter backlog, each carrying a provenance tag so the *next* retro
can audit where work comes from:

```yaml
- {id: TF-INC-114, provenance: incident, from: TF-03 rollout alert,
   title: Contract test for client/server enum parity on all PATCH payloads,
   size: 2d}
- {id: TF-11, provenance: feedback, from: survey verbatim #2,
   title: Extend block-reason enum + free-text after two uses, size: 2d}
- {id: TF-12, provenance: feedback, from: survey verbatim #7,
   title: Blocked tasks show green dot in list view (status color bug), size: 0.5d}
- {id: EXP-02, provenance: experiment, from: survey verbatim #3 + activation gap,
   title: Notification prominence A/B for contractor segment, size: 3d incl. spec}
```

Provenance mix is itself a health signal: a backlog that is 100% `incident`
means you're fighting fires; 100% `feedback` means nobody is experimenting;
100% `experiment` means nobody is fixing what users report. Four routes
represented is a balanced loop.

---

## What the Loop Caught

The retrospective value of the full turn — signals that only existed because a
later stage instrumented an earlier one:

| Signal | Caught by | Action | Outcome |
|---|---|---|---|
| iOS enum mismatch → 500s at 4.8% err | Operate (SLO alert) at 5% canary | Kill path in 9 min; incident → contract-test ticket | 0% of real users saw the bug; TF-INC-114 prevents the class |
| block_flag_rate 0.12→0.31 | Release gate (guard metric) | Confirmed hypothesis, unlocked 25%→100% | Feature validated with leading indicator, not vibes |
| Contractor NPS 33 vs Maya 48 | Learn (segmented survey) | Routed to activation funnel → EXP-01 framing test | Headline +3.1pp signup conversion |
| "reasons don't match how I block" | Learn (verbatim triage) | Ticket TF-11, shipped in next cycle | Reason taxonomy fits actual usage |
| "digest is the real hero" | Learn (archive, not ticket) | Prioritized TF-04 in Plan instead | Avoided building what was already queued |
| Kill criteria pre-agreed in ticket | Plan (ticket yaml) | 9-minute mitigation, no debate mid-incident | On-call acted without an escalation meeting |

The greenfield loop's signature lesson: **the expensive stages (Operate,
Learn) pay for the cheap ones (Plan) — but only if the ticket was written
loop-ready**, with telemetry, rollout, and kill criteria attached before a
line of code existed.
