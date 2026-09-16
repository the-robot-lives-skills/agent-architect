---
name: nrp-niche-validation
description: >
  Executable run plan (noizu.run-plan/v1) that produces a scored, evidence-backed niche
  shortlist for a market space: discovery → screening → deep-dive → validation → ranked
  shortlist, gated by a bundled scorecard over the six-dimension weighted scoring
  framework. Run it with the run-planner runner; do not execute milestones ad hoc.
---

# nrp-niche-validation — Niche Discovery & Validation

A gated, resumable run plan for the repeated pattern behind "we keep picking niches on
gut feel and finding out later nobody pays": this plan promotes the **market-intelligence**
skill's five-phase workflow into an executable run — every candidate cites a discovery
source, every elimination names its constraint, every finalist carries quoted
primary-signal evidence, and the final ranking is arithmetic, not vibes.

The normative contract is `plan.yaml` (schema `noizu.run-plan/v1`). The runner validates
it, collects inputs, executes steps in order, enforces milestone gates, and supports
crash-safe resume.

## When to use

- Before building anything in a market space: "is there actually a market for this?"
- To choose between candidate niches: score them and pick the highest-weighted.
- Do NOT use for: keyword/SEO audits (nrp-seo-baseline), content production on an
  already-validated niche (nrp-content-pipeline), or one-off competitor lookups
  (market-intelligence skill directly, no run plan).

## What a successful run produces

All artifacts land beside the run log, under `{runs_dir}`:

- `candidates.md` — 10+ candidate niches, each with a discovery source and pain hook
- `screening.md` — elimination log (each elimination names its constraint) + survivor list
- `deep-dive.md` — per-survivor demand, competition, and monetization sections
- `validation.md` — per-finalist primary-signal probes with quoted deciding evidence
- `shortlist.md` — weighted score table plus the ranked shortlist with evidence pointers

A shortlist thinner than the target (`shortlist_size`, default 3) is a valid COMPLETE when
the evidence justifies it — the gate is evidence quality, not headcount. Zero survivors
with well-documented probes is also a valid (negative) result.

## Inputs

- `market_space` (required) — the market space or domain to explore
- `constraints` (optional) — time / skills / budget set to screen against
  (default: unconstrained — recorded on the run when given)
- `shortlist_size` (optional, default 3) — target size of the final shortlist

## The gate

m5/s5 run `{plan_root}/bundled/scorecard.sh {runs_dir}/shortlist.md`: exit 0 only when
every `### <niche>` block carries all six weighted dimension scores, a total matching the
weighted arithmetic within 0.05, and a verdict consistent with the thresholds
(≥ 7.0 pursue · 5.0–6.9 build-when-capacity · < 5.0 pass). Deleting or mistyping any
score flips the gate. The script needs `awk` (required CLI utility; the runner blocks
with an install hint — it never installs unasked). `curl` is optional (extra probes only).

Paid research tools (Semrush, Ahrefs, SpyFu, paid API tiers) are never in the default
path: any step that would spend external money stops and asks the user first.

## How to run

Hand `plan.yaml` to the run-planner runner (or execute it step-by-step honoring every
gate's `verify:` evidence). Steps carry their own guides under `references/steps/`.

## Related plans

- **nrp-content-pipeline** — related: validated niches feed the content pipeline's topic
  selection
- **nrp-ppc-campaign** — related (forward reference, not yet authored): winning niches
  seed paid-campaign targeting

## Credits

Framework promoted from the **market-intelligence** skill (discovery phases, six-dimension
scoring rubric, validation-signal hierarchy). If that skill is absent, the step guides
inline everything the run needs.
