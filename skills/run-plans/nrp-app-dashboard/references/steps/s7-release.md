# s7 — Release: feature PR toward develop (user-confirmed)

Land the work per house flow. This step is `confirmation: user` (the runner waits for
explicit approval before executing) and is the plan's only non-idempotent step —
resume re-verifies rather than re-executing, because re-running it could open a
duplicate PR.

## House flow (fleet policy — non-negotiable)

1. All work sits on a **feature branch forked from `develop`** in the app repo.
2. Open the PR **targeting `develop`** — never `main`. `main` is release-only; the
   develop→main merge happens through the separate release flow, never in this run.
3. No helm chart tag bumps by hand — CI owns release tags after the release merge.
4. PR description: what the dashboard shows, the spec path, sign-off reference, test
   evidence pointer. End with the house attribution line
   (`Co-Authored-By: Loom <loom@therobotlives.com>`).

If the app's convention is PR-per-contribution into an epic branch (worktree epic
workflow), follow the app's existing pattern instead and record the deviation in
`{runs_dir}/release.md`.

## Record

Write `{runs_dir}/release.md`:

```
branch: <feature branch>
pr: <full PR URL — the gate greps pull/<number> from this file>
target: develop
notes: <anything the release flow needs to know>
```

## Handoff (do NOT execute here)

After this PR merges to `develop`, the **nrp-release-promote** run plan owns the
release (develop→main merge, CI tag bump, ArgoCD sync). This plan does not duplicate
that flow — it waits, then s9 verifies the result live. Surface the handoff to the
user: "PR open; run nrp-release-promote after merge, then this run's s9 completes the
live verification."

## Done when

- `{runs_dir}/release.md` records the PR URL (a `pull/<number>` URL — that literal
  shape is the m6 gate's grep target).
