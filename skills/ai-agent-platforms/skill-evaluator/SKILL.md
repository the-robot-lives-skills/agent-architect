---
name: skill-evaluator
description: >
  Evaluates AI-agent skills with scenarios, directed task flows, dialogue, quizzes, benchmarks,
  and regression suites to expose failures and compare quality. Use for skill
  eval/test/audit/scoring, model comparisons, or eval-dataset generation.
extended_description: >
  Evaluate AI agent skills through structured task scenarios, directed-flow task execution,
  interactive dialogue with the skill under test, and comprehensive exam/quiz batteries.
  Use this skill when evaluating skill quality, testing skills across models or fine-tunes,
  generating exam questions for skills, running task-based evals, comparing skill performance,
  diagnosing skill failures, creating eval datasets for skills, or building regression suites
  for skill quality. Triggers: skill eval, skill test, skill quiz, skill exam, evaluate skill,
  skill regression, skill benchmark, model comparison, skill scoring, eval suite, task flow
  test, directed graph eval, scenario test, skill audit.
ch-description: >
  以情境、導向任務流程、對話、測驗、基準與回歸套件評估 AI 代理技能，用於揭露失敗並比較品質。
  適用於技能評估、測試、稽核、評分、模型比較或建立評估資料集。
---

# Skill Evaluator

## Overview

- **Task-scenario execution** — Digests YAML + Markdown + directed-graph folders describing tasks to attempt with a skill, runs them, and evaluates outcomes against expected results
- **Interactive dialogue** — Talks back and forth with another team member (or sub-agent) running the skill under test, using expected flow graphs to recover from bad/unexpected outcomes mid-execution
- **Exam & quiz generation** — Creates multiple-choice and essay exam batteries probing how a skill handles specific situations, used to evaluate performance across models and fine-tunes
- **Improvement note-taking** — Captures failure patterns, patches, and improvement items as structured YAML issues during and after evaluation runs
- **Regression tracking** — Baseline comparison across runs, detecting regressions and improvements with diff reports
- **Model benchmarking** — Compare the same skill's performance across different models, temperatures, and configurations

## Core Philosophy

1. **Skills are testable software** — A skill is a prompt program; it deserves the same rigor as code: test suites, regression detection, and CI gating
2. **Flows are contracts** — The directed graph of expected actions is a behavioral contract; deviations are bugs, not personality
3. **Recovery is part of evaluation** — How a skill recovers from unexpected state is as important as how it handles the happy path
4. **Exams probe understanding, not recall** — Multiple-choice and essay questions test whether a skill's reasoning matches its stated methodology, not whether it parrots its docs
5. **Many models, one truth** — The same eval suite run across models reveals where skill design depends on specific model capabilities vs. where it's robust

## When to Use This Skill

- **Evaluating a skill before release** — Run the full eval suite against a new or updated skill
- **Comparing model performance** — Benchmark how the same skill performs on Opus vs. Sonnet vs. Haiku vs. third-party models
- **Diagnosing skill failures** — Interactive debugging session where the evaluator guides the skill through a task and captures where it goes wrong
- **Creating eval datasets** — Author task scenarios, exam questions, and quiz batteries for any skill in the ecosystem
- **Regression testing** — Re-run evals after skill updates and compare against baselines
- **Skill improvement iteration** — Structured capture of issues, patches, and improvement items feeding back into skill-engineer

## Eval Registry Format

All eval data lives under `~/.claude/evals/{skill-name}/`:

```
~/.claude/evals/{skill-name}/
  eval.yaml                    # Eval suite metadata
  scenarios/
    {scenario-name}.yaml       # Task scenario with directed flow graph
  exams/
    multiple-choice/
      {topic}.yaml             # Multiple-choice question batteries
    essay/
      {topic}.yaml             # Essay / free-response questions
  flows/
    {scenario-name}.md         # Generated Mermaid flow diagrams
  results/
    {run-id}/
      run.yaml                 # Run metadata (model, config, timestamp)
      scenario-results.yaml    # Per-scenario pass/fail with details
      exam-results.yaml        # Per-exam scores
      issues.yaml              # Issues found during run
      recovery-log.yaml        # Recovery actions taken
      notes.md                 # Free-form evaluator notes
  baselines/
    baseline.yaml              # Reference run for regression detection
  issues/
    issues.yaml                # Cross-run issue tracker
    patches/
      {patch-id}.yaml          # Suggested skill patches
```

