# s3 — Run the protocol: collect raw data, log deviations, close at Collected

Execute the experiment exactly as the Method section prescribes. This step is the
run's only **non-idempotent** step — re-execution re-spends and re-samples, so a crash
here resumes from the log's recorded state rather than restarting collection.

## Open the state

Before collecting, flip the log: `## Status: Running` plus the dated transition
(`- YYYY-MM-DD: Designed → Running`). If any spend above `{inputs.spend_cap}` is
needed, get explicit user approval BEFORE the money moves and log the approval in the
run log.

## Collect

1. **Raw data lands in `{runs_dir}/raw-data/`** — exactly as gathered, one file per
   collection batch or instrument, in whatever format `{inputs.data_tooling}` produces.
   The directory is append-only from here on: it is never edited after Collected.
   Corrections happen in the analysis with the derivation stated — never in raw data.
2. **Monitor for anomalies during collection** — instrument failures, drifting
   baselines, sample bleed. Anything off-protocol goes in the deviations log *as it
   happens*, not reconstructed afterward.
3. **{runs_dir}/collection-log.md** records:

   - **`## Collection Period`** — start → end timestamps, sample size **actual vs
     planned** (a shortfall is explained, not hidden), and the environment/instrument
     versions.
   - **`## Deviations`** — one entry per departure from protocol: what, when, and its
     likely effect on validity. Zero deviations is written as `None.` — the section
     itself is never omitted.

4. **Validate quality before closing** — data complete against the sample plan,
   instruments calibrated, no silent truncation. The skill's rule: an experiment that
   can't be repeated is an anecdote; the collection log plus raw data is what makes
   this one repeatable.

## Close the state

Flip the log: `## Status: Collected` plus the dated transition
(`- YYYY-MM-DD: Running → Collected`), and fill the log's `## Data Collection` section
(period, sample size actual/planned, deviations summary).

**Early exit is legitimate**: if the experiment proves infeasible mid-run (instrument
dies, sample evaporates, spend cap blocks the protocol), abandon through the log —
`Running → Abandoned` with the concrete reason — and let s5 write up what was learned.
An abandoned study that answers the question is a valid COMPLETE; a fabricated dataset
is not a run at all.

> Source: research-and-development skill, Phase 4 (data collection). This guide is the
> fallback contract.
