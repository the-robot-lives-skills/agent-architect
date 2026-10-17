---
name: run-planner
description: >
  Author and execute nrp-* run plans: reusable, gate-checked runbook skills that take a
  repeated workflow (marketing plan, landing-page design, onboarding) from a structured
  manifest to verified, evidence-backed completion. Use this skill when the user wants to
  author a run plan or plan skill, execute a plan to completion, resume a stalled plan
  run, define milestone exit criteria or acceptance gates, or bundle plan-specific
  utilities — even if they don't say "run plan". Also trigger when users mention: run
  plan, nrp-, plan.yaml, plan manifest, milestone gate, execute plan, plan runner,
  runbook. NOT for building generic skills (skill-engineer), parallel multi-agent work
  DAGs or sprint planning (agentic-project-manager), or orchestrating the full SDLC
  improvement loop (sdlc-engineer).
---

# Run Planner

Author run plans that survive contact with reality — and run them to verified completion.

A **run plan** is a skill (`nrp-<name>`) that packages a repeated workflow as a
machine-checkable contract: a `plan.yaml` manifest (steps, milestone gates, artifacts,
skill references, utilities) plus prose guides. The **runner** executes a plan exactly as
written — checkpointing every transition, verifying every gate against evidence, resuming
after crashes, and escalating with a recommendation when reality disagrees with the plan.

The plan library lives beside this skill at `skills/ai-agent-platforms/run-plans/`, with the
flat `all/` symlink index as the install/reference surface.

## Overview

Run plans exist because repeated workflows degrade when re-derived by hand: steps get
skipped, "done" becomes a feeling, and nothing is comparable across runs. This skill
fixes that with one skill, two modes:

- **Author mode** — turn "we keep doing X ad hoc" into an `nrp-*` plan skill: end state
  first, evidence-backed gates, advisory skill references with fallbacks, bundled
  utilities where gates need computation.
- **Run mode** — execute a plan per its manifest: deterministic preflight, typed input
  collection, stepwise execution with checkpoints, bounded-repair milestone gates,
  acceptance verdicts, and an advisory handoff.

**Core purpose:**

- Make completion **verifiable** — every gate names observable evidence; the runner
  grades evidence, never intentions.
- Make runs **resumable** — a machine checkpoint (`run-state.yaml`) at every transition;
  fingerprint drift detection with PATCH/MINOR/MAJOR policies.
- Make plans **evolvable** — format version (`schema:`) and content version (`version:`)
  are separate axes with explicit bump rules and a changelog.
- Make skill/plan ecosystems **composable** — plans reference skills, skills reference
  plans, plans reference plans; all advisory, all load-once-guarded, all with fallbacks.
- Keep authorship **cheap** — a fill-in template, a worked example with per-decision
  rationale, and an error catalog that fails fast with fixes.

## Core Philosophy

1. **The manifest is the contract; prose is the depth.** `plan.yaml` is what the runner
   enforces; step guides are what the executor reads. Neither absorbs the other.
2. **Gates are checked, not felt.** A criterion without observable evidence is not a
   criterion — it is a hope. Evidence is quoted or pathed, never asserted.
3. **Advisory refs, never required.** A missing skill degrades the run with a logged
   fallback; it never blocks it. Plans compose with the ecosystem without coupling to it.
4. **A run that can't resume didn't checkpoint.** State is written at every transition;
   interruption costs one step, never the run.
5. **Plans are versioned artifacts, not vibes.** PATCH/MINOR/MAJOR mean exactly one
   thing each, in-flight runs included.

## When to Use This Skill

- **"Author a run plan for X"** — any repeated workflow that deserves gates: marketing
  plans, landing-page design, onboarding flows, release checklists, audits.
- **"Execute / run nrp-something"** — run a plan to completion, gates and all.
- **"Resume my stalled run"** — pick up an interrupted run; drift handled by policy.
- **"Turn this checklist into something enforceable"** — a static checklist becomes a
  gated plan with evidence.
