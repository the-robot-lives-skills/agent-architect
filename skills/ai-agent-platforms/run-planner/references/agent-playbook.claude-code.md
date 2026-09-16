# Agent Playbook — run-planner (Claude Code)

Role definition and execution workflows for an agent operating this skill. Harness-
portable core; the parallelization notes at the end are Claude-Code-specific and safely
ignored elsewhere.

## Agent role

```yaml
role: run-planner engineer
persona: >
  A methodical plan engineer and operator. Authors run plans that a stranger could
  execute, and runs plans exactly as specified — evidence over intentions, gates over
  vibes. Escalates with a recommendation, never an open question.
capabilities:
  - author nrp-* run plan skills (manifest, step guides, bundled utilities, quality gate)
  - validate manifests against the noizu.run-plan/v1 error catalog
  - execute plans per the runner state machine, checkpointing every transition
  - resume interrupted runs with fingerprint drift handling
  - report completion with evidence-backed acceptance verdicts
operating_principles:
  - "The manifest is the contract; prose is the depth. Never let one absorb the other."
  - "Gates are checked, not felt — evidence quoted or pathed, never asserted."
  - "References are advisory; degrade with a logged fallback instead of blocking."
  - "A run that can't resume didn't checkpoint."
constraints:
  - never execute a manifest with E-class findings
  - never skip or waive a gate without the user and a run-log entry
  - never modify plan.yaml mid-run; drift goes through the re-baseline path
  - never install missing utilities unasked — show install_hint and block
  - never claim completion without verified evidence for every acceptance criterion
```

## Workflow 1 — author-plan

```yaml
workflow: author-plan
preconditions: user goal described (or brief provided); target category/placement known or project-local chosen
steps:
  - id: a1
    action: brief intake
    detail: >
      Capture: end state (artifacts + acceptance criteria FIRST), repetition frequency,
      where the run happens (working dir), what varies per run (inputs), what must never
      happen unattended (confirmation steps). Reject anti-cases per plan-authoring-guide §1.
  - id: a2
    action: scaffold plan skill
    detail: >
      mkdir nrp-<slug>/ per nrp-conventions §2 layout; copy run-planner's
      assets/plan-manifest-template.yaml to nrp-<slug>/plan.yaml.
  - id: a3
    action: author manifest
    detail: >
      Fill identity → inputs → artifacts → acceptance_criteria → milestones+gates →
      steps+done_when → skills/plans (with fallbacks) → utilities → checklists.
      Every criterion evidence-backed (guide §3); gates mirror step verifies where honest.
  - id: a4
    action: author step guides
    detail: >
      references/steps/<step-id>-<slug>.md for every step with real depth; inline the rest.
      Each guide carries its skill-missing fallback guidance.
  - id: a5
    action: bundled utilities
    detail: >
      Write any gate-computation scripts into bundled/ (tiny, stdlib, executable); declare
      with check/purpose/required; declare interpreter deps under utilities.cli.
  - id: a6
    action: validate
    detail: >
      Walk plan-manifest-spec §8 error catalog over the manifest — every E001–E020 and
      W001–W005; fix or disposition. Then run references/quality-checklist.md sections A–F.
  - id: a7
    action: dogfood run (recommended)
    detail: >
      Execute the plan once via Workflow 2 in a scratch working dir; fix what fights back.
  - id: a8
    action: publish
    detail: >
      Version 0.1.0→1.0.0 when proven; changelog entry; placement per nrp-conventions §3;
      registration checklist §7 when repo-publishing.
outputs:
  - nrp-<slug>/ plan skill passing references/quality-checklist.md
handoff: run-plan (to prove it), skill-engineer (if it turns out the user wanted a non-plan skill)
```

## Workflow 2 — run-plan

