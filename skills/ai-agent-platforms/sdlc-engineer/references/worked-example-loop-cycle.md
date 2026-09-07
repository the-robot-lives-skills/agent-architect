# Worked Example — One Improvement Cycle on an Existing Product

**CartHaus**, a mature e-commerce checkout (18 months live, ~40k checkouts/week,
full telemetry, two prior NPS waves, an experiment archive). This is the
mid-life loop: nobody is writing personas from scratch and nobody is choosing
what to build from a blank page. The cycle starts from a **signal** — a metric
moving — and everything downstream is segmentation, hypothesis discipline, and
the hard work of *stopping* things. Where the greenfield loop's risk is
building without evidence, the mature loop's risk is **running forever without
deciding**: experiments that never conclude, rollouts that never finish,
feedback that never becomes tickets.

Skills invoked: `market-intelligence` (metric review),
`research-and-development` (experiment design), `user-experience-engineer`
(alpha cohort), `story-to-release` (staged release), `agentic-project-manager`
(retro and tickets).

---

## Stage 0 — Monthly Metric Review: The Signal

The loop's entry point is not an idea, it's the monthly review deck. One line
breaks the trend:

```yaml
# analytics/reviews/2026-09-monthly.md (excerpt)
product: CartHaus
month: 2026-09
headline_metrics:
  checkout_conversion: 61.2%   # was 66.5% in June — down 8% QoQ
  cart_abandonment: 38.8%
  avg_order_value: $74.10      # flat — basket size is NOT the problem
  activation: 71.4%            # down 8% QoQ (was 77.6%)
  p95_checkout_latency: 1.9s   # flat — infra is NOT the problem
flagged: activation
owner: growth-loop
```

**First discipline: rule things out before hypothesizing.** AOV flat rules out
basket-mix drift; latency flat rules out performance regression. The metric
review ends with one flagged number and one open question, not five.

---

## Hypothesis Formation: Segment the Funnel First

The instinct is to propose a fix. The discipline is to segment until the
aggregate stops explaining anything. Activation here = *new visitor reaches
order confirmation within session*. Splitting by acquisition channel and
device:

| Segment | June activation | Sept activation | Δ | Share of new traffic |
|---|---|---|---|---|
| Mobile — paid social | 74% | 61% | **-13pp** | 34% |
| Mobile — organic/search | 72% | 70% | -2pp | 41% |
| Desktop — all | 84% | 83% | -1pp | 25% |

The 8% aggregate is **one segment**: mobile paid-social. A creative partner
changed ad formats in July (new "story-style" ads land users deeper in the
funnel, straight on `/checkout`, skipping the cart page). Funnel step analysis
for that segment:

```text
land /checkout (new format) -> address step:   88% proceed
address -> payment:        71% proceed   <- leak (was 82%)
payment -> confirm:        83% proceed
```

Hypothesis, written before any fix is designed:

```yaml
# experiments/HYP-2026-31-checkout-layout.yaml
hypothesis_id: HYP-2026-31
observation: Mobile paid-social activation -13pp since July; leak is the
  address→payment step; traffic arrives pre-checked-out from story ads.
hypothesis: >
  For ad-arrival users, the multi-step address→payment sequence drops context
  (offer, item, total) between steps. A single-screen express layout that
  keeps order summary persistent will recover >= half of the 11pp step drop.
target_segment: mobile_traffic_source=paid-social
falsifier: express layout shows no step improvement after 2 weeks at
  sufficient exposure -> hypothesis dead, archive with reason
```

---

## Experiment vs Ship: The Decision Table

Not every finding deserves a controlled experiment, and not every improvement
deserves to ship unmeasured. The team applies the decision table explicitly,
because the mature-loop failure mode is defaulting to whichever is cheaper
that week:

| Situation | Evidence in hand | Decision | Why |
|---|---|---|---|
| Hypothesis, plausible mechanism, measurable step | Segment + step-leak identified | **Experiment** | Effect size uncertain; measurement is cheap relative to the revenue at stake |
| Bug fix, restore known-good behavior | Defect reproduced | **Ship** | The "control" already existed in git history; experimenting on a regression wastes the signal |
| Copy/error-message clarity, no behavioral claim | Heuristic + a11y review | **Ship** behind flag with guardrails | Below experiment noise floor; catch regressions with guardrails not significance |
| Platform/infra upgrade | Equivalence-tested in staging | **Ship** with canary + rollback | Experimenting on "does it still work" is what canaries are for |
| Reversible, low-traffic surface | Verbatim feedback only | **Alpha cohort** first | Cheap human evidence before committing experiment slots |
| Irreversible (data model, pricing) | Any | **Design review + staged ship**, never A/B your way into a schema | Experiments only answer reversible questions |

HYP-2026-31 lands in row 1: **experiment**. But the experiment design choice
that follows is the mature-loop specialty — three candidate layouts exist, and
classic A/B would compare them one pair at a time.

---

## Multi-Armed Bandit: Three Layouts, Starved Traffic

