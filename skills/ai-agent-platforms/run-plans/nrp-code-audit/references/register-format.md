# Register Format — nrp-code-audit findings register

The register (`{runs_dir}/findings-register.md`) is the run's single source of truth for
findings. Every sweep appends to it; the bundled validator
(`{plan_root}/bundled/audit-check.py`) parses it; the final report is generated from it.
The grammar is deliberately line-oriented so gates stay grep-able one-liners.

## Shape

```markdown
# Findings Register — <scope>

## Correctness
- F001 | P1 | lib/repo.ex:142 | confirmed | race: two concurrent writes drop one | fix: unique constraint + rescue
- F002 | P3 | lib/router.ex:88 | likely | duplicated auth plug copy-paste | fix: extract plug

## Security
(no findings)

## Performance
- F003 | P2 | web/controllers/list.ex:31 | confirmed | N+1 on hot list endpoint | fix: preload assoc
```

## Finding line grammar

```
- F<n> | P<k> | <path>:<line> | <confidence> | <one-line finding> | fix: <direction>
```

| Field | Rule |
|---|---|
| `F<n>` | unique, zero-padded 3 digits by convention |
| `P<k>` | 0–3, code-auditor severity model (P0 critical → P3 observation) |
| `<path>:<line>` | repo-relative path with a line number — no line number, no finding |
| `<confidence>` | `confirmed` / `likely` / `unverified` (severity-model labels) |
| finding | one line; the fewest words that name the issue |
| `fix:` | direction, not a patch — "extract plug", not a diff |

Optional suffix on the same line: `| followup: <ticket-id>` — marks a P1 as ticketed,
which the mechanical verdict derivation requires for a Ship-with-follow-ups outcome.

## Rules carried over from code-auditor

- **Unverified findings never count toward the verdict** and are never numbered in the
  final report — they live in the register flagged `unverified` and surface in the
  report's prose only.
- **Severity ordering:** within each dimension section, findings are kept ordered
  P0 → P3 (the validator enforces this per section). Ordering within a severity is
  blast radius: shared code before leaf code, hot paths before cold.
- **P3 themes:** repeated P3 instances collapse into one line —
  `- F010 | P3 | (14 instances, see run log) | confirmed | error swallowing: rescue nil | fix: narrow rescues`
  with the instance list kept in the run log. Never itemize twenty lines of the same
  smell.
- An empty dimension section is valid and expected: write `(no findings)` under it.

## Mechanical verdict derivation

Any P0 (counted) → **Do not ship** · any confirmed/likely P1 without a followup →
**Fix first** · P1s only with ticketed follow-ups → **Ship with follow-ups** ·
otherwise → **Ship**. `unverified` findings are excluded from the derivation. The
bundled validator prints the derived verdict; the report must state exactly it unless
`{inputs.severity_bar}` overrode the default bar (state the override in the report).
