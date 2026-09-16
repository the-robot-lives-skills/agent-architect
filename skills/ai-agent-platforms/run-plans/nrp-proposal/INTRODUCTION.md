# INTRODUCTION — nrp-proposal

Canonical I/O contract for this run plan.

## Inputs a run needs

| Input | Required | What it is |
|---|---|---|
| `client` | yes | Organization or person the proposal is for |
| `client_slug` | yes | Lowercase-kebab slug; output lands at `proposals/<slug>/proposal.md` |
| `engagement` | yes | One-paragraph summary: what the client wants done, and why now |
| `doc_type` | no | `proposal` (default) \| `sow` \| `bid` \| `rfp-response` |
| `pricing_basis` | no | Rate card or budget constraint (default: hourly, rate TBD — quote a range) |
| `due_date` | no | Submission deadline, if any (default: none) |

## Artifacts a run outputs

| Artifact | Path (relative to working directory) | Gate |
|---|---|---|
| discovery notes | `{runs_dir}/discovery-notes.md` | m1 |
| estimate | `{runs_dir}/estimate.md` | m2 |
| proposal document | `proposals/{client_slug}/proposal.md` | m3, re-verified m4/m5 |
| review notes | `{runs_dir}/review-notes.md` | m4 |
| submission record | `{runs_dir}/submission-record.md` | m5 |

## Milestones

1. **m1 Discovery & Requirements** — requirements inventory complete; the unknowns
   table has a question-for-client and a resolution for every row
2. **m2 Scoping & Estimation** — work breakdown with three-point estimates; pricing
   model branch chosen with its trigger on record; rate math machine-checked
3. **m3 Draft** — every mandatory section for the doc type present; deliverables table
   rows all carry acceptance criteria
4. **m4 Review & Polish** — Investment section TBD-free; acceptance criteria are
   outcomes, not activities (runner quotes them); review findings recorded
5. **m5 Finalize & Send** — header block stamped; document submitted or handed to the
   user for submission (confirmation: user), evidence recorded

## The gate scripts

`bundled/estimate-check.sh` (m2) and `bundled/sections-check.sh` (m3/m4) are stdlib
sh + awk verifiers; exit 0 is pass. Deleting a priced task row, breaking the rate math,
or dropping any mandatory section heading flips the gate — that is the anti-vibes
property. Requires `awk` (required CLI utility; BLOCKED_UTILITY + install hint when
missing).

## Failure & resume

Steps are idempotent full rewrites except s9 (submission — `idempotent: false`, never
re-executed; resume re-verifies its done_when evidence instead). A crash mid-milestone
costs one step, not the run. m2 gates repair twice then escalate; every escalation
comes back to a human.

## Skills leveraged (advisory, with fallback)

proposal-writer (doc-type templates, pricing decision tree, STAMP patterns, review
checklist), loaded from m2. Absent, the run degrades to the inline restatements in the
step guides and logs it — it never blocks.