Three layouts are designed (`user-experience-engineer`): **A** current
multi-step (control), **B** single-screen express, **C** two-panel with
persistent summary. Sequential A/B pairs would need ~6 weeks at the
paid-mobile segment's traffic (~1,900 checkouts/week in-segment — note how
small that is next to the 40k/week aggregate; **this is the traffic-starved
reality of segment-scoped tests** and why the design below is a bandit, not a
balanced A/B/C).

```yaml
# experiments/EXP-2026-07-checkout-layout.yaml
experiment: EXP-2026-07
design: multi-armed-bandit (Thompson sampling, Beta(1,1) priors per arm)
arms:
  A: {desc: current 3-step layout,        allocation_floor: 20%}
  B: {desc: single-screen express,        allocation_floor: 10%}
  C: {desc: two-panel persistent summary, allocation_floor: 10%}
segment: mobile AND traffic_source=paid-social
primary_metric: activation (order confirmation in session, in-segment)
guard_metrics: [payment_error_rate, p95_checkout_latency, refund_rate_7d]
allocation_floors_why: >
  Bandits starve losers, which biases late estimates if a loser is actually
  slow-burn. Floors preserve >=10% exposure per arm so the 4-week read is
  still honest.
duration: 4 weeks fixed  # NOT "until significance" — peeking discipline
minimum_exposure_per_arm: 1900 sessions
stop_rules:
  - any guard metric breaches its alert threshold -> pause ALL arms, triage
  - one arm's posterior P(best) > 95% AND 2 weeks elapsed -> may end early
  - week 4 end regardless -> decision forced, null results allowed
```

**Why a bandit here:** three arms × starved segment means balanced A/B/C
spends ⅔ of scarce traffic on arms likely to lose. Thompson sampling shifts
exposure toward winners mid-flight, recovering real conversions while still
measuring. **Why fixed 4 weeks anyway:** bandits tempt you to stop at the
first exciting week; the stop rules cap that without forbidding early ends
when evidence is genuinely strong.

Run trajectory (weekly P(best) by Thompson posterior):

```text
Week 1: A 41%  B 38%  C 21%   (priors still dominating — no decisions)
Week 2: A 22%  B 61%  C 17%
Week 3: A 9%   B 83%  C 8%    (B's floor: C kept at 10% exposure)
Week 4: A 4%   B 93%  C 3%    -> stop rule 2: B P(best)>95% at week 4 close
Result: B activation 68.9% vs A 61.2% (+7.7pp in-segment); guards flat.
```

