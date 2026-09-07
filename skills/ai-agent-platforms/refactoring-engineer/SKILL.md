---
name: refactoring-engineer
description: >-
  Orchestrate safe, high-parallelization refactors: define target interfaces
  first, ship shim layers, decompose non-overlapping agent work tracks, gate
  integration, and cut over strangler-style — backed by the Fowler catalog,
  PoEAA layering, and judiciously applied GoF patterns. Use this skill when
  splitting a legacy module for parallel agents, strangler-migrating a hot
  path, extracting a repository/service layer, taming god-objects or
  conditional soup, or enforcing size budgets on a PR — even if they don't
  say 'refactor'. Not for greenfield feature implementation (story-to-release)
  or general multi-project planning (agentic-project-manager).
extended_description: >-
  Doctrine: seams before splits — a refactor that cannot name its seams
  cannot be parallelized. Interfaces are the contracts that make parallel
  agent tracks conflict-free: freeze the target interface, pin its behavior
  with contract tests, route a shim through the legacy implementation, then
  let non-overlapping tracks rebuild internals against the frozen seam.
  Patterns (GoF, PoEAA) are refactor *destinations* reached because a smell
  demands them — never reflex additions. Size budgets (file ≤400, function
  ≤40, params ≤4, nesting ≤3) are tunable guardrails, not straitjackets.
  DRY has a stopping rule: duplication that diverges is the enemy, not
  duplication per se; when wet is clearer, stay wet.
---

# Refactoring Engineer

Improve structure without changing behavior — alone, or as a fleet of parallel agents working behind a frozen interface.

## Overview

- **Interface-first orchestration** — define the new interface, ship a shim honoring it over the old implementation, then assign parallel agents non-overlapping tracks against the frozen contract
- **Seam identification** — find the data, interface, and temporal seams where a codebase can be split without lockstep coordination
- **Catalog-driven moves** — Fowler's Refactoring (2nd ed) mechanics and PoEAA layering patterns applied as sequenced, commit-per-step transformations
- **Judicious pattern mapping** — GoF patterns as destinations justified by smells (conditional soup → Strategy; incompatible shapes → Adapter), with an explicit anti-pattern catalog
- **Size budgets & style doctrine** — tunable limits (file/function/params/nesting) plus a DRY/WET decision framework that knows when duplication is the cheaper contract
- **Integration gating** — contract tests pin behavior before the split; whole-build gates and sequential merge order verify the fleet's output

## Core Philosophy

1. **Seams before splits.** Never assign refactor work until the seams are named. A seam is a place where behavior is pinned by a test and ownership can be divided — no seam, no track.
2. **Interfaces are contracts for parallelism.** The interface is not an aesthetic preference; it is what lets four agents edit four file sets without a single merge conflict. Freeze it, test it, then parallelize behind it.
3. **Patterns are destinations, not decorations.** Reach for Adapter/Strategy/Repository because a concrete smell and a concrete cost justify the move — never to make the code "more enterprise." One justified pattern beats five speculative ones.
4. **Wet is better when wet is clearer.** Rule of three before abstraction. Duplication is only a defect when it *diverges*; an abstraction that costs more to understand than the copies cost to read is a net loss.
5. **Budgets are guardrails, not straitjackets.** Defaults (file ≤400 lines, function ≤40, params ≤4, nesting ≤3) catch drift; a documented override beats a contorted split to satisfy an arbitrary number.

## When to Use This Skill

- **Legacy module split for parallel agents** — a 1–5k line service/module that four agents could rewrite concurrently if someone drew the seams and froze the interface
- **Strangler migration of a hot path** — route traffic through a new interface backed by the old implementation, migrate callers incrementally, delete the old path when coverage reaches 100%
- **Layering repair** — business logic entangled with persistence/transport; extract Repository, Gateway, or Service Layer per PoEAA
- **God-object / god-file decomposition** — a class or file doing five jobs; Extract Class / Move Function with an ownership matrix
- **Conditional soup** — nested type/flag switches; map to Strategy/State/polymorphism only when the switch actually churns
- **Budget or style enforcement** — a PR review pass measuring against the budget table and the over-cleaning forbidden list

## Anti-Scope

