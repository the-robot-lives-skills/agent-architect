# s1 — Discovery intake

Goal: an inventory complete enough to scope against, with nothing important left
implicit. Produce `{runs_dir}/discovery-notes.md` with exactly these sections:

```markdown
## Requirements
What the client needs, as a numbered list. Mark each R-item with its priority (must /
should / nice) and its source (client said, inferred, document).

## Stakeholders
Who decides, who influences, who signs. One line each: name/role + what they care about.

## Constraints
Budget range, timeline drivers, technology mandates, compliance/security requirements.
One bullet each, sourced.

## Open unknowns
| ID | Unknown | Question for client | Resolution |
|----|---------|---------------------|------------|
| U1 | <what we don't know> | <a question the client can actually answer> | |
```

## How to fill it

Work from the engagement summary ({inputs.engagement}) plus whatever the client already
sent (emails, RFP documents, prior calls). Cover the ten standard discovery questions —
skip any the material already answers, and record the answer's source:

1. What's the business problem this project solves?
2. What does success look like in 6 months?
3. What's been tried before? What worked / didn't?
4. Who are the stakeholders and what are their priorities?
5. What's the budget range? (or: is this budgeted?)
6. What's driving the timeline?
7. What internal resources will be available?
8. What systems/tools must we integrate with?
9. What are the compliance or security requirements?
10. What's the decision process and timeline for selecting a vendor?

For an **RFP response**, additionally extract from the RFP itself: required submission
format, evaluation criteria, and hard deadline — record these under Constraints, since
the draft must follow the RFP's structure, not ours.

## The unknowns discipline

Every gap you notice becomes a U-row the moment you notice it — do not keep gaps in
your head. The question cell must be answerable by the client (not "what should we
do?" but "does the existing API support bulk export?"). The gate rejects any U-row
whose question cell is empty.

Do NOT resolve unknowns in this step — s2 owns resolution. If an answer is already in
hand, record it in the Resolution cell and move on.
