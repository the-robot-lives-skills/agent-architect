# s4 — Validate: measure after, capture cache evidence (USER-GATED)

Goal: real numbers. Post-fix per-job timings into the audit's `## Post-fix timings`
section, and quoted cache lines into `{runs_dir}/cache-evidence.md`.

**This step is `confirmation: user`** — the default path triggers live CI runs
(billing/compute spend; the org has had a hard billing outage before) and the local
path is a heavy multi-GB build. Present the chosen validation path and wait for the
user's go-ahead.

## Path A — feature-branch CI run (default, most honest)

1. Create a validation branch from the current state and push it (user-approved):
   `git -C {inputs.repo_path} checkout -b ci/pipeline-fix-validation && git -C {inputs.repo_path} push -u origin ci/pipeline-fix-validation`
   Never push `develop` or `main`.
2. Watch the run: `gh run watch` or poll `gh run list --branch ci/pipeline-fix-validation`.
3. Pull per-job durations exactly as in s1 and write them under `## Post-fix timings`,
   side by side with baseline numbers and the new critical-path total.
4. Cache evidence: quote the lines that prove state — `* Cache hit` / `Cache restored
   from key` / buildx `CACHED [stage N ...]` lines, or honest misses (`Cache not found
   on key…`, first-run warm). One block per scope, each naming the run it came from.

## Path B — local buildx timing (when CI spend is not wanted)

`docker buildx build --progress=plain …` locally; quote the `CACHED`/`DONE` step lines
with wall-clock per stage into `cache-evidence.md`, and record that timings are
workstation-class, not CI-class (label them as such in `## Post-fix timings` — the
budget verdict must say which environment measured it).

## Honesty rules

- A cache miss on the first post-fix run is expected — record it; the *second* run
  shows the hit. Don't manufacture hits.
- If the run fails, that's data: quote the failure, return to s3's failure-mode table,
  and iterate. The gate cares that evidence is recorded, not that run #1 was green.
- Delete the validation branch after capture if the user prefers (record either way);
  keep the working tree as the sole carrier of the changes.
