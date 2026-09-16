# s2 — Enumerate critical user paths and fill the gap table

Fill the gap table in `test-hardening/{inputs.repo_name}/test-gap-inventory.md`. This
table is the contract for everything downstream: s3 tiers it, s6 implements its
critical rows.

## Where paths come from

1. **Routes**: the app's router (Elixir: `router.ex`; JS: route definitions) — every
   GET page a user can reach is a candidate.
2. **Money/identity paths**: signup, login/SSO, the one or two flows the product
   exists for (for tracktimo: track time, edit an entry; for a content site: read the
   primary content, submit the primary form).
3. **Persona check**: for each named persona/user, the 2–3 things they do daily. If a
   persona's daily loop has no row, the table is not done.

Aim for **5–12 rows**. More than that means you are listing features, not critical
paths — cut to the paths whose breakage a user would notice within one session.

## The rules for each row

- **Current coverage**: non-empty for EVERY row. `none` is a valid and expected entry
  for apps this plan targets; a blank cell is a gate failure. Cite what exists —
  "unit test `entries_test.exs` only, no UI path" beats "partial".
- **Risk if broken**: one concrete sentence ("users cannot log in at all"), not
  adjectives ("critical").
- **Planned tier**: `smoke`, `critical`, `full`, or `none (justified)`. Smoke = "the
  app is up and the front door works". Critical = a full user path. `none` is allowed
  only with a one-line justification (e.g. admin-only path, covered by backend tests).

> Test-design depth (itinerary graphs, jump-to-SUT, fixture seams) lives in
> **sdet-engineer** (`references/ui/`); this table needs the outcomes of that thinking,
> not the process.
