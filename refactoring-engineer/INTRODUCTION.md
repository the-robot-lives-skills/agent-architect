---
skill: refactoring-engineer
version: "1.0"
compatible_with: [claude-code, claude-teams, codex, grok]
last_updated: 2026-08-31
---

# Introduction — Refactoring Engineer

## Summary

This skill restructures existing code without changing its behavior, with a
specialty in decomposing large refactors so that multiple agents can execute
them concurrently without conflicts. It works seam-first: identify where the
code can be divided, define and freeze the target interfaces, pin current
behavior with contract tests, and route a shim layer through the legacy
implementation so parallel tracks can rebuild internals against a stable
contract. It carries the Fowler Refactoring (2nd ed) mechanics, the PoEAA
layering patterns, and the GoF catalog — applied as refactor destinations
justified by smells, never as reflex decorations. A tunable size-budget and
DRY/WET doctrine keeps the result clean without over-engineering, and an
integration-gate protocol verifies that independently refactored tracks
compile and pass tests together before the shims come out.

## Input Contract

```yaml
inputs:
  arguments:
    - name: target
      type: file | directory | module | symbol
      required: true
      description: the code to refactor (a repo path, module, class, or function)
    - name: goal
      type: string
      required: false
      description: >-
        desired end state, e.g. "split for 4 parallel agents",
        "strangler-migrate to new payment client", "enforce budgets",
        "extract repository layer". Defaults to a survey with recommendations.
    - name: budget_overrides
      type: map
      required: false
      description: per-codebase budget table overrides (see SKILL.md §Size Budget Defaults)
    - name: parallel_agents
      type: integer
      required: false
      description: number of parallel tracks to plan for (default 2–4)
  file_conventions:
    - operates in-place on the target repo/checkout; reads the existing test suite as ground truth
    - artifacts (tracker, worksheet, ownership matrix) are copied from assets/ into the project or scratch area
    - contract tests are written in the project's existing test framework — no new framework is introduced
  context_expectations:
    - the ability to run the project's build and test suite (directly or via CI) is assumed for any decomposition work
    - a history signal (git log/blame) improves hotspot detection but is not required
    - for parallel decomposition, a coordinator session holds the frozen interfaces and ownership matrix
```

## Output Contract

```yaml
outputs:
  artifacts:
    - seam inventory + interface contracts (assets/decomposition-worksheet.md, filled)
    - ownership matrix: file → owner → track → merge order (assets/ownership-matrix-template.md, filled)
    - contract tests pinning pre-refactor behavior
    - shim layer code (new interface delegating to legacy implementation)
    - refactored code, per-track or whole
    - shim removal record once callers are 100% migrated
    - updated project tracker (assets/project-tracker.md)
  side_effects:
    - commits on the target repo (one logical move per commit; behavior-preserving steps isolated from behavior-changing steps)
    - contract tests added to the project's test suite (intentionally durable)
    - no infra, config, or CI changes unless the integration gate requires wiring one
  handoff:
    - merge order and gate results handed to the coordinating session or CI pipeline
    - unresolved budget violations or seam risks reported with recommendations, not silently deferred
```

## Conventions

```yaml
conventions:
  naming:
    - shims named <Target>Shim / <Legacy>Adapter or route-by-flag <Feature>Route
    - tracks named track-1..N with one owner each; branches track-N/<short-name>
    - contract test suites named <Module>ContractTests
  structure:
    - one logical Fowler move per commit; never mix "move code" and "change behavior" in one commit
    - interfaces freeze at signature + semantics level before track assignment; changes afterward go through the coordinator
  anti_patterns:
    - assigning parallel work before interfaces are frozen ("parallel first, contract later")
    - adding a GoF pattern with no smell behind it
    - abstraction that costs more to read than the duplication it replaces
    - removing a shim before caller migration reaches 100%
    - silent budget overrides — record every override in the worksheet
```

## Reading Order

| Order | File | Why |
|---|---|---|
| 1 | `INTRODUCTION.md` | contracts and conventions (this file) |
| 2 | `SKILL.md` | philosophy, pipeline, budgets, quick starts |
| 3 | `references/agent-playbook.claude-code.md` | executable workflows for the four core jobs |
| 4 | task-matched references | Fowler catalog, PoEAA, GoF mapping, decomposition, shims, budgets |
| 5 | `references/worked-example-*.md` | end-to-end narratives before first real run |
| 6 | `assets/*.md` | fillable artifacts used during execution |
