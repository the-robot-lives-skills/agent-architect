# Size Budgets and Style Doctrine

Budgets catch drift; the style rules keep the result clean without
over-engineering. Both are tunable — the point is a *documented* baseline,
not the specific numbers.

## The Budget Table

Defaults below. Override per codebase by recording the override (and its
reason) in `assets/decomposition-worksheet.md` — silent overrides defeat the
whole mechanism.

| Budget | Default | Rationale | Common override |
|---|---|---|---|
| File | ≤ 400 lines | a screen-worth of structure; fits agent context comfortably | generated code, cohesive table-driven data (allowed higher) |
| Class / module | ≤ 200 lines | one purpose, visible in one reading | — |
| Function | ≤ 40 lines | one narrative: setup → operation → result | deliberate flat `case` tables (allowed higher, comment why) |
| Parameters | ≤ 4 | past 4, callers misorder args | 5–6 for a genuinely positional domain shape (else Parameter Object) |
| Nesting depth | ≤ 3 | each level is a context switch | algorithmic double-loops |
| Public surface per module | ≤ ~10 functions | the module's API is memorable | — |

### Enforcement Heuristics — Splitting Over-Budget Units

**Over-budget function (→ split):**
1. Extract Function per narrative block (the comments in the body usually name the blocks).
2. Re-check: if the extracted pieces envy another module, Move Function instead of keeping them local.
3. Parameter count blew up in the extraction? Introduce Parameter Object or pass the whole domain object.
4. Nesting blew up? Guard clauses first, then Decompose Conditional; Replace Conditional with Polymorphism only if the switch churns.

**Over-budget class/module (→ split):**
1. Find data clusters: fields always used together (Extract Class candidates).
2. Find behavior clusters: methods that call mostly each other and one cluster.
3. Extract Class on the strongest cluster + Move Field/Function into it.
4. The original shrinks toward coordination only; if it doesn't, repeat once.
5. Still over budget after two extraction rounds? The budget is probably wrong for this unit — document an override rather than carving pass-through shells.

**Over-budget file:**
1. One module per responsibility; the file limit usually falls out for free.
2. Never split a cohesive module across files just to satisfy the number — file boundaries should follow purpose.

## Pragmatic-Clean Rules

- **Readability over ceremony.** If a reader needs three jumps to understand one line, the abstraction failed — inline it.
- **No speculative abstractions.** Nothing "for when we need it later." The second caller is cheap to extract for; the unused abstraction is paid for every day.
- **Names carry design.** A rename that makes a lie true is a refactor. Extract/rename before restructuring.
- **Errors are part of the interface.** Contract tests pin error shapes; refactors preserve them unless the change is pinned by its own tests.

## DRY/WET Framework

| Test | If yes | If no |
|---|---|---|
| Same logic 3+ times? | abstract | tolerate |
| Would copies plausibly diverge (different change rate, different owners, different reasons to change)? | keep separate — duplication is honest | abstract |
| Is the abstraction simpler than the duplication it replaced? | abstract | stay wet |
| Reading it requires a jump to the abstraction to understand one line? | inline | extract |
| Domain-meaning constant? | name it | inline + comment |

**Rule of three:** two similar blocks are a coincidence until proven otherwise.
Extract on the third — by then you know what actually varies and can
parameterize by *meaning*, not by an ugly flag.

**Divergence is the enemy, not duplication.** Two copies of "the validation
rule" will drift and one will rot — abstract it. Two struct-to-form mappers
for different forms look alike but change for unrelated reasons — leave them
wet; a shared mapper would couple their futures.

## Forbidden Over-Cleaning List

Flag these in audits (playbook Workflow 4) with the same energy as budget
violations:

| Violation | Why forbidden | The one sanctioned exception |
|---|---|---|
| Interface/protocol for a single implementation with no seam reason | doubles the surface, mocks nothing real | **the shim/interface-first pattern** — the interface exists to freeze a contract for parallel tracks or a strangler cutover; that *is* a seam reason |
| One-line indirection function | a jump that hides, not reveals | naming a cryptic expression (temporarily — inline once clear) |
| Speculative parameters / config flags | every flag is untested path weight | — |
| Premature Parameter Object for 2 params | ceremony around a natural pair | — |
| Pattern without smell (see gof-pattern-mapping.md §Anti-Pattern Warnings) | decoration masquerading as design | — |
| Abstraction "to avoid duplication" of code that would never diverge | couples futures to save nothing | — |
| Splitting a cohesive unit to hit a budget number | pass-through shells are worse than length | document a budget override |

## Audit Verdict Vocabulary

| Verdict | Meaning |
|---|---|
| merge as-is | no findings above "suggest" |
| fix-then-merge | must-fix findings exist; all are small Fowler moves |
| rewrite-recommended | the fix exceeds a refactor — hand back to survey/decomposition |
