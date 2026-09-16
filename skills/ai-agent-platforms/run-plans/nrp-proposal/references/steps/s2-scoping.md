# s2 — Scoping: work breakdown & effort estimate

Goal: translate the requirements inventory into deliverables and effort, before any
pricing conversation. Produce/update `{runs_dir}/estimate.md`, starting with:

```markdown
## Work breakdown
| ID | Task | Optimistic h | Likely h | Pessimistic h | Expected h | Rate |
|----|------|--------------|----------|---------------|------------|------|
| T1 | <phase/task> | | | | <computed> | <hourly rate or 0 for fixed-fee lines> |

## Deliverables (draft)
| ID | Deliverable | Format | Acceptance criterion | Milestone |
|----|-------------|--------|----------------------|-----------|
| D1 | | | | |
```

## Method

1. **Decompose top-down**: phases → tasks. Each task should be one estimate-sized unit
   (hours to days, not weeks). Derive phases from the R-items: every must/should
   requirement maps to at least one task, and every task traces to a requirement — a
   task with no requirement is scope creep you'd be selling; a requirement with no task
   is a deliverable you haven't priced.
2. **Three-point estimate per task**: Expected = (Optimistic + 4×Likely + Pessimistic) / 6,
   rounded to 0.5h. The Pessimistic column is where estimation honesty lives — if it
   equals Likely, you didn't think about failure modes.
3. **Deliverables draft**: apply the STAMP test to each — Specific (a concrete thing,
   not an activity), Testable (acceptance objectively verifiable), Assignable, 
   Measurable, Priced (maps to a milestone/payment). "High-quality code" fails;
   "REST API with 12 endpoints per specification, all integration tests passing" passes.
4. **Dependencies & assumptions**: list client obligations (feedback within N days,
   system access), third-party dependencies, and sequential constraints. These feed the
   proposal's Assumptions section and are the contractual basis for future change
   orders.

## Rates

Use {inputs.pricing_basis}. Under the default (hourly, rate TBD), put the intended rate
per role in the Rate column and note that the Investment section will quote it as a
range. If the basis is a fixed budget, set Rate to the effective hourly implied by the
budget — the math gate still has to close.

Keep the Total for s4: this step does not write pricing sections; s4 applies the
pricing model and does the math.
