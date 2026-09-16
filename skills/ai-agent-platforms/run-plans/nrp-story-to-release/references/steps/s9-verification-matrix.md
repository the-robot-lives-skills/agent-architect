# s9 — Verification matrix (the hard gate)

Goal: `conformance.md` proves the story does what it claims FOR EACH PERSONA, with
quoted evidence. This is the gate the story ships on — a row without evidence is FAIL,
not PASS.

## Build the matrix

Rows = (persona in scope × acceptance criterion). Personas in scope: every persona
linked in the story frontmatter, intersected with `inputs.personas_in_scope` when that
was provided.

| Criterion | Persona | Walkthrough result | Style conformance | Edge cases checked | Verdict |
|---|---|---|---|---|---|
| AC-1 | P-003 (novice admin) | Reached metric cards in 2 clicks, labels self-explanatory | C-03 ✓, C-07 ✓ | Empty-data ✓ | PASS |

## Walk each cell

As that persona — their device, expertise, patience — exercise the criterion against the
merged develop build (or a local run of the merge commit) and record the outcome
verbatim in the Walkthrough cell. Quote what the persona saw/did; "works" is not
evidence.

## Style conformance audit (`## Style` section)

Audit the built feature against the FROZEN constraints.md snapshot. Every deviation
(rank 3–6, from the Amendments log) gets a justified/fix verdict with the amendment ref.
A deviation that was never logged is a FAIL row, not a discovery to absorb.

## Edge-case battery

Per persona where relevant: accessibility (keyboard-only, contrast, screen reader),
device (min supported viewport, touch targets), expertise (no-docs first run). Record
which battery items applied and their outcomes.

## Verdict discipline

- PASS requires quoted evidence in the row.
- FAIL → s10 (fix loop or user waiver). Do not soften a FAIL to PASS.
- WAIVED appears only via s10 with consent recorded in the row.

Done when the matrix is complete (row count = personas × criteria), no row reads FAIL,
and the `## Style` audit section exists.
