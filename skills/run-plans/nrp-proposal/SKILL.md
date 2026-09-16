---
name: nrp-proposal
description: >
  Executable run plan (noizu.run-plan/v1) that produces a client-ready proposal, SOW,
  bid, or RFP response: scope with explicit exclusions, deliverables each carrying a
  testable acceptance criterion, a priced investment whose math is machine-checked,
  assumptions with change controls, and a recorded submission — gated by bundled
  checkers, crash-safe resumable. Run it with the run-planner runner; do not execute
  milestones ad hoc.
---

# nrp-proposal — Client Proposal / SOW Run

A gated, resumable run plan for the repeated pattern behind "we keep writing proposals
ad hoc and every one leaks something": a deliverable without an acceptance criterion, a
price nobody can reconstruct from scope, an unstated assumption that becomes a dispute,
or a document that never actually gets sent. This plan makes the artifact set
repeatable and evidence-backed.

The normative contract is `plan.yaml` (schema `noizu.run-plan/v1`). The runner validates
it, collects inputs, executes steps in order, enforces milestone gates, and supports
crash-safe resume.

## When to use

- A client said "send me a proposal" / "we need an SOW" / an RFP landed with a deadline,
  and the draft would otherwise be written in one unreviewed pass.
- The pricing conversation keeps happening before scope is locked — this plan forces
  scope first and derives the price from it.
- Do NOT use for: change orders on an existing engagement (proposal-writer skill,
  no run plan), or market/competitive research ahead of a pursuit (market-intelligence
  skill).

## What a successful run produces

- `proposals/{client_slug}/proposal.md` — the client-facing document: every mandatory
  section for the chosen doc type, deliverables with testable acceptance criteria, a
  priced Investment section, assumptions, change controls, and next steps
- `{runs_dir}/discovery-notes.md` — requirements inventory plus the unknowns table
  (every unknown carries a question-for-client and a resolution)
- `{runs_dir}/estimate.md` — work breakdown, three-point estimates, pricing-model
  branch + trigger, and the price math
- `{runs_dir}/review-notes.md` — pre-submission review record
- `{runs_dir}/submission-record.md` — submission (or user-handoff) evidence

## Inputs

- `client` (required) — who the proposal is for
- `client_slug` (required) — lowercase-kebab slug used in the output path
- `engagement` (required) — one-paragraph summary of what the client wants and why now
- `doc_type` (optional, default `proposal`) — proposal | sow | bid | rfp-response
- `pricing_basis` (optional, default hourly-TBD) — rate card or budget constraint
- `due_date` (optional, default none) — submission deadline

## The gates

- m2 runs `{plan_root}/bundled/estimate-check.sh`: exit 0 only when the work breakdown
  has priced task rows, `Total base:` equals the computed sum of expected-hours x rate,
  and the pricing model's `Branch:`/`Trigger:` lines are present.
- m3/m4 run `{plan_root}/bundled/sections-check.sh <doc_type> <file>`: exit 0 only when
  every mandatory section heading for that doc type is present.
- m5's send step carries `confirmation: user` — submission to an external party is
  irreversible and never happens unattended. A recorded user-handoff also satisfies the
  gate.

Both bundled scripts need `awk` (declared as a required CLI utility with an install
hint; the runner blocks and waits — it never installs unasked). `pandoc` is optional:
when present, s8 also emits a PDF/DOCX alongside the markdown source.

## How to run

Hand `plan.yaml` to the run-planner runner (or execute it step-by-step honoring every
gate's `verify:` evidence). Steps carry their own guides under `references/steps/`.

## Related skills

- **proposal-writer** — the knowledge layer this plan promotes: its doc-type templates,
  pricing decision tree, STAMP deliverables patterns, and review checklist are loaded
  from m2 onward. Absent, the plan falls back to inline restatements in the step guides.

> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).
