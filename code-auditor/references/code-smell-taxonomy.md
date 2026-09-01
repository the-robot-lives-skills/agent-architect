# Code Smell Taxonomy

Detection heuristics for structural smells. Smells are P2/P3 by default — they cost maintenance, not incidents. Aggregate repeated instances into themes during codebase audits.

## Bloaters

| Smell | Detection heuristic | Severity hint |
|-------|--------------------|---------------|
| Long function | > ~40 lines or > 3 levels of nesting, multiple blank-line-separated "chapters" | P3 |
| Large module/file | > ~500 lines mixing several responsibilities; check imports for cohesion | P3 (P2 if boundary is load-bearing) |
| Long parameter list | > 4 params, or groups of params that travel together everywhere (always pass `{a, b, c}` as a unit) | P3 |
| Data clump | Same 2-4 fields read together in many places (tenant + user + role) | P3 |

## Object-Orientation / Process Abuse

| Smell | Detection heuristic |
|-------|--------------------|
| Feature envy | A function mostly touches another module's data/fields; it lives in the wrong module |
| God object | One struct/context referenced everywhere, knows everything; changes to it fan out widely |
| Primitive obsession | Domain concepts as bare strings/integers everywhere ("status" strings compared in 12 places — needs a type/enum/atom set) |
| Switch-on-type | Type-tag conditionals (`if kind == "a" ... else if kind == "b"`) repeated per call site — needs polymorphism/pattern dispatch |

## Coupling & Change Amplifiers

| Smell | Detection heuristic | Severity hint |
|-------|--------------------|---------------|
| Copy-paste blocks | Near-identical ≥10-line blocks in ≥2 places (grep distinctive lines) | P2 (drift bugs already present?) |
| Shotgun surgery | One conceptual change requires edits across many files (verify via grep of the concept) | P2 |
| Feature flags never cleaned | Flags in code whose rollout ended (dead branches forever true/false) | P3 |
| Hidden temporal coupling | Functions that must be called in an order nothing enforces (init before use; open before write) | P2 |
| Leaky abstraction | Internal details exposed through the public surface (returns internal structs; callers reach through two layers) | P2 |

## Error Handling & State

| Smell | Detection heuristic | Severity hint |
|-------|--------------------|---------------|
| Error swallowing | Empty catch/rescue, `rescue nil`, `catch (_) {}`, ignored `{:error, _}` with `elem(x, 0)`-style extraction | **P1 if on a write path** (data silently lost) — else P2 |
| Boolean blindness | Booleans that encode states (`done`, `retry`); two booleans encoding four states | P3 |
| Commented-out code | Dead code kept "just in case" (git keeps it) | P3 |
| Magic values | Unexplained literals in comparisons (timeouts, limits, row counts) with no named constant | P3 |

## Testing Smells (audit test code too)

| Smell | Detection heuristic |
|-------|--------------------|
| Assertion-free tests | Tests that exercise code but assert little/nothing (pass-by-not-crashing) |
| Tautological tests | Tests re-implement the production logic and compare it to itself |
| Time/order-dependent tests | `sleep` in tests, reliance on map/record ordering, real clock usage |
| Mock-everything tests | Tests mock the unit under test's collaborators so heavily they verify nothing real |

## Dismissal Rules

- A smell the codebase does **consistently and deliberately** (documented in CLAUDE.md/CONTRIBUTING) is house style — don't flag it as a smell; at most note the tension once.
- Single small instances are noise. The threshold for reporting a smell: it taxes the reader now, or it demonstrably amplified a past bug (check blame when in doubt).
- Never propose a big refactor in an audit report. Name the smell, the tax, and point to **refactoring-engineer** for the execution plan.
