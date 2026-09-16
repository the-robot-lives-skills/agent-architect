# s3 — Apply build & cache fixes

Goal: edit the pipeline (workflows, Dockerfiles, cache config) in the
`{inputs.repo_path}` **working tree**. Nothing is committed or pushed in this step.

## Cache-by-mutability doctrine

Every layer/cache scope is keyed to the narrowest input that invalidates it:

1. **Lockfile-gated Docker layering** (fixes both slow cold builds and the empty
   cache-mount wedge):

   ```dockerfile
   COPY mix.exs mix.lock ./          # or package.json package-lock.json
   RUN mix deps.get                  # layer busts ONLY on lockfile change
   COPY . .                          # source above — every-day edits keep deps warm
   RUN MIX_ENV=test mix compile
   ```

   Prefer this over `--mount=type=cache` for deps: cache mounts have been observed
   coming up empty on fresh builders (fleet incident, timely.noizu.com), and mix
   compile then runs with no deps at all. If cache mounts must stay, suffix IDs with
   `${TARGETARCH}` (static IDs contaminate across arch builds).

2. **GHA cache for buildx**: `cache-from: type=gha` + `cache-to: type=gha,mode=max`
   with a per-image **scope**; add `restore-keys` fallbacks so a scope miss still
   lands a partial cache. On the push job, restore read-only (`cache-from` only) —
   the build job owns `cache-to`.

3. **Cross-arch builds never emulate the compile step.** Binplace Dockerfile:
   `deps`/`build` stages `FROM --platform=$BUILDPLATFORM` (native compile, no QEMU),
   a `prod-deps` stage on `$TARGETPLATFORM` for arch-correct `node_modules`, then
   COPY the arch-independent build output and overwrite `node_modules` from
   `prod-deps`. Verified pattern (therobotmakes frontend); Next/Turbopack V8 workers
   SIGSEGV under QEMU otherwise.

4. **Test-job caches**: key on lockfile hash; compile `MIX_ENV=test`, never dev
   (dev artifacts in cache = pure waste — fleet-proven on therobotdrafts).

## Parallelism from t=0

- `test-backend`, `test-web`, `build` start immediately — no `needs:` before the gate.
- Push job `needs: [test-backend, test-web, smoke]` — nothing lands in the registry
  pre-gate. PR runs run tests + build + smoke only; never push or deploy.
- Image transport: build once, ship `docker save | gzip -1` + upload-artifact
  (retention ~3d), or rebuild-at-push from the warm read-only cache.
- Concurrency: `concurrency: { group: ci-${{ github.ref }}, cancel-in-progress: true }`.

## Mechanics

- Match the surrounding repo's workflow style (job names, action versions) — write
  like the existing file.
- If the repo has **no** workflow at all (symptom `absent`), stand one up from the
  shape above; start minimal (test + build + push + bump-chart) and let s5 add tiers.
- Sizing: one working-session chunk. If the fix list is long, land the critical-path
  items first (measured in s1) and note the rest in the audit for a follow-up.
- List every file touched in the run log — s7's report and the m2/m5 gates rely on
  the working tree being the only place changes exist.
