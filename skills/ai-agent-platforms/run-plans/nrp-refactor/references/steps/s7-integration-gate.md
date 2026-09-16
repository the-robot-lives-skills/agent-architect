# s7 — Run the Integration Gate; Resolve the Shim

The gate that catches "works on every branch, broken together." Everything the tracks
moved must now survive the WHOLE build, the WHOLE suite, and the static gates — and the
shim gets its verdict: removed, or permanent.

## 1. Run the three gates

Run the full-suite and static commands for the stack (same commands as s1 recorded, so
baseline and gate are comparable) and write `{runs_dir}/integration-gate.md`:

```
# Integration gate — <date>
command: <suite command>     → <verbatim summary line>
suite: green                 # only on zero failures
typecheck: <command>         → <result>
typecheck: green
lint: <command>              → <result>
lint: green
```

Exact per stack:
- elixir/hologram: suite `mix test`; typecheck `mix compile --warnings-as-errors`
  (add `mix dialyzer` when the repo carries it); lint the repo's formatter/credo.
- react: suite = the repo's test script; typecheck `tsc --noEmit`; lint the repo's
  eslint config.

A red gate is a REAL result: fix forward on the feature branch (repair_attempts: 2),
re-run all three. Never record green over red, and never weaken a gate command to make
it pass — that is the one form of dishonesty this plan cannot survive, because every
later claim of "behavior preserved" inherits it.

## 2. Resolve the shim

Pick exactly one disposition and record it:

```
shim_disposition: removed          # 100% of callers migrated; delegation layer deleted
shim_disposition: permanent seam   # legitimately a boundary; rationale required
```

- **removed** — the default. When the contract's §Callers inventory shows every caller
  on the new path, delete the delegation layer. The suite (unchanged from baseline)
  proves the deletion is safe. If a caller CANNOT migrate, that is not "permanent
  seam," that is an unfinished migration — finish it or get user consent to scope it
  out (record it in §Deviations of the contract).
- **permanent seam** — only with a named mechanism: an anti-corruption translation at a
  genuine process/bounded-context boundary, or a route-by-flag rollout still in
  flight. State the rationale in one sentence; s8 copies it into the cutover record.
  "Might be useful later" is not a mechanism — delete the shim.

> For the removal checklist and caller-migration order, see **refactoring-engineer**
> (`references/shim-and-strangler.md`).
> For wiring this gate into CI so it runs on every future merge, see **devops-engineer**
> (`references/deploy-tiering-and-gates.md`).
