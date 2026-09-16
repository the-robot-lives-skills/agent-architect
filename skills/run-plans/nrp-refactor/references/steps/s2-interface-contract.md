# s2 — Author the Target Interface Contract

Seams before splits. This step turns the input sketch into the **frozen contract** the
whole run parallelizes behind: the shim (s4) implements it, every migration commit (s6)
honors it, and the integration gate (s7) verifies the codebase actually speaks it.

Write the contract to `{inputs.repo_path}/project-management/refactor/interface-contract.md`
(the artifact `interface-contract`). It lives in the repo, not the run directory,
because it outlives the run — the next maintainer reads it to know what the seam is.

## Required sections

```markdown
# Interface Contract — <target>

## Purpose
One paragraph: what this seam is FOR. Why the old shape was a problem and what the
new boundary buys (parallel tracks, caller migration, testability — name the actual one).

## Signatures
The exact frozen surface. Every entry: name, full signature, one-line semantic contract.
NO TBD entries — a TBD signature is an unfrozen interface and the gate will refuse it.

## Semantics
Error contracts, ordering guarantees, side effects, idempotency — anything a caller
(or a parallel track) must be able to rely on without reading the implementation.

## Callers
Inventory of every current caller of the code being refactored, and whether each
migrates to the new interface, keeps calling through the shim, or is deleted.
This inventory drives the strangler cutover in s8 — an unmigrated caller discovered
late is how zombie dual paths happen.

## Deviations
(empty at freeze) — every post-freeze change lands here: change, reason, the user's
explicit consent line, date. A deviation without a consent line is a plan violation.
```

## What "freeze" means

- The §Signatures list is **exact** — not directional, not "roughly these functions."
  If a signature is uncertain, resolve it in this step (read the callers, run a spike)
  rather than freezing a guess.
- Adding a signature later is as much a deviation as changing one: parallel tracks that
  assumed the frozen list now overlap.
- The contract pins the SEAM only. Internals behind the seam are deliberately
  unconstrained — that freedom is what the migration tracks spend.

## Judge-checked gate

m2's gate quotes the §Signatures list — the runner (not a grep) confirms the signatures
are present, exact, and TBD-free. Write the section so a fresh reader could implement
against it from the contract alone.

> For seam types and contract-test pinning, see **refactoring-engineer**
> (`references/parallel-decomposition.md`).