## YAML Schemas

Complete schema definitions for every eval YAML type live in **[references/eval-data-structures.md](references/eval-data-structures.md)** — do not author eval files from memory; copy the schemas there.

| Type | Purpose | Key fields |
|------|---------|-----------|
| `eval.yaml` | Suite metadata | dimensions scored, pass thresholds, `models_to_test` |
| Scenario YAML | One task under test | preconditions, instruction, directed flow graph (nodes + recovery paths), success criteria, scoring weights |
| Exam YAML (multiple-choice) | Knowledge probes | options with `distractor_type`, difficulty distribution, probes |
| Exam YAML (essay) | Reasoning probes | expected elements, scoring rubric (completeness/accuracy/order/nuance) |
| Issues YAML | One defect | severity, category, expected vs actual, recovery outcome, suggested patch |
| Run Results YAML | One run | per-scenario pass/fail, exam scores, dimension scores, regression delta vs baseline |
| Recovery Log YAML | Intervention record | deviation type, strategy, evaluator message, outcome |
| Patch YAML | Suggested skill fix | file, type, description, status |

Starter files for each type ship in `assets/` (see Bundled Resources below).

## Evaluation Modes

> **No eval CLI ships with this skill.** The `eval-prepare` / `eval-run` / `eval-dialogue` / `eval-exam` / `eval-compare` commands sometimes referenced in eval discussions are **planned automation — not yet shipped** (no binaries on PATH). Execute the equivalent procedure manually, as described in each mode below: author the YAML per the references, run the eval as an interactive agent session, and write results files per `references/eval-data-structures.md`.

### Mode 1: Autonomous Scenario Execution

The evaluator runs scenarios autonomously, executing the skill's workflow and comparing against expected flow graphs.

**Manual procedure:**
1. **Prepare** — Author `eval.yaml` and scenario YAML from the skill's docs/playbook per `references/scenario-authoring.md`; write to `~/.claude/evals/{name}/`
2. **Run** — For each scenario, execute the skill's workflow (directly or via a runner agent), compare each executed step against the expected flow graph, and intervene per recovery paths when outcomes deviate
3. **Record** — Write per-scenario pass/fail and scores to `results/{run-id}/scenario-results.yaml` (schema in `references/eval-data-structures.md`)
4. To target a specific scenario or model, run just that scenario, or re-run the suite with the target model configured in `eval.yaml` → `models_to_test`

### Mode 2: Interactive Dialogue Evaluation

The evaluator acts as a team lead, sending instructions to a teammate (or sub-agent) running the skill under test. Uses expected flow to guide, recover, and take notes.

**Manual procedure:**
1. Load the scenario's flow graph and open a dialogue with the agent running the skill (SendMessage / task delegation)
2. Deliver the task instruction; compare each response against the expected flow; on deviation, apply the matching recovery path (see `references/recovery-protocol.md`)
3. To resume a failed run, start from the recorded failure point in `recovery-log.yaml` rather than re-running from scratch
4. Log every intervention and outcome to `results/{run-id}/recovery-log.yaml`

### Mode 3: Exam Battery

Multiple-choice and essay exams testing the skill's knowledge and reasoning without full execution.