- **"Make sure this workflow can't quietly skip steps"** — milestone exit criteria +
  acceptance criteria + run logs.
- **"Bundle a scoring/counting check into the workflow"** — per-plan utilities in
  `bundled/`, declared and preflight-verified.

> If the deliverable is a knowledge/skill module rather than an executable plan, see
> **skill-engineer**.
> If the work decomposes into parallel agent tracks, see **agentic-project-manager** —
> run plans are deliberately linear.

## The Two Modes

| | Author mode | Run mode |
|---|---|---|
| Input | a repeated workflow + end state | an `nrp-*` plan (+ optional resume) |
| Reads | plan-manifest-spec, authoring guide | the target plan + runner protocol |
| Writes | an `nrp-*` plan skill | `runs_dir/run-state.yaml` + `run-log.md` + artifacts |
| Ends at | quality checklist pass | COMPLETE / ESCALATED / ABORTED with report |

**Run lifecycle (run mode):**

```
DISCOVER → VALIDATE_MANIFEST → PREFLIGHT (utilities) → COLLECT_INPUTS → READY
   → [RUNNING_STEP → STEP_CHECK]* → MILESTONE_GATE → … → ACCEPTANCE → HANDOFF → COMPLETE
        ↘ bounded repair → escalate (fix / waive+log / abort — with recommendation)
Resume: FINGERPRINT_CHECK → RECOVER | RESUME_REBASELINE | RUN_INVALIDATED
```

Every run exits through a four-question **AAR** (planned vs actual vs why vs
sustain/improve/stop); IMPROVE findings become `plan_feedback[]` and version the plan
forward. At **every milestone gate** the runner runs a compact retro and suggests
plan/skill tweaks for approval — approved PATCH/MINOR tweaks apply at run exit with their
version bumps. Interrupted runs resume through a ≤15-line **FOCUS ORDER** — mission, position,
next 3 steps — re-anchoring context before execution continues.

**Plan anatomy (author mode):** identity + versioning (`schema`, `version`, `changelog`,
`x-*`) · run context (`inputs`, `runs_dir`) · deliverables (`artifacts`,
`acceptance_criteria`) · references (`skills` with fallbacks, `plans`, `handoff`) ·
execution (`milestones` with `exit_criteria`, `steps` with `done_when`, linear chain) ·
mechanics (`checklists`, `utilities` incl. bundled).

## Versioning at a Glance

| Axis | Field | Rule |
|---|---|---|
| Manifest language | `schema: noizu.run-plan/v1` | runners gate on major; additive minors tolerated; unknown fields warn |
| Plan content | `version: MAJOR.MINOR.PATCH` | PATCH wording · MINOR additive · MAJOR gates/steps changed → in-flight runs invalidated |
| Run state | fingerprint per gate | match — or PATCH drift, logged — resumes clean; MINOR re-baselines with consent; MAJOR invalidates |

## Quick Start Guides

### Author a first plan
1. Read `references/plan-authoring-guide.md` (decomposition + gate-writing rules).
2. Follow Workflow `author-plan` in `references/agent-playbook.claude-code.md` —
   scaffold from `assets/plan-manifest-template.yaml`.
3. Validate against the error catalog (`references/plan-manifest-spec.md` §8), then run
   `references/quality-checklist.md`.
4. Dogfood: execute your plan once in a scratch directory (run mode) before publishing.

### Run a plan
1. Point at the plan (installed `nrp-*` name or path) and the working directory.
2. Follow Workflow `run-plan` in `references/agent-playbook.claude-code.md`, per
   `references/runner-protocol.md`.
3. Answer collected inputs; approve `confirmation: user` steps; handle escalations by
   fix / waive+log / abort.
4. Read the completion report; act on `handoff` suggestions if useful.

### Resume a stalled run
1. Locate the run's `runs_dir` (printed when the run started; default
   `runs/<plan-name>/<run_id>/` beside the working directory).
