# Readiness Gate R1–R7 & Constraint Precedence — inline restatement

Self-contained restatement of the story-to-release skill's two backbone structures, for
runs executing without that skill installed. Mirrors its SKILL.md; if the skill IS
installed, prefer it and use this only as a cross-check.

## Story-Readiness Gate (m1 exit)

A story proceeds only when every row passes — or is explicitly waived with user consent
recorded in `grooming.md`'s Waiver Log (who, when, why).

| # | Gate | Pass condition | On fail |
|---|------|----------------|---------|
| R1 | Identity | Story has ID + title and lives at `project-management/user-stories/{story_ref}.md` | Route to the story generator; stop |
| R2 | Persona link | ≥1 persona ID in frontmatter; every linked persona file exists | Ask user to link; do NOT invent a persona |
| R3 | Testable criteria | Every criterion is Given/When/Then and observable | Rewrite criteria WITH the user; log originals |
| R4 | Sized | Complexity S/M/L; XL must be split first | Split along criterion or persona seams; record child refs |
| R5 | Unambiguous | No open question that changes implementation shape | Surface ambiguity log; get answers or park with user sign-off |
| R6 | Screen mapping | Screens touched exist in `screens/` or are declared net-new | Note gap; net-new screens flagged in plan |
| R7 | Dependency clear | "Depends on US-XXX" stories shipped or explicitly out of scope | Re-order backlog or narrow scope with the user |

Simple CRUD stories: R3 accepts a one-line GWT triple per criterion covering the happy
path; edge-case criteria may be noted as deferred to implementation testing.

## Constraint-Source Precedence (m2)

When constraint sources conflict, the higher rank wins. Every constraint bullet in
`constraints.md` cites its rank as `[rank N]`.

| Rank | Source | Examples | Conflict behavior |
|------|--------|----------|-------------------|
| 1 | Acceptance criteria (the story) | "then metrics render within 2s" | Never overridden |
| 2 | Accessibility floor | WCAG 2.2 AA, 4.5:1 contrast, keyboard nav | Never overridden; beats style guide if the guide violates it |
| 3 | Persona constraints | novice → progressive disclosure; mobile-first → touch targets | Overridden only by ranks 1–2, with log entry |
| 4 | Project style guide / design tokens | colors, spacing, component variants, engine YAML tokens | Overridden only by ranks 1–3, with log entry |
| 5 | Screen/component inventory | reuse documented components before inventing | Advisory — deviations logged |
| 6 | General platform conventions | framework idioms, house code style | Fills gaps only |

## Verification matrix shape (m5)

One row per (persona × criterion). A story ships only when every row is PASS or
explicitly waived by the user.

| Criterion | Persona | Walkthrough result | Style conformance | Edge cases | Verdict |
|-----------|---------|--------------------|-------------------|------------|---------|
| AC-1 | P-003 (novice admin) | Reached metric cards in 2 clicks, labels self-explanatory | Tokens ✓, spacing ✓ | Empty-data state ✓ | PASS |
| AC-2 | P-003 | Export button below fold at 1366px | ✓ | Small viewport ✗ | FAIL → fix |
