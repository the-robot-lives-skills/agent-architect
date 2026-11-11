# NPL Authoring / Audit Project Tracker

One copy per workstream (or one table row per agent in a fleet job). Track from shape through the verify gate; the durable record of what was probed, what shipped, and what's still parked. Dates local, ids live (`../references/loader-mechanics.md` registry), open questions answered in the repo's session ledger — this file is working state, not the system of record.

## Workstream

```yaml
task: {author | convert | audit | coordinator} — {one-line}
target: {path/to/agent.md | new: {agent-name}}
posture: {decorated | lean}            # decision rule: ../references/agent-anatomy.md
mcp_available: {yes | no}              # no ⇒ static-corpus fallback, loads marked "unverified"
started: {YYYY-MM-DD}
```

## Phases

| # | Phase | Done when | Status | Notes |
|---|---|---|---|---|
| 1 | Shape | consumers + purpose written (worksheet step 0) | ☐ | |
| 2 | Pick | shortlist ≤8 elements, every row has a consumer | ☐ | dropped: |
| 3 | Verify-ids | every id matched to LIVE registry (or probe run) | ☐ | probes: `NPLLoad("…")` → |
| 4 | Frame | declaration + sections + ⌜🔒⌝ + aliases in place | ☐ | |
| 5 | Express | behavior: FSM/alg/format vs prose decided, one dialect | ☐ | |
| 6 | Wire | boot block variant (V1/V2/V3) pasted, load-once rule present | ☐ | |
| 7 | Gate | lint clean + live NPLSpec renders + size in band | ☐ | payload: ___ lines / ~___k tokens |
| 8 | Ship | file written; audit-only: report delivered; back-merge noted | ☐ | |

Gate detail: `python3 scripts/check-npl-ids.py {target}` · boot call as shipped · size band 3–6k typical, 8k cap (coordinator unions: 6–10k, hard stop 12k).

## Element ledger (survivors only)

| Load id | Tag / markup | Why kept (consumer) | In boot block? |
|---|---|---|---|
| `pumps#…` | `<npl-…>` | | ☐ |

## Defect log (audits / conversions)

| Finding | Line | Severity (dead-id · bloat · fabrication · style) | Fix applied | Re-gated? |
|---|---|---|---|---|
| | | | | |

## Open questions (park here, ask properly via the session ledger)

| Q | Blocked phase | Assumption if unanswered | Answered |
|---|---|---|---|
| | | | |

## Session log

```text
{YYYY-MM-DD HH:MM} — {probe run: pumps#cot → ERR, registry confirmed (13 ids)}
{YYYY-MM-DD HH:MM} — {boot payload measured: 340 lines / ~4.5k tokens, concise:true}
```

See also: `../references/agent-playbook.claude-code.md` (phase definitions) · `element-selection-worksheet.md` (feeds phase 2) · `../references/catalog-defects.md` (feeds the defect log).
