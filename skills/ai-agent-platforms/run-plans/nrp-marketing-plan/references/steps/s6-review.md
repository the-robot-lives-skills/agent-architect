# s6 — Final review packaging

m3's gate re-runs the scorecard and re-checks the positioning doc, but the step's job is
broader: leave the artifact set **handoff-ready** for `nrp-landing-page` (or whoever picks
this up next). A reader who has never seen the run should be able to act on Monday morning
from `marketing/plan.md` alone.

## Read-through checklist

Walk both artifacts top to bottom and fix what fails:

- [ ] Every `## Channel` section carries Owner, Budget, KPI — run the scorecard yourself:
      `{plan_root}/bundled/scorecard.sh marketing/plan.md` (this is also the gate; quote
      its output in the run log)
- [ ] Every KPI is *measurable* — a number someone could produce within a month from data
      that exists or a counter that could be started now. "Brand awareness" is not a KPI.
- [ ] Every Budget line is a figure or an explicit `TBD — owner: <name>` (never blank,
      never "flexible").
- [ ] `## First actions` has exactly three entries, each with an owner and a calendar date
      (a date, not "next sprint").
- [ ] First actions are consistent with the channels: each traces to a channel's thesis or
      KPI, and at least one is executable this week.
- [ ] `marketing/positioning.md` still agrees with the plan — no channel targets an
      audience the positioning doc doesn't name, no KPI measures a promise the doc doesn't
      make.
- [ ] Both files render as clean markdown: headers nest sensibly, no broken lists, no
      template placeholders left (`<name>`, `TBD` only in Budget lines per the rule above).

## Acceptance rehearsal

Before declaring the step done, rehearse the plan-level acceptance criteria — quote the
evidence for each in the run log (this is what the runner will state at ACCEPTANCE):

1. *Every channel lists owner, budget, KPI* — scorecard output (paste it).
2. *Three concrete dated actions* — paste the three lines.
3. *Positioning states audience, promise, three proof points* — quote the four lines.

If any quote can't be produced cleanly, the artifact isn't ready — fix the artifact, not
the quote.

## What goes in the completion report

The runner assembles the report, but s6's read-through produces its raw material. Confirm
each is derivable from the run log:

- plan version and run id
- gate results (3/3 or otherwise) with the scorecard output quoted
- acceptance results per criterion with quoted evidence
- artifact paths: `marketing/positioning.md`, `marketing/plan.md`
- deviations (skills degraded, repairs spent, gates retried) — or "none"
- plan feedback: anything the run exposed about the plan itself (gate too loose, grep too
  greedy) — this feeds the changelog
- suggested handoff: `nrp-landing-page` (advisory — the messaging is now settled; a
  front-end page is the natural next artifact)

## Idempotency note

s6 edits in place and re-verifies; re-running after a crash must converge to the same
reviewed state, not accumulate duplicate review notes. Any review findings belong in the
run log, never appended to the marketing artifacts.
