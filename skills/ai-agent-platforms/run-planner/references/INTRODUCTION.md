# INTRODUCTION — run-planner

Read this before `SKILL.md`. It is the contract for what this skill consumes, produces,
and expects.

```yaml
skill: run-planner
version: 1.0.0
compatible_with: [claude-code, claude-teams, codex, grok]
last_updated: 2026-09-16
```

## Purpose

Author `nrp-*` run plan skills (manifest + prose runbooks with evidence-backed milestone
gates) and execute them to verified completion with checkpoints, resume, and escalation.
Two modes in one skill: **author** (create plans) and **run** (execute them).

## Inputs Accepted

```yaml
inputs:
  arguments:
    - name: mode
      type: author|run          # infer from the request: "author/turn into a plan" vs "execute/run/resume"
      required: true
    - name: plan
      type: string              # installed nrp-* skill name, or a path to a plan skill dir
      required: false           # required for run mode; author mode derives it from the brief
    - name: working_dir
      type: path                # where the run's artifacts and runs_dir land
      required: false           # defaults to cwd for run mode
    - name: resume
      type: run_id              # resume a specific interrupted run (or accept the only one found)
      required: false
    - name: brief
      type: description         # the repeated workflow to turn into a plan (author mode)
      required: false
  file_conventions:
    - pattern: "plan resolution order"   # run mode name→path lookup, first hit wins
      format: "explicit path > $NPL_SKILL_FOLDER/run-plans/{all/,}nrp-<name> > ~/.claude/skills/nrp-<name> (harness equivalents) > <skills-repo>/skills/ai-agent-platforms/run-plans/nrp-<name> > <working-dir>/project-management/plans/nrp-<name>"
    - pattern: "<plan-dir>/plan.yaml"
      format: noizu.run-plan/v1     # normative spec: references/plan-manifest-spec.md
    - pattern: "<runs_dir>/run-state.yaml"
      format: noizu.run-state/v1    # machine checkpoint; resume source of truth
    - pattern: "<runs_dir>/run-log.md"
      format: markdown              # human narrative
  context_expectations:
    - plan skills referenced via skills[] SHOULD be installed; absence degrades to fallback (logged), never blocks
    - utilities.cli entries MUST be present for required tools; the runner blocks with install_hint, never installs
    - write access to working_dir; runs_dir defaults to runs/<plan>/<run_id> under it
```

## Outputs Produced

```yaml
outputs:
  artifacts:
    - name: plan skill            # author mode
      path: "nrp-<slug>/"         # canonical skill layout + plan.yaml (+ references/steps/, bundled/)
      format: noizu.run-plan/v1 manifest + markdown guides
    - name: run state             # run mode
      path: "<runs_dir>/run-state.yaml"
      format: noizu.run-state/v1 — state, step statuses, gate verdicts, fingerprints
    - name: run log               # run mode
      path: "<runs_dir>/run-log.md"
      format: markdown — per-step evidence, gate records, re-baseline log, run AAR, completion report
    - name: plan artifacts        # run mode — whatever the plan's artifacts[] declare
      path: per plan.yaml         # e.g. marketing/plan.md
      format: per plan.yaml
  side_effects:
    - reads/executes utilities check commands and gate verify one-liners (declared in plan.yaml)
    - writes only under working_dir and runs_dir; confirmation:user steps gate anything else
  handoff:
    - skill: plans[].handoff targets   # advisory suggestions in the completion report
    - skill: skill-engineer            # when the request turns out to want a knowledge module, not a plan
```

## Conventions

```yaml
conventions:
  naming: "plans are nrp-<slug>; plan.yaml name == skill directory (E003)"
  structure: "plan skill layout per nrp-conventions §2; run artifacts under runs_dir"
  loading: "cross-refs may be cyclic — load-once per run; never recursively reload an already-loaded skill/plan"
  versioning: "schema = format; version = content semver (PATCH/MINOR/MAJOR bump rules); fingerprint per gate"
  evidence_rule: "every criterion names observable evidence — the runner grades evidence, never intentions"
  anti_patterns:
    - "criteria that are adjectives ('good quality') instead of evidence-backed checks"
    - "silently re-scoping mid-run — deviations and plan_feedback are logged, never silent"
    - "waiving gates without the user; editing plan.yaml mid-run; installing utilities unasked"
  prerequisites: "none beyond a validated plan for run mode; for author mode, an end state worth gating"
```

## Reading Order

| Priority | File | When |
|---|---|---|
| 1 | This file | always |
| 2 | `SKILL.md` | always — mode selection + lifecycle |
| 3 | `references/agent-playbook.claude-code.md` | before executing either workflow |
| 4a (author) | `references/plan-manifest-spec.md` → `references/plan-authoring-guide.md` → `references/nrp-conventions.md` → `references/worked-example-nrp-marketing-plan.md` | authoring |
| 4b (run) | `references/runner-protocol.md` → `references/plan-manifest-spec.md` → the target plan's `plan.yaml` | running |
| 5 | `references/quality-checklist.md` | before publishing any plan |

## Quick Examples

- **Author:** "turn our launch checklist into a run plan" → author mode → `nrp-launch-checklist/`.
- **Run:** "execute nrp-marketing-plan for Tracktimo" → run mode → gates, evidence, completion report.
- **Resume:** "pick up where my marketing-plan run died" → run mode + run-state.yaml → fingerprint path.
