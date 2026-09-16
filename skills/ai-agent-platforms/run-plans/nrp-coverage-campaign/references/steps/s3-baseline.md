# s3 — Baseline coverage measure

The baseline is the anchor: every wave delta, the goal gate, and the final report's
narrative all compare against this number. Measure it with the same care as any wave.

## 1. Clone the baseline partition DB

```bash
psql -U {inputs.db_user} -h {inputs.db_host} -d postgres -c \
  "CREATE DATABASE {inputs.db_prefix}_base TEMPLATE {inputs.db_template}"
```

- Re-run the zero-connections check on `{inputs.db_template}` immediately before this
  (a connected template refuses cloning anyway — and a raced connection means a sibling
  campaign is mid-flight; coordinate).
- If `{inputs.db_prefix}_base` already exists from a previous partial run, ask the user
  before dropping it; a resume re-measures onto a fresh clone only with consent.

## 2. Run the full suite through the canonical script

```bash
cd {inputs.repo_path}/.claude/worktrees/{inputs.worktree_name}/{inputs.app_dir}
MIX_TEST_PARTITION=_base scripts/coverage.sh
```

- **Only through `scripts/coverage.sh`.** The script enforces `MIX_ENV=test` and passes
  args to `mix coveralls.json`, writing `cover/excoveralls.json`. Dev-env invocations
  are the classic poison: `Phoenix.CodeReloader` purge-on-request records nothing, so
  modules measure as exact zeros while tests stay green — poisoned numbers have shipped
  as "baselines" before. If the script hard-raises on wrong env, that is the harness
  working; fix the invocation, not the guard.
- Suites run **sequentially** — never two suites in this worktree at once (shared
  `_build`, shared DB). One BEAM per worktree is the concurrency rule; the per-wave
  guard enforces it from the DB side (`pg_stat_activity`), not `pgrep` (which
  self-matches its own command line and deadlocks polls).
- A full-suite baseline can be long. Write output to a file and grep the summary —
  backgrounding via a pipe masks the exit code.

## 3. Park the report and record the row

`cover/excoveralls.json` gets overwritten by every future run — **copy it out now**:

```bash
mkdir -p {runs_dir}/baseline {runs_dir}/waves
cp cover/excoveralls.json {runs_dir}/baseline/excoveralls.json
```

Recompute the number from the parked file (never quote it from console scrollback):

```bash
{plan_root}/bundled/coverage-check.sh total {runs_dir}/baseline/excoveralls.json
```

Create `{runs_dir}/waves/coverage-by-wave.md` with the baseline row as its first row:

```markdown
# Coverage by wave

| wave | coverage % | delta vs baseline | tests added |
|------|-----------|-------------------|-------------|
| baseline | <pct> | — | — |
```

All later deltas are computed **against this row**, not against the previous wave.
