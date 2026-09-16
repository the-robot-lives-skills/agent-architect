# s5 — Internal review checklist

Goal: catch what a client would catch, before the client does. Run every check below,
fix what fails, and record the outcome in `{runs_dir}/review-notes.md`:

```markdown
# Review — proposals/<slug>/proposal.md (<date>)
| Check | Result | Fix applied |
|-------|--------|-------------|
| scope completeness | pass/fail | <what changed, or "none"> |
| ... | | |
```

A check you did not run is not a pass — record honest results; the gate wants the notes
file non-empty, not uniformly green.

## The checks

1. **Scope completeness** — every R-item in discovery notes has a corresponding
   deliverable/task; nothing in scope lacks a deliverable row.
2. **Scope-price alignment** — the Investment figures match estimate.md exactly
   (spot-check base and price); price is justified by scope, not asserted.
3. **Acceptance criteria are outcomes** — read each criterion in the D-table and
   confirm it states an observable, testable result, not an activity. "Team will
   develop the API" is an activity; "API passes the 12-endpoint integration suite"
   is an outcome. The m4 gate has the runner quote each criterion and make this call.
4. **TBD sweep on priced sections** — `## Investment` must contain no TBD/TBC. The
   gate greps the section; also eyeball Timeline and Next steps for dates you never
   committed to.
5. **Exclusions clarity** — each out-of-scope item would stop a reasonable person from
   assuming it's included ("mobile app is not included", not "as discussed").
6. **Timeline realism** — buffer present, dependencies sequential, no impossible
   parallelism, client obligations (review turnaround) reflected in the dates.
7. **Consistency** — same totals, dates, names, and deliverable IDs everywhere;
   the D-table milestones match the milestone schedule.
8. **Assumptions coverage** — every `assumption:` row from the unknowns table appears
   in the Assumptions section; nothing is assumed in the prose that isn't stated.
9. **Tone & client language** — professional, confident, client's terminology; no
   internal jargon or codenames.
10. **Call to action** — Next steps names a specific action with a specific date.

## Then

Apply fixes to the proposal (this step may edit any section — full rewrites, stays
idempotent), re-run both bundled checkers, and finish review-notes.md. m4's final gate
re-runs sections-check.sh so polish edits cannot drop a section.
