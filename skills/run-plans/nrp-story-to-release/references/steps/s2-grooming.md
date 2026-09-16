# s2 — Grooming sweep

Goal: the four sections the readiness gate (s3) reads are filled — Complexity, Screens,
Ambiguity, Dependencies.

## Complexity (R4 input)

Classify S/M/L/XL by scope: number of screens touched, new components, data/API changes.
XL stories DO NOT proceed — split along criterion or persona seams, draft child story
files for user approval, and record the child refs in grooming.md; the parent is then
re-classified. Simple CRUD = S.

## Screens (R6 input)

List every screen the story touches:

```markdown
## Screens
- screens/dashboard.md (existing)
- net-new: screens/export-modal.md
```

A screen that doesn't exist in `project-management/screens/` must be declared
`net-new:` explicitly — that flag carries into plan.md (m3), it is not a failure.

## Ambiguity (R5 input)

Sweep for: undefined terms; unstated states (empty/error/loading/denied); permission
edges; the title-drift item from s1. Each entry:

```markdown
## Ambiguity
- AMB-1: "recent" undefined — proposed default: last 7 days — [OPEN | ANSWERED: <answer> | PARKED: <user sign-off>]
```

Open ambiguities that would change the implementation SHAPE will fail R5 in s3. Cosmetic
unknowns may ride with a proposed default, noted as such.

## Dependencies (R7 input)

List every `depends on US-XXX` (frontmatter or body). For each, check whether the
dependency is merged on origin/develop (`gh pr list --head feature/US-XXX --state
merged`, or grep the develop log) or explicitly out of scope. Record the disposition —
"unknown" is a fail at the gate, not a pass-in-waiting.

Done when all four sections exist; the gate (s3) then scores them.
