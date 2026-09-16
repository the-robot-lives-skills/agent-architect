# s6 — Migrate Piecewise Behind the Frozen Interface

The actual refactoring, in budget-sized commits. Each commit moves ONE piece of the
implementation behind the frozen interface; the suite stays green at every commit; no
commit exceeds the changed-line budget. The budget is what keeps every commit reviewable
and every failure bisectable.

## What a "piece" is

One cohesive move from the Fowler catalog — Extract Class, Move Function, Extract
Method, Replace Conditional with Polymorphism — applied to one track (or sub-piece of a
track) from the decomposition. Sequencing rules:

1. **Delegation first, deletion never in the same commit.** A commit that moves logic
   behind the interface leaves the old path in place; the old path dies only at s8
   cutover. (Exception: the commit that migrates the LAST caller of an internal helper
   may delete that helper — the suite proves nobody else used it.)
2. **Behavior-preserving only.** If a piece tempts you to also fix a bug or change an
   output, stop: that is a different change with a different review. Record it in
   `refactor-notes.md` as a follow-up.
3. **Green between pieces.** Run the suite after each commit. Red at any commit → that
   commit is the defect surface; fix or revert it before the next piece.

## The commit list (the gate reads this)

As you commit, append each sha (short form fine) to `{runs_dir}/migrate-commits.txt`,
one per line, oldest first. **Resume rule (this step is marked idempotent — keep it
true):** before migrating anything, read the commit list; every sha already listed is
done — do not re-create or re-commit it. Resume from the first un-migrated piece, and
if the tree holds uncommitted half-finished work from a crash, finish that piece and
commit it before starting a new one. The step stays honest precisely as long as the
list is the source of truth for what already happened.

Then run the budget checker and save its output:

```bash
"{plan_root}/bundled/check-budget.sh" "{inputs.repo_path}" "{inputs.budget}" \
  "{runs_dir}/migrate-commits.txt" > "{runs_dir}/budget-check.md"
```

Exit zero = every commit within budget; the per-commit numbers are the m4 gate's
evidence. A commit over budget is not waived — split it into smaller commits, fix the
list, re-run the checker.

## Budgets and the DRY/WET stopping rule (restated for the executor)

- Budgets (defaults; `{inputs.budget}` governs the per-commit line count): file ≤400
  lines, function ≤40, params ≤4, nesting ≤3. A documented override beats a contorted
  split — record overrides in `refactor-notes.md`.
- **Divergence test**: duplicate logic only when the copies are semantically independent
  and plausibly diverge; abstract only when the same logic has appeared 3+ times AND the
  abstraction is simpler than the copies. Do not chase duplication that is merely
  similar-looking, and do not extract an abstraction that forces a reader to jump
  elsewhere to understand one line.

## Stack mechanics

- elixir/hologram: move modules behind the behaviour; `mix compile --warnings-as-errors`
  after each piece catches forgotten aliases before the suite does.
- react: extract hooks/modules behind the interface; `tsc --noEmit` after each piece.

> For the move catalog and sequencing rules, see **refactoring-engineer**
> (`references/refactor-catalog-fowler.md`).
> For budget doctrine and the forbidden over-cleaning list, see
> **refactoring-engineer** (`references/size-budgets-and-style.md`).
