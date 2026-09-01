# Audit Report Template

Every code-auditor report follows this shape. Trim sections that don't apply (focused passes drop most headers); never invent new severity levels.

```markdown
# Audit Report — {scope}
{Scope: "PR #512 — CSV export" | "services/notifications" | "src/ — security pass"}
{Style basis: CLAUDE.md + credo CI + de facto contexts; {user guide} when supplied}
{Date} · {confidence distribution: n confirmed / m likely / k unverified}

## Summary

| # | Sev | Finding | Location | Confidence |
|---|-----|---------|----------|-----------|
| 1 | P0  | ...     | file:line| confirmed |
| 2 | P1  | ...     | file:line| likely    |
| ...| P3 (theme) | ... | n instances | confirmed |

**Verdict: {Ship | Ship with follow-ups | Fix first | Do not ship}**
{One sentence: what gates the verdict.}

## Findings

### P{n} — {title} ({confidence})
`{file}:{line}`

```
{minimal evidence snippet — the fewest lines that show the issue}
```

{One-two sentences: why it matters — consequence or trigger scenario.}
{Fix: direction + minimal patch shape. Not a rewrite.}

{repeat per finding; P3 themes grouped: rule/smell → count → instances list → fix class}

## Noted, out of scope
{Aggregated one-liners for real issues outside this audit's focus. Empty is fine.}

## What this does well
{One line, maximum.}

## Recommended next steps
1. {highest-leverage action}
2. ...
{Then exactly one handoff offer: apply fixes (which) / refactoring-engineer for smells / threat-modeler for P0-P1 security.}
```

## Rules for filling it

- Findings ordered: severity → blast radius → fix cost (see references/severity-model.md)
- Every numbered finding has evidence; "unverified" items appear only in prose, never numbered
- Repeated P3 instances become one themed row with a count and instance list
- The verdict derivation is mechanical: any P0 → Do not ship; any confirmed P1 → Fix first; likely P1s with ticketed follow-ups → Ship with follow-ups; else Ship
