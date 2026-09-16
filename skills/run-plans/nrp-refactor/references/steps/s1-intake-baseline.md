# s1 — Intake & Baseline Characterization

**The one rule of this step: no refactor change happens before existing behavior is
pinned green.** A refactor that starts without a baseline is not a refactor — it is a
rewrite with a clear conscience. Everything later (shim, migration, integration gate)
leans on this step's suite as the definition of "behavior preserved."

## 1. Write the intake record

Create `{runs_dir}/intake.md` with these exact keys (the m1 gate greps them):

```
target: <the module/class/concern from {inputs.refactor_target}>
stack: <elixir | hologram | react>          # resolve `auto` by repo inspection (mix.exs vs package.json)
budget: <{inputs.budget}>                    # max changed lines per migration commit
base_branch: <{inputs.base_branch}>
files: <the target's file set, e.g. lib/orders/**; this becomes the decomposition input>
wrong_today: <one sentence on what is structurally wrong>
```

Confirm the repo sits on a feature branch forked from `base_branch` — never work
directly on a shared `main`/`develop`. Record the branch in the intake file too.

## 2. Detect or declare the test suite

| Stack | Suite command | Typecheck gate (used again at m5) |
|---|---|---|
| elixir | `mix test` | `mix compile --warnings-as-errors` |
| hologram | `mix test` | `mix compile --warnings-as-errors` |
| react | the repo's `npm test` / `vitest` / `jest` | `tsc --noEmit` |

If the repo has NO runnable suite, author characterization tests first (§3) — that is
the repair path, and it is a legitimate use of this run, not scope creep. If the target
fundamentally cannot be characterized (no test harness exists and adding one is a
project in itself; behavior only observable through a live external process), record
`baseline: blocked: <named gap>` in the transcript and let the gate halt the run with
the gap named — the user decides whether to fund the harness work or drop the run.

## 3. Author characterization tests (sdet-engineer doctrine)

Pin CURRENT behavior, not intended behavior:

- **One test per public entry point minimum** — every function the §Signatures list of
  the target interface will expose must have at least one baseline test.
- **Golden assertions on outputs** — assert the actual current values, including ones
  that look wrong. A suspicious result is a discovery to record, not a bug to fix in
  passing; fixing behavior is out of scope for a behavior-preserving refactor.
- **Cover the edges that will break silently**: empty input, nil/None paths, error
  returns, boundary values the target's callers actually pass.
- **Keep them fast and hermetic** — these tests run at every subsequent gate (shim
  landing, integration gate). Mock/stub process boundaries per the repo's existing test
  conventions.

## 4. Record the baseline transcript

Run the suite, then write `{runs_dir}/baseline-tests.md`:

```
# Baseline — <date>
command: <exact suite command run>
<the suite's own summary line, quoted verbatim>
notes: <characterization tests added (paths), discoveries about current behavior>
baseline: green        # ONLY this literal marks the gate; green requires zero failures
```

`baseline: green` goes in ONLY when the suite passes on the untouched tree. If it does
not pass, fix the characterization tests (or the tree's pre-existing breakage, with the
user's consent) and re-run — do not write green over red.

> For characterization-test doctrine, see **sdet-engineer** (installed skill — xUnit
> test patterns, test doubles, fixture strategy; when absent, the §3 recipe above IS
> the fallback).
