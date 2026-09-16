# s4 — Execute the ticket set

Goal: working, reviewed code on trunk (develop) — every ticket either merged or
honestly deferred. This step creates branches and PRs, so it is **not idempotent**:
resume re-verifies via `done_when` instead of re-running.

## Branch & PR discipline (house rules)

- One branch per ticket off **`develop`**, named for the ticket (`tkt-001-saved-method`).
- PRs target **`develop`**, squash-merged per house convention; never commit source
  changes directly to `main`.
- Work in the product repo at {inputs.repo_path}; verify the branch and a clean index
  before every git write; no `git stash`.
- Scope each PR to its ticket's acceptance criteria — drive-by fixes get their own
  provenance-tagged ticket or wait for the next cycle.

## Telemetry hooks are part of "done"

Each merged PR implements its ticket's **Telemetry** criteria (events, dashboard
tiles) in the same PR — a feature without telemetry is half-delivered. If a hook
cannot land (dashboard infra missing), record the gap in the build state; the m5
checklist and s13 retro inherit it.

## Fleet vs sequential

With **foreman** loaded, this step may fan the ticket set out across agent teammates:
tickets to a board, one member per independent ticket, QA-gated merges, teardown after.
Sequential fallback: work tickets in s3's priority order in this session. Either way,
the unit of progress is the merged PR, not the code written.

## Recording

Create `{runs_dir}/m3-build-state.md` with one `## <ticket id>` section per ticket
(outcome detail is appended at s5). Deferred tickets are a legitimate outcome here —
but the deferral reason goes on record at s5, never silence.

> For fleet orchestration mechanics, see **foreman** (ticket boards, member lifecycle).
> For CI-tier context on what "green" means before merge, see **sdet-engineer**.
