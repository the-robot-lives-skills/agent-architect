# Decomposition Worksheet

> Fill during pipeline stages 2–3 (seams, interfaces) and re-check at stage 7. Companion to `ownership-matrix-template.md`.

```yaml
target:
  module:
  current_size:      # lines / classes / public functions
  budget_overrides:  # [] — each: {budget: default → new, reason: "..."}
```

## 1. Seam Inventory

| # | Seam | Type (interface/data/temporal) | What crosses it | Pins (test name / contract) | Risk (low/med/high) | First move |
|---|---|---|---|---|---|---|
| 1 |  |  |  |  |  |  |
| 2 |  |  |  |  |  |  |
| 3 |  |  |  |  |  |  |

Risk notes: high = dynamic dispatch/string keys/greppable-reference gaps; med = cross-cutting helpers; low = clean call boundaries.

## 2. Interface Contracts

| Interface | Consumers today | Semantics notes | Error shapes | Frozen? (rev) |
|---|---|---|---|---|
|  |  |  |  |  |

Per-interface detail (copy per interface):

```yaml
interface:
  name:
  operations:       # [{signature, semantics, errors}]
  invariants:       # assertions contract tests must hold
  pinned_quirks:    # legacy warts preserved for now — revisit post-cutover
  revision_history: # [{rev, change, reason, tracks rebased}]
```

## 3. Contract Test Plan

| Behavior pinned | Test name | Legacy output asserted | Quirk? (yes/no) |
|---|---|---|---|

Coverage checks: [ ] happy paths  [ ] error shapes  [ ] nil/boundary inputs  [ ] side effects (writes, events)

## 4. Budget Audit (run at stage 2 baseline and stage 7 re-check)

| Unit | Kind | Size | Budget | Status (ok/violation) | Action |
|---|---|---|---|---|---|

## 5. Over-Cleaning Watchlist

| Candidate | Violation type (see size-budgets-and-style.md §Forbidden list) | Sanctioned seam reason? (y/n) | Decision |
|---|---|---|---|
