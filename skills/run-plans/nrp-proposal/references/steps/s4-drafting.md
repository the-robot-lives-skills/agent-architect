# s4 — Drafting the document

Goal: write `proposals/{client_slug}/proposal.md` section by section. Scope first,
executive summary last.

## Mandatory sections by doc type

**proposal / bid / rfp-response** (sections-check enforces all of):
Executive summary · Understanding · Scope of work · Out of scope · Deliverables ·
Timeline · Investment · Assumptions · Change control · Next steps

**sow**: Background · Objectives · Scope of work · Out of scope · Deliverables ·
Milestone schedule · Acceptance process · Assumptions · Investment · Change control ·
Terms

(For `rfp-response`, reorder to the RFP's required structure and fold these headings in
as subsections if the RFP mandates its own top-level layout — but every mandatory
section must exist under some heading the checker can find; when in doubt, keep the
exact headings and note the RFP mapping in Next steps.)

## Drafting order (matters)

1. **Scope of work** — organized by phase/workstream; every sentence is a promise.
2. **Out of scope** — immediately, while boundaries are fresh. Explicit exclusions
   prevent scope creep; name what a reasonable person might assume is included.
3. **Deliverables** — the D-table from the estimate, each row:
   `| D1 | <name> | <description> | <testable acceptance criterion> | <milestone/payment trigger> |`.
   The gate rejects any row with an empty acceptance-criterion cell.
4. **Timeline / Milestone schedule** — sequence the deliverables, add buffer, respect
   dependency order from the estimate; no impossible parallelism.
5. **Assumptions** — fold in every `assumption:` resolution from the unknowns table
   plus the client obligations and dependencies from s2. Stated assumptions become
   change orders when violated; unstated ones become disputes.
6. **Change control** — the process: change description → impact analysis → options
   (including "do nothing") → recommendation → written approval before work begins.
   Classify changes (cosmetic: absorb; minor: document + approve; major: formal change
   order; fundamental: new SOW).
7. **Understanding** — now that you've scoped it, articulate the client's problem in
   their language, not your jargon.
8. **Executive summary** — LAST. Problem, solution, outcome, investment range. It
   summarizes what you wrote, which is why it's written after.
9. **Next steps** — a specific call to action with a timeline ("reply by <date>;
   kickoff within N days of signature").

SOW extras: Background and Objectives (measurable) go before scope; Acceptance process
(how deliverables are reviewed/approved/rejected) after the milestone schedule; Terms
references the MSA or states standalone terms.

## Pricing discipline

The Investment section is headed exactly `## Investment` (the m4 TBD gate targets that
heading) and restates — never re-derives — the numbers from `{runs_dir}/estimate.md`:
base, buffer, margin, price, and the payment schedule tied to milestones. Cite
{inputs.pricing_basis}. Any figure that would have to be filled in later is a TBD, and
TBDs in this section fail the m4 gate — if the rate is genuinely unset, quote the
rate-card range per the pricing_basis default and say the final number follows scope
sign-off.
