# s2 — Inventory signals

Goal: a sourced signal inventory that gives the discover stage something to decide
with, and gives every later ticket its provenance.

## Sources

Pull from the sources on record ({inputs.signals_sources} — default: repo issue
tracker, support inbox, product analytics). Concretely, per source:

- **Repo issues** — `gh issue list --state open --limit 50 --json number,title,labels`,
  plus recently closed ones for signal, not noise. Recurring linked issues are one
  signal, not N.
- **Support inbox** — the last ~30 days; dedupe threads about the same failure or
  confusion into one signal with a frequency count.
- **Product analytics** — funnel drop-offs, feature adoption flatlines, error-rate
  spikes. A metric with no baseline yet is itself a signal (instrumentation gap).

If a named source is unreachable, say so in the inventory header and proceed — a
partial inventory with honest sourcing beats a blocked run. Note the gap as a loop
improvement candidate for s13.

## Entry format (the gate greps this)

Each signal is one `- signal:` line plus indented detail lines:

```markdown
- signal: sig-003 — checkout drop-off at payment step
  source: product analytics (funnel: checkout_p2→p3, 2026-09-01..14)
  date: 2026-09-14
  segment: mobile web, 38% drop vs 12% desktop (frequency: every week since August)
```

Rules: stable ids (`sig-001`…, reused by triage at s10); every entry names its source
concretely enough that another agent could re-find the evidence; frequency × severity
× segment noted where known.

## Then: focus decision

If the cycle focus on record is "unstructured", decide it now from the inventory:
pick the segment/theme with the worst frequency × severity, state the choice and its
one-line rationale at the top of the file, and carry it into s3's ticket grooming.

> For triage depth (dedupe → tag → quantify → route), see **sdlc-engineer**
> (`references/feedback-systems.md`) — s10 reuses the same discipline for fresh
> signals.