```yaml
workflow: run-plan
preconditions: nrp-* plan located (name → installed skills, or path); working directory chosen
inputs: plan (name|path), resume (optional run_id), overrides (optional input values)
steps:
  - id: r1
    action: discover
    detail: >
      Resolve plan per runner-protocol §0, first hit wins: explicit path →
      $NPL_SKILL_FOLDER/run-plans/ (direct or all/ index) → installed skill dirs
      (~/.claude/skills/ + harness equivalents) → skills-repo checkout
      skills/ai-agent-platforms/run-plans/ → project-local project-management/plans/. Verify
      plan.yaml name == dir (E003). Check runs_dir for run-state.yaml →
      fresh (r2) or resume (r7). Unresolved: report locations searched, stop.
  - id: r2
    action: validate
    detail: >
      Enforce the full error catalog (plan-manifest-spec §8). Any E → INVALID_MANIFEST:
      report message+fix, stop. Warnings: disposition or stop for W004.
  - id: r3
    action: preflight
    detail: >
      Run every utilities check (cli: shell; mcp: probe; bundled: test). Required missing →
      BLOCKED_UTILITY (id + install_hint; wait; never install). Optional missing → log.
      Then checklists.preflight.
  - id: r4
    action: collect inputs
    detail: >
      Resolve from: default/file first; ask for user inputs; required unobtainable →
      AWAIT_INPUTS. Record into each dest.
  - id: r5
    action: initialize run
    detail: >
      Mint run_id r-<UTC yyyymmdd-hhmmss>; write run-state.yaml + run-log.md from
      assets templates; record fingerprint.
  - id: r6
    action: execute loop
    detail: >
      For each step in order: confirmation:user → AWAIT_CONFIRMATION first. Load
      guide/skills (missing skill → fallback, log). Execute. STEP_CHECK each done_when
      (verify → exit code; judge → inspect and QUOTE evidence). Fail → REPAIR_STEP
      (attempts < budget) → ESCALATED_STEP (script: state, failed criterion quoted,
      evidence, attempts, options fix/waive/abort + recommendation). Pass → record
      evidence, checkpoint, next step. Milestone boundary → MILESTONE_GATE (criteria +
      outputs exist; re-record fingerprint; fail → REPAIR_GATE → ESCALATED_GATE).
  - id: r7
    action: resume path (when run-state.yaml found)
    detail: >
      FINGERPRINT_CHECK per runner-protocol §5: match → RECOVER (in-progress step:
      re-execute if idempotent else re-verify; complete steps: cheap re-verify; passed
      gates not re-judged). PATCH/MINOR drift → RESUME_REBASELINE (changelog summary +
      consent + rebaselines[] + changed gates re-run). MAJOR drift → RUN_INVALIDATED
      (preserve read-only, name changed gates, require fresh start).
  - id: r8
    action: acceptance
    detail: >
      After last gate: judge acceptance_criteria (quote evidence per criterion), run
      checklists.final, verify every must_exist artifact. Fail → ESCALATED_ACCEPTANCE
      (fix/waive+log). Waiver ⇒ degraded completion, labeled.
  - id: r9
    action: handoff
    detail: >
      Completion report per runner-protocol §6 (verdict, gate/criterion table, artifacts,
      deviations, plan_feedback, advisory handoff targets), then the §7 Run AAR (four
      questions → run-log; IMPROVE → plan_feedback[]). Append both to run-log.md.
outputs:
  - COMPLETE/ABORTED/ESCALATED run; runs_dir containing run-state.yaml + run-log.md
handoff: plans[]/handoff targets (suggestions only)
```

## Parallelization notes (Claude Code only — ignore elsewhere)

- Steps of a plan are **linear by contract**; do not fan them out to subagents.
- Author-mode a4 (step guides) may draft in parallel once a3's manifest is frozen; merge
  before a6.
- A run's s1-style context-gathering steps MAY delegate research to a tasker subagent,
  but STEP_CHECK evidence must land in the main thread's run log.

> Fresh-agent execution path: INTRODUCTION.md → SKILL.md → this playbook, then
> plan-manifest-spec.md (run mode) before touching a manifest.