**Manual procedure:**
1. Author exam YAML per `references/exam-design.md` (or use the templates in `assets/`) into `~/.claude/evals/{name}/exams/`
2. Administer: pose each question to the skill under test (in an isolated session so its own docs don't leak answers), collect responses
3. Score: multiple-choice by option correctness; essays against the question's rubric
4. Record to `results/{run-id}/exam-results.yaml`
5. For a cross-model comparison, repeat steps 2–3 once per model and keep results in separate run-ids

### Mode 4: Regression & Comparison

Compare runs across time or models.

**Manual procedure:**
1. **Baseline compare** — Diff the current `run.yaml` summary/dimension scores against `baselines/baseline.yaml`; flag any dimension delta below `regression_delta` from `eval.yaml`
2. **Model compare** — Tabulate dimension scores across run-ids (one per model); report per-dimension winners and gaps
3. **Trend** — Read `run.yaml` files across `results/*/` in timestamp order; summarize score trajectory per dimension
4. **Set baseline** — After a run you want as the new reference, copy its results to `baselines/baseline.yaml`

## Workflow

| Phase | Activity | Output |
|-------|----------|--------|
| 1. Prepare | Parse skill docs, generate scenarios & exams | `eval.yaml`, `scenarios/`, `exams/` |
| 2. Execute | Run scenarios against skill, dialogue with skill runner | `results/{run-id}/` |
| 3. Examine | Administer exam batteries | `exam-results.yaml` |
| 4. Analyze | Score results, detect regressions | `run.yaml` summary |
| 5. Report | Generate report with issues and patches | `notes.md`, `issues/` |
| 6. Iterate | Feed improvement items back to skill-engineer | `patches/` |

## Quick Start Guides

(All steps are manual — no eval CLI exists; see the note under Evaluation Modes.)

### Evaluate an Existing Skill
1. Author the eval suite: derive `eval.yaml`, scenarios, and exams from the skill's docs (Mode 1 step 1; `references/scenario-authoring.md`)
2. Review authored scenarios and exams in `~/.claude/evals/<name>/`
3. Execute all scenarios (Mode 1 steps 2–3)
4. Administer the exam battery (Mode 3)
5. Record results to `~/.claude/evals/<name>/results/{run-id}/` and review

### Interactive Debug Session
1. Identify failing scenario from a previous run's `scenario-results.yaml`
2. Open an interactive dialogue with the skill runner, resuming from the recorded failure point (Mode 2)
3. Walk through the flow with the skill runner, capturing recovery attempts
4. Notes captured to `recovery-log.yaml`

### Model Comparison
1. Run the full eval suite once per model (Mode 1), each in its own run-id — configure the target model via `eval.yaml` → `models_to_test` (e.g. claude-opus-5, claude-sonnet-5, claude-haiku-4-5)
2. Compare dimension scores across run-ids (Mode 4)
3. Review dimension-by-dimension comparison

### Create Custom Exam Battery
1. Create `~/.claude/evals/<name>/exams/multiple-choice/<topic>.yaml`
2. Follow the schemas in `references/eval-data-structures.md` and patterns in `references/exam-design.md`
3. Administer and score per Mode 3

## Reference Guide

| Task | Read |
|------|------|
| Understanding eval data structures | `references/eval-data-structures.md` |
| Scenario authoring guide | `references/scenario-authoring.md` |
| Exam question design | `references/exam-design.md` |
| Recovery protocol | `references/recovery-protocol.md` |
| Scoring methodology | `references/scoring-methodology.md` |
| Model comparison guide | `references/model-comparison.md` |
| Agent execution workflows | `references/agent-playbook.claude-code.md` |
| Full worked example | `references/worked-example-skill-eval.md` |

## Related Skills

- **skill-engineer** — Build and improve skills based on eval feedback
- **site-walkthrough** — Directed graph flows, persona-driven evaluation, and issue tracking patterns
- **agentic-harness-engineer** — Eval framework patterns, scoring functions, and CI integration

## Bundled Resources

### References

- [eval-data-structures.md](references/eval-data-structures.md) — Complete schema reference for all YAML types
- [scenario-authoring.md](references/scenario-authoring.md) — How to write effective task scenarios with flow graphs
- [exam-design.md](references/exam-design.md) — Multiple-choice and essay question design patterns
- [recovery-protocol.md](references/recovery-protocol.md) — Interactive recovery: when and how to intervene
- [scoring-methodology.md](references/scoring-methodology.md) — Dimension weights, scoring functions, thresholds
- [model-comparison.md](references/model-comparison.md) — Cross-model benchmarking methodology
- [agent-playbook.claude-code.md](references/agent-playbook.claude-code.md) — Agent-executable workflows
- [worked-example-skill-eval.md](references/worked-example-skill-eval.md) — Full walkthrough: evaluating a skill end-to-end

### Assets

- [eval-yaml-template.yaml](assets/eval-yaml-template.yaml) — Starter eval.yaml
- [scenario-yaml-template.yaml](assets/scenario-yaml-template.yaml) — Starter scenario with flow graph
- [multiple-choice-template.yaml](assets/multiple-choice-template.yaml) — Starter MC question battery
- [essay-template.yaml](assets/essay-template.yaml) — Starter essay question battery
- [issues-yaml-template.yaml](assets/issues-yaml-template.yaml) — Issue tracker template
- [run-results-template.yaml](assets/run-results-template.yaml) — Run results template
- [eval-scorecard.md](assets/eval-scorecard.md) — Human-readable scorecard for recording results
- [project-tracker.md](assets/project-tracker.md) — Eval suite project tracker
