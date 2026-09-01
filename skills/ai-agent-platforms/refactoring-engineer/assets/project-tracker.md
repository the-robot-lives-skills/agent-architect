# Refactor Project Tracker

> Fill per refactor project. One row per pipeline stage (see SKILL.md §The Pipeline). Keep it in the project repo or the coordinating workspace.

```yaml
project:
  name:            # e.g. "orders-service-split"
  target:          # repo / module path
  goal:            # survey | decompose | strangle | audit
  parallel_tracks: # N
  started:         # YYYY-MM-DD
  coordinator:     # session / agent / person
```

## Phase Tracker

| # | Phase | Status (todo/active/blocked/done) | Owner | Key artifact | Gate to next |
|---|---|---|---|---|---|
| 1 | Survey |  |  | hotspot + smell inventory | verdict = refactor now |
| 2 | Seams identified |  |  | seam list w/ types + risk | every seam testable |
| 3 | Interfaces + contract tests |  |  | frozen interface defs, contract suite green | contracts pin current behavior |
| 4 | Shim layer |  |  | shim code, zero caller changes | full suite green w/ shim |
| 5 | Ownership matrix |  |  | filled matrix, conflict check passed | zero file overlap |
| 6 | Parallel tracks |  |  | N track branches | all tracks report done |
| 7 | Integration gate |  |  | sequential merges, whole-suite green | single green tree |
| 8 | Caller migration |  |  | migration log, batches × commits | 0 references to legacy |
| 9 | Shim removal |  |  | removal checklist complete | clean final gate |

## Blockers / Interface Change Requests

| Date | Track | Request | Decision | Interface rev |
|---|---|---|---|---|

## Session Log

| Date | Session | What happened | Next |
|---|---|---|---|