- **Greenfield feature implementation** — building new user stories from a spec → `story-to-release`
- **General multi-project/task DAG planning** — the project-level decomposition and fleet assignment *above* the code level → `agentic-project-manager`. This skill owns decomposition *within* a codebase
- **Agent harness/loop implementation** — building the runner that executes the tracks → `agentic-harness-engineer`
- **CI/CD pipeline design** — the integration gate is a contract this skill *consumes*; the pipeline that runs it → `devops-engineer`
- **Authoring the test suite itself** — E2E/UI or broader test design → `sdet-engineer` (contract tests here pin behavior, they are not a test strategy)

## The Pipeline

Canonical refactor orchestration, from survey to strangler completion:

```mermaid
graph TD
    S[1. Survey<br/>map modules, hotspots, smells, sizes] --> SE[2. Identify seams<br/>data / interface / temporal]
    SE --> IF[3. Define target interfaces<br/>+ contract tests pinning behavior]
    IF --> SH[4. Ship shim layer<br/>new iface delegating to old impl]
    SH --> OM[5. Ownership matrix<br/>non-overlapping file sets per track]
    OM --> PT[6. Parallel refactor tracks<br/>against frozen interfaces]
    PT --> IG[7. Integration gate<br/>whole build + tests, sequential merge]
    IG -- fail --> OM
    IG -- pass --> MC[8. Migrate callers<br/>to the new interface]
    MC --> RS[9. Remove shims<br/>strangler complete]
```

Stage contracts:

| Stage | Input | Output | Failure mode it prevents |
|---|---|---|---|
| Survey | repo access | hotspot map + smell inventory | refactoring code nobody changes |
| Seams | hotspot map | seam list w/ type + risk | tracks that can't be divided |
| Interfaces + contract tests | seam list | frozen interface + behavior-pinning tests | parallel tracks drifting semantics |
| Shim layer | interface | pass-through adapter over legacy impl | big-bang cutover |
| Ownership matrix | file inventory + tracks | file→owner→track→merge-order grid | two agents editing one file |
| Parallel tracks | matrix + frozen iface | per-track refactored code | merge conflicts, semantic drift |
| Integration gate | all track branches | green whole-build + full tests | "works on every branch, broken together" |
| Caller migration | merged tree | callers on new interface | zombie dual paths |
| Shim removal | 100% migration | legacy path deleted | permanent strangler scar tissue |

## Size Budget Defaults

Tunable per codebase — record overrides in `assets/decomposition-worksheet.md`. Full doctrine: `references/size-budgets-and-style.md`.

| Budget | Default | Override when |
|---|---|---|
| File | ≤ 400 lines | generated code; cohesive table-driven data |
| Class/module | ≤ 200 lines | — splitting it creates pass-through indirection |
| Function | ≤ 40 lines | a deliberate flat match/case table reads better split |
| Parameters | ≤ 4 | parameter-object would obscure a natural call shape |
| Nesting depth | ≤ 3 | guard-clause extraction would obscure the case logic |
| Public surface per module | ≤ ~10 functions | — |

## DRY/WET Decision Rules

| Test | If yes | If no |
|---|---|---|
| Have the same logic appeared 3+ times? | abstract it | tolerate the copies |
| Would the two copies plausibly diverge (different rate of change, different owners)? | keep them separate — duplication is honest | abstract |
| Is the abstraction simpler than the duplication it replaces? | abstract | stay wet |
| Does hiding it behind a function force the reader to jump elsewhere to understand one line? | inline (wet) | extract |
| Is it a magic constant with domain meaning? | name it | inline with comment |

**Divergence test (the core rule):** the enemy is duplication that drifts — two copies of "the validation rule" where one gets fixed. Duplication of *similar-looking but semantically independent* code (two DTO→form mappers for different forms) is cheaper than the shared abstraction that would couple them.

## Quick Start Guides

### Decompose a legacy module for parallel agents
1. Run `references/agent-playbook.claude-code.md` → Workflow 1 (Refactor Survey & Seam Identification)
2. Define the target interface + contract tests per `references/parallel-decomposition.md` §"Contract tests"
3. Fill `assets/decomposition-worksheet.md` and `assets/ownership-matrix-template.md`; verify zero file overlap
4. Assign tracks; gate per §"Integration gate protocol"