**Decision record** (mandatory, in the experiment file): ship B to the target
segment via staged rollout; arms A and C archived with reasons ("C plausible
but dominated at every read; revisit only if express-B shows a mobile-a11y
complaint pattern"). The archive entry matters — six months from now someone
will propose "persistent summary layout" again, and the archive is how the
organization remembers it already lost.

---

## Alpha Cohort: Winner Meets Humans Before Rollout

Statistical winner ≠ humane winner. Before staged rollout, an alpha cohort of
120 opted-in users from the target segment gets layout B, with a one-question
feedback form after checkout:

```yaml
alpha_cohort:
  size: 120
  source: opted-in beta list, filtered to mobile paid-social arrivals
  form_prompt: "Compared to our usual checkout, this one felt: [faster /
    confusing / the same] — tell us more (optional)"
  results:
    faster: 71%
    confusing: 9%
    the_same: 20%
  notable_verbatims:
    - "Loved it, but where's my discount code box? I always use one."  # x14 similar
    - "Total jumped when I picked express shipping and I almost bailed."  # x6
  graduation_gate: "confusing" <= 15% AND no a11y blocker found
```

Fourteen people independently flagging the missing promo-code field is exactly
what four weeks of conversion data will *not* show you — it converts at the
same rate either way until the holidays. The promo-code fix is added to the B
rollout as a pre-graduation commit, not deferred to a future ticket.

---

## Graduation Criteria and Staged Release

Layout B graduates from experiment to rollout only when every box is checked:

```yaml
graduation_checklist:            # all must be true
  - {c: 4-week window complete with forced decision,        done: true}
  - {c: primary metric lift holds in final week (not decaying), done: true}
  - {c: all guard metrics flat for final 2 weeks,           done: true}
  - {c: alpha cohort confusion rate below gate,             done: true}
  - {c: promo-code gap fixed and re-verified in alpha,      done: true}
  - {c: a11y pass (WCAG 2.2 AA) on new layout,              done: true}
  - {c: rollback rehearsed — layout selectable per-request via flag, done: true}
rollout_plan:
  flag: checkout-layout-express
  stages: [5% in-segment 72h, 25% in-segment 72h, 50% in-segment 72h, 100%]
  guardrails_per_stage:
    - payment_error_rate < 0.8% (baseline 0.5%)
    - p95_checkout_latency < 2.2s
    - refund_rate_7d within 2 sd of trailing 8-week mean
```

### Guardrail breach at 25% — partial rollback decision

Day 4 of the 25% stage, `payment_error_rate` for in-segment users on one
wallet provider hits 1.9%:

```text
Alert 11-14 07:30: payment_error_rate[in-segment, wallet=payfast] 1.9% (thresh 0.8%)
Segmentation: errors concentrated on iOS Safari + saved-card autofill;
              express layout's card field skips the autofill hint attribute.
Not affected: desktop, Android, guest checkout, all of the 5% canary cohort.
```

The breach is **subpopulation-specific**, which is the crux. Full rollback
would discard a validated 7.7pp lift for 90% of the segment to fix an iOS
autofill regression affecting a slice. The decision, made against the
pre-agreed rule ("pause affected exposure, never negotiate with a red
guardrail"):

- **Partial rollback**: flag drops to 0% for the affected slice
  (`ios_safari AND wallet=payfast AND saved-card`) — they return to layout A.
- Rollout continues for unaffected users at 25%; the unaffected trajectory
  keeps confirming.
- Fix (autocomplete attribute on the express card field) ships as a patch,
  the slice re-enters at 5%, and the ladder restarts **for that slice only**.

The rule that made this safe: the flag granularity was per-request and
audience-expressible *before* rollout began. Graduation criterion 7 is what
turned a scary alert into a Tuesday-morning configuration change.

---

## Postmortem-Lite

Not every incident needs a full postmortem. The breach gets the lite form —
one page, blameless, within 48h — because the failure was caught by design,
contained by design, and the audience is the loop itself:

```yaml
# postmortems/2026-10-lite-express-autofill.yaml
incident: express-layout autofill regression (payment errors, iOS/payfast slice)
detected_by: guardrail alert at 25% stage          # worked as designed
contained_by: partial rollback, 26 min detection-to-containment
root_cause: new card field omitted autocomplete hint; iOS saved-card
  autofill silently failed -> users retried -> provider throttled
why_canary_missed_it: 5% canary under-sampled the saved-card slice (n too small)
actions:
  - {ticket: CHK-201, action: autocomplete attribute audit across all checkout fields, size: 1d}
  - {ticket: CHK-202, action: guardrail alerts subdivide by wallet+platform, size: 2d}
  - {process: slice sizes below n=300 in canary are NOT guarded —
       rollout plan must widen canary until guarded slices reach n>=300,
       owner: growth-loop, due: next rollout}
lesson: "Canary at 5% is a traffic fraction, not a sample guarantee.
         Guardrails need sample guarantees per slice."
```

That last line — the one-line lesson — is the only part required to survive.
The lite format exists so postmortems happen every time instead of only when
they're catastrophic.

---

## Cycle-End Retro: Three Tickets

The cycle closes the way the greenfield one does — outputs become next-cycle
inputs, tagged with provenance — but notice the differences in kind:

```yaml
retro_2026-10_cycle:
  what_we_shipped: express checkout to 100% of mobile paid-social segment
  activation: 71.4% -> 76.8% (recovered 5.4pp of the 6.2pp segment loss)
  experiments_concluded: 1 (EXP-2026-07) ; archived_with_reason: 1 (arm C)
  tickets:
    - {id: CHK-201, provenance: incident,
       title: Autocomplete attribute audit across checkout fields, size: 1d}
    - {id: CHK-202, provenance: incident,
       title: Subdivide guardrail alerts by wallet+platform slices, size: 2d}
    - {id: EXP-2026-12, provenance: experiment,
       title: Promo-code placement test on express layout (14 verbatims
       say discoverability, current fix is a guess), size: spec first}
  dropped:
    - layout C — archived with reason, do not re-propose without new evidence
  process_change: canary slice sample-size rule (n>=300 per guarded slice)
```

Three tickets, deliberately small: the heavy lifting was the experiment and
rollout, not a backlog explosion. `EXP-2026-12` is provenance `experiment`
even though it came from alpha verbatims — because the *disposition chosen*
was "spec an experiment" rather than "ship the guess."

---

## How This Differs From Greenfield

| Dimension | Greenfield (TaskFlow) | This cycle (CartHaus) |
|---|---|---|
| Entry point | Blank-slate personas and stories | A moving metric, already instrumented |
| Discovery work | Interviews, persona authoring | Segmentation until the aggregate stops explaining |
| Experiment design | Often single A/B | Bandit over arms, sized for starved segments |
| The hard discipline | Shipping at all | **Stopping**: fixed windows, forced decisions, archived losers |
| Risk shape | Building the wrong thing | Measuring forever, rolling out nothing |
| Feedback source | First NPS wave, first verbatims | Alpha cohorts on winners, prior-wave deltas |
| Telemetry | Built with the feature | Already exists; the work is slicing it honestly |
| Kill criteria | Pre-agreed in the ticket | Pre-agreed in the rollout plan *per slice* |

The mature loop's compounding asset is its **experiment archive with reasons**
and its **process changes** — this cycle shipped one feature but left behind a
sample-size rule and two alerting improvements that make every future cycle
cheaper. That is what "continuous improvement loop" means at mid-life: the
product improves *and so does the loop*.
