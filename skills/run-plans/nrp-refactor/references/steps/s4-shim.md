# s4 — Ship the Shim Layer

The shim is the strangler's first breath: the new interface EXISTS and works, backed by
the old implementation. After this step, old and new paths are both live, the suite is
green, and nothing has actually been refactored yet — which is exactly the point.

## What lands in this step

1. **The shim itself** — a pass-through implementation of the frozen contract that
   delegates every §Signatures entry to the legacy code. Choose the lightest construct
   the stack offers:
   - elixir: a module implementing the target `behaviour`, each function a one-line
     delegation; or a `defprotocol` implementation wrapping the legacy module.
   - react: a module/hook re-exporting the legacy logic under the new names.
2. **Route the seam** — per the contract's §Callers inventory, put callers (or the
   chosen entry callers) onto the new interface so both paths are genuinely live, not
   just compiled. Full caller migration is s6's job; here at minimum the seam is
   exercised by real call sites or by contract tests calling through the new names.
3. **Pin the contract** — the baseline suite from s1 plus contract tests that call the
   NEW interface and assert the SAME golden outputs. These tests are what makes the
   later swap of the delegation target honest.

## Shim patterns (when a plain pass-through doesn't fit)

- **Pass-through adapter** (default) — new name, old body behind it. Zero behavior
  change by construction.
- **Route-by-flag** — when the two paths must coexist per-call-site (staged rollout),
  route through a config/feature flag with the old path as default. The flag is
  temporary; s7/s8 must resolve it. Avoid this pattern unless staging genuinely
  requires it — it doubles the test surface.
- **Anti-corruption seam** — when legacy and new models differ in shape, the shim
  translates. This is the one pattern that may legitimately become PERMANENT; if you
  suspect that, say so in the shim record now so s7's disposition is a confirmation,
  not a surprise.

## Verify and record

Run the full suite. Then append to `{runs_dir}/refactor-notes.md`:

```
shim: <module/file path> — implements <contract> by delegating to <legacy path>
routes: <call sites / tests now calling through the new interface>
```

and write `{runs_dir}/shim-verify.md` with the suite command, its verbatim summary
line, and `suite: green`. A red suite with the shim landed means the shim changed
behavior — fix the shim, not the tests.

> For shim patterns and the strangler cutover order, see **refactoring-engineer**
> (`references/shim-and-strangler.md`).