### Strangler migration of a hot path
1. Follow `references/shim-and-strangler.md` §"Shim patterns" to ship the pass-through shim
2. Migrate callers in dependency order per §"Caller migration order"
3. Execute the §"Shim removal checklist" when migration hits 100%
4. Full narrative: `references/worked-example-parallel-interface-first.md`

### Just enforce budgets on a PR
1. Measure against the budget table above (use `references/size-budgets-and-style.md` §"Enforcement heuristics" for split tactics)
2. Flag over-budget items *and* over-cleaning items per the forbidden list
3. Log findings in `assets/project-tracker.md`

### Map a smell to a pattern destination
1. Look up the smell in `references/gof-pattern-mapping.md` (GoF) or `references/enterprise-patterns-poeaa.md` (layering)
2. Confirm the move passes the "worth it" test in that reference
3. Sequence the catalog mechanics from `references/refactor-catalog-fowler.md`

## Reference Guide

| Task | Read |
|---|---|
| Agent role + execution workflows | `references/agent-playbook.claude-code.md` |
| Fowler move catalog + sequencing rules | `references/refactor-catalog-fowler.md` |
| PoEAA layering patterns as destinations | `references/enterprise-patterns-poeaa.md` |
| Smell → GoF pattern mapping + anti-patterns | `references/gof-pattern-mapping.md` |
| Seams, ownership matrix, contract tests, gates | `references/parallel-decomposition.md` |
| Shim patterns + strangler cutover | `references/shim-and-strangler.md` |
| Budgets, enforcement, DRY/WET, over-cleaning list | `references/size-budgets-and-style.md` |
| Legacy service split walkthrough (4 agents) | `references/worked-example-legacy-service-split.md` |
| Interface-first parallel decomposition walkthrough | `references/worked-example-parallel-interface-first.md` |
| Phase tracker for a running refactor project | `assets/project-tracker.md` |
| Seam inventory + interface contracts worksheet | `assets/decomposition-worksheet.md` |
| File→owner→track→merge-order grid | `assets/ownership-matrix-template.md` |

## Related Skills

- **agentic-project-manager** — interface-first DAG planning across projects; this skill applies the same doctrine *inside* one codebase
- **devops-engineer** — the CI pipeline that runs the integration gate; contract tests belong to this skill, the pipeline does not
- **agentic-harness-engineer** — building the agent harness that executes parallel tracks
- **sdet-engineer** — authoring the broader test suite (E2E and otherwise); contract tests here are a narrower behavior-pinning layer
- **story-to-release** — greenfield implementation of features, as opposed to restructuring what exists

## Bundled Resources

### Root
- `SKILL.md` — this file

### References
- `references/agent-playbook.claude-code.md` — role definition + Workflows 1–4 (survey, interface-first decomposition, strangler cutover, budget audit)
- `references/refactor-catalog-fowler.md` — Fowler 2nd ed mechanics grouped by kind, with sequencing rules
- `references/enterprise-patterns-poeaa.md` — Repository, Gateway, Service Layer, Unit of Work, DTO, Lazy Load, Data Mapper as refactor destinations
- `references/gof-pattern-mapping.md` — smell→pattern table + don't-add-patterns-without-a-smell warnings
- `references/parallel-decomposition.md` — seam types, ownership rules, contract tests, integration gate protocol
- `references/shim-and-strangler.md` — pass-through shims, route-by-flag, cutover order, removal checklist
- `references/size-budgets-and-style.md` — budget table, split heuristics, DRY/WET framework, forbidden over-cleaning list
- `references/worked-example-legacy-service-split.md` — 2000-line OrdersService split across 4 agents
- `references/worked-example-parallel-interface-first.md` — payment-gateway strangler migration

### Assets
- `assets/project-tracker.md` — phase tracker for a refactor project
- `assets/decomposition-worksheet.md` — seam inventory, interface contracts, budget audit
- `assets/ownership-matrix-template.md` — file ownership grid with conflict checks

> For the DAG-level planning that decides *which* refactor projects run and in what order, see **agentic-project-manager** (`SKILL.md`).

> For wiring the integration gate into CI so it runs on every track merge, see **devops-engineer** (`references/deploy-tiering-and-gates.md`).
