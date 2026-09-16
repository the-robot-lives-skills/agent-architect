# s13 — Retro and loop record

Goal: close the cycle the way loop invariant 4 demands — a retro that names at least
one **loop** improvement, and a loop record that lets the next cycle start warm.

## The retro (`{runs_dir}/m7-cycle-retro.md`)

s12 already appended the `## Grow` record. Complete the file with:

```markdown
## What shipped
One line per ticket: outcome + the metric it moved (or didn't, with the reading).

## What the signals said
m6 triage in summary: routed where, archived why, what surprised.

## Loop improvement 1: <the change>
(At least one, and it must be process/cadence/artifact — not product work. Examples:
"triage ran at cycle end, not weekly — move triage to the weekly cadence";
"tkt-002's E2E gap kept failing QA — nrp-test-hardening before next cycle";
"rollout flags lived in three places — one flag registry". A retro with only product
findings has not happened yet.)
```

`## Loop improvement` headings are the gate — at least one must exist, and each must
be concrete enough to act on next cycle.

## The loop record (`{runs_dir}/loop-record.md`)

The cycle's artifact of record. One `## ` section per stage (8+ required by the gate):

```markdown
## Discover
Verdict: pass. Evidence: <quoted — segments surfaced, focus chosen and why>.
## Plan
Verdict: pass. Evidence: <ticket-gate OK line; N tickets, provenance coverage>.
## Build
Verdict: pass. Evidence: <merged PR list / deferrals, hook locations>.
## Verify
Verdict: pass. Evidence: <overall verdict line + per-ticket evidence summary>.
## Release
Verdict: pass. Evidence: <decision line, authorization, rollback state>.
## Operate & Learn
Verdict: pass. Evidence: <snapshot state; triage counts by route>.
## Experiment & Grow
Verdict: pass. Evidence: <hypotheses or none-reason; grow record>.
## Retro & next cycle
Verdict: pass. Inherits: <ticket backlog ids, experiment ids, loop improvements,
open gaps — the exact hand-list the next nrp-sdlc-cycle run starts from>.
```

Every evidence slot quotes the artifact line the runner inspected — the loop record
is the acceptance surface for this plan's first acceptance criterion, so a verdict
without its quote is a defect, not a style choice.

## After COMPLETE

If the release decision was "promote now", the runner suggests the
**nrp-release-promote** handoff with the recorded target sha. If the loop record's
inherits list names verify-stage gaps, point the next cycle at
**nrp-test-hardening** / **nrp-coverage-campaign**.

> For the retrospective template and the cadence layer (weekly/monthly/quarterly)
> this cycle feeds, see **sdlc-engineer** (`assets/cycle-retro-template.md`,
> `references/the-improvement-loop.md`).