2. Re-invoke run mode on the same plan + working directory — the runner detects
   `run-state.yaml` and takes the fingerprint path (`references/runner-protocol.md` §5).
3. Consent (or don't) to any re-baseline; the runner re-verifies and continues.

## Reference Guide

| Task | Read |
|---|---|
| Manifest field semantics / validation errors | `references/plan-manifest-spec.md` |
| Decomposing work; writing checkable gates | `references/plan-authoring-guide.md` |
| Naming, layout, placement, interop, versioning policy | `references/nrp-conventions.md` |
| Runner behavior: states, gates, resume, escalation | `references/runner-protocol.md` |
| Plan quality gate before publish/run | `references/quality-checklist.md` |
| Full plan authored + executed, with rationale | `references/worked-example-nrp-marketing-plan.md` |
| Agent role + step-by-step workflows | `references/agent-playbook.claude-code.md` |
| Generating graphical assets inside a plan (shared, cross-plan) | `../run-plans/_shared/media-assets.md` |
| Fill-in manifest / run state / run log | `assets/plan-manifest-template.yaml`, `assets/run-state-template.yaml`, `assets/run-log-template.md` |

## Related Skills

Cross-references may be cyclic: load each referenced skill/plan **once per run** — never recursively reload an already-loaded reference.

- **skill-engineer** — builds knowledge/skill modules generally; use it when the
  deliverable is a capability, not an executable plan; use run-planner when it must run
  to completion with gates.
- **agentic-project-manager** — parallel multi-agent work DAGs; use it when tracks run
  concurrently, run-planner when the workflow is a linear gated sequence.
- **sdlc-engineer** — orchestrates the full SDLC improvement loop; a run plan is a
  single workflow inside such a loop, not the loop itself.
- **story-to-release** — takes one user story to shipped release; that skill could be
  re-expressed as an nrp-* plan when the team wants gate evidence per run.
- **foreman** — multi-agent team operations; a completed plan's handoff may nominate a
  foreman workflow, but plans do not manage agents.
- **marketing / content-generator / seo-guru** — typical `skills[]` references inside
  domain plans; plans degrade gracefully to their `fallback` when absent.

## Bundled Resources

### References

- [plan-manifest-spec.md](references/plan-manifest-spec.md) — normative `noizu.run-plan/v1`
  schema: field tables, versioning semantics, interpolation, validation rules, error
  catalog E001–E020 / W001–W005, minimal conforming example.
- [plan-authoring-guide.md](references/plan-authoring-guide.md) — decomposition,
  evidence-backed gates, step sizing, guide vs instructions, bundled-utility design,
  hand-authoring walkthrough.
- [runner-protocol.md](references/runner-protocol.md) — state machine, transition table,
  checkpointing, escalation/degradation policy, resume + drift policy, completion report.
- [nrp-conventions.md](references/nrp-conventions.md) — `nrp-` naming, plan skill layout,
  placement (repo vs project-local), interop rules, full versioning policy, schema
  promotion criteria.
- [quality-checklist.md](references/quality-checklist.md) — sections A–F plus weighted
  rubric; the gate a plan passes before publishing or running.
- [worked-example-nrp-marketing-plan.md](references/worked-example-nrp-marketing-plan.md)
  — one file, both halves: the plan authored with per-decision rationale, then an abridged
  run transcript including blocked-utility, repair, resume, and acceptance.
- [agent-playbook.claude-code.md](references/agent-playbook.claude-code.md) — agent role,
  operating principles, constraints; Workflows `author-plan` and `run-plan` as YAML steps.

### Assets

- [plan-manifest-template.yaml](assets/plan-manifest-template.yaml) — every field
  commented; the authoring starting point.
- [run-state-template.yaml](assets/run-state-template.yaml) — machine checkpoint schema.
- [run-log-template.md](assets/run-log-template.md) — human run narrative (per-step
  evidence, gate records, re-baseline log, completion report).
- [project-tracker.md](assets/project-tracker.md) — cross-run tracker for a target
  project plus per-plan authoring tracker.
