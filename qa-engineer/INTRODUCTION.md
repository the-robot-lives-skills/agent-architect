---
skill: qa-engineer
version: "0.9"
compatible_with: [claude-code, claude-teams]
last_updated: 2026-08-31
---

# Introduction — QA Engineer (stub)

## Summary

Minimal viable QA gate for foreman-coordinated teams. Verifies ticket
completions against acceptance criteria by independently re-running the
submitter's cited evidence (sdet-engineer method for verification depth
generally, UI tickets included), then approves (review → done) or rejects
(review → open with a reproducible findings comment). Full skill —
test-strategy depth, flake forensics, risk-based suites — pending here;
that depth lives in sdet-engineer, applied per-ticket.

## Input Contract

```yaml
inputs:
  arguments:
    - name: role_prompt
      type: composed prompt (from foreman)
      required: true
      description: names persona slug, org + project slugs, room_id, tickets to gate, role skills (qa-engineer + sdet-engineer)
  context_expectations:
    - tobor npl-mcp connected; team-member base contract loaded first
    - tickets at status=review assigned to my persona
```

## Output Contract

```yaml
outputs:
  artifacts:
    - verdict comments on gated tickets (approval / findings formats in SKILL.md)
    - status transitions: review → done (approve) | review → open (reject, reassigned)
    - [qa-approved] <ticket-id> room posts on approvals
  side_effects:
    - scoped test runs against the submitter's cited evidence
  handoff:
    - approved work is done; rejected work returns to the submitter cold-fixable
```

## Conventions

```yaml
conventions:
  structure:
    - verify independently; never approve from the comment alone
    - rejections carry repro + expected vs. actual, always
  anti_patterns:
    - full-suite runs per ticket (release gates are the foreman's call)
    - vague findings ("doesn't work") without repro
    - approving one's own or unassigned tickets
```
