# Refactor Catalog — Fowler (Refactoring, 2nd ed)

The mechanics library. Every move below is behavior-preserving by definition;
when you also need behavior to change, separate the change into its own commit
(pinned by a new/changed test) from the moves that prepare it.

## Sequencing Rules (read before any move)

1. **Small steps, commit per step.** One named move per commit. If a move goes wrong you revert one commit, not a session.
2. **Test after every move.** The suite is the safety net; an untested move is not a refactor, it's a rewrite.
3. **Prepare, then change.** Refactor *toward* the shape that makes the behavior change trivial, make the change, then clean up. (Pull-up/push-down before Extract; rename before restructure.)
4. **Branch by the seam, not by feature.** Long-lived branches contradict small steps — prefer merging into the refactor's tracking branch after every green move.
5. **Never mix moves.** "Extract Function + rename + change signature" is three commits, not one.

## The Catalog by Mechanics

### Moving (between functions/objects)

| Move | When to use | Risk notes |
|---|---|---|
| Extract Function | code block needs a comment to explain what it does; body diverges in purpose from surroundings | over-extraction creates one-line indirection — see forbidden list |
| Inline Function | indirection with no second caller and no meaning of its own | inline before a Move when the wrapper would cross the seam |
| Extract Variable / Inline Variable | expression lacks a name, or its name lies | prefer Replace Temp with Query when the value is queried repeatedly |
| Move Function | function references more of another module's data than its own home | move callers' tests first so failures localize |
| Move Field | a field is used by another class more than its own | move reads before writes; keep a delegating accessor one commit for the transition |
| Move Statements into/out of Function | caller duplicates setup/teardown around a call | watch exception paths — setup/teardown must match on both |
| Replace Inline Code with Function Call | a function already exists that does the thing | the kill-move for accidental duplication |

### Organizing (into classes/modules)

| Move | When to use | Risk notes |
|---|---|---|
| Extract Class | a class has two jobs (data cluster + behavior cluster that travel together) | Extract Class is the god-object workhorse; pair with Move Function/Field |
| Inline Class | a class has stopped earning its existence | inline *before* deleting — verify no hidden contract in tests |
| Hide Delegate | caller reaches through object A to get B and calls B | Law-of-Demeter relief; don't hide when B is a natural value (list, date) |
| Remove Middle Man | a class delegates most methods onward | tension with Hide Delegate — the balance point is "where the change rate is" |
| Replace Temp with Query | a temp is computed then queried in several places | pulls computation behind a function; enables extraction of dependents |

### Changing Signatures (evolving interfaces)

| Move | When to use | Risk notes |
|---|---|---|
| Rename Function/Variable/Field | the name no longer tells the truth | mechanical (LSP rename) — still commit alone |
| Change Signature (Add/Remove Parameter) | callers need more/less context | use the migration ladder below |
| Introduce Parameter Object | 3+ params always travel together | the canonical param-budget fix (≤4 rule) |
| Preserve Whole Object | caller unpacks an object to pass the pieces | reverses Introduce Parameter Object — use when coupling to the whole is *wanted* |
| Replace Parameter with Query | a param is derivable from context | kill it — derivable params drift from their source |
| Combine Functions into Class / Transform | several functions share messy intermediate state | the prelude to Extract Class |

### Handling Inheritance

| Move | When to use | Risk notes |
|---|---|---|
| Pull Up / Push Down | behavior lives at the wrong level of the hierarchy | do field pulls before function pulls |
| Replace Subclass with Fields / Delegation | subclasses differ only in data, or the hierarchy churns per axis | **Replace Inheritance with Delegation** is the default cure for inheritance pain; keeps one axis per class |
| Remove Subclass | a subclass adds nothing | fold into fields, delete |

### Dealing with Conditionals

| Move | When to use | Risk notes |
|---|---|---|
| Decompose Conditional | complex branch logic | extract each branch's intent first, then decide the structural move |
| Consolidate Conditional Expression | several guards return the same thing | one predicate function, one return |
| Replace Nested Conditional with Guard Clauses | nesting exists to handle exceptional cases first | the ≤3 nesting budget's main tool |
| Replace Conditional with Polymorphism | a type/flag switch that churns with every new variant | **destination check:** only when the switch actually grows — see gof-pattern-mapping.md |
| Introduce Assertion | an assumption is load-bearing but invisible | documents invariants the contract tests should also pin |

## Signature-Change Migration Ladder

For any Change Signature on a widely-called function — this ladder is also
exactly how a shim hands off to a new interface:

1. Add the new signature alongside the old (new function delegating or being delegated to).
2. Migrate callers in batches; tests green per batch.
3. Delete the old signature when callers = 0.

## Choosing a Move

| Symptom | First move | Then |
|---|---|---|
| Function too long | Extract Function (per narrative block) | Move Function if extracted piece envies another class |
| Class too big / god object | find data clusters → Extract Class | Move Field/Function into the new class |
| Param list > 4 | Introduce Parameter Object or Replace Parameter with Query | Preserve Whole Object if pieces come from one arg |
| Deep nesting | Guard Clauses, Decompose Conditional | Replace Conditional with Polymorphism only if it churns |
| Duplicated logic (3+) | Replace Inline Code with Function Call (existing) or Extract Function | parameterize by Extract Function, not by flag params |
| Inheritance hurting | Replace Inheritance with Delegation | then apply composition patterns per gof-pattern-mapping.md |

See **enterprise-patterns-poeaa.md** for the architectural-scale destinations
(Repository, Service Layer) and **gof-pattern-mapping.md** for the
object-structure destinations (Strategy, Adapter).
