# s8 — Wire tiers into CI without slowing the fast lane

Edit `{inputs.repo_path}/{inputs.ci_workflow}` **in the working tree** (s10 commits;
do not push from this step). Target shape — adapt names to the file's existing jobs:

```yaml
  # fast lane: every push to develop — was: unit only. Now: unit + smoke, still ≤ smoke budget.
  test-smoke:
    if: github.event_name == 'push' || github.event_name == 'pull_request'
    runs-on: ubuntu-latest
    steps:
      # reuse the checkout/setup/cache steps the existing test job uses — same cache
      # keys so the push lane keeps its warm-cache advantage
      - run: npx start-server-and-test 'dev server cmd' http://localhost:4000 \
              'npx cypress run --spec "cypress/e2e/smoke/**/*"'

  # verdict lane: PRs only — full user-path coverage where a human is waiting on it
  test-critical:
    if: github.event_name == 'pull_request'
    runs-on: ubuntu-latest
    steps:
      - run: npx start-server-and-test 'dev server cmd' http://localhost:4000 \
              'npx cypress run --spec "cypress/e2e/critical/**/*"'

  # only when the full tier was adopted: schedule/dispatch, never push/PR
  test-full:
    if: github.event_name == 'schedule' || github.event_name == 'workflow_dispatch'
    ...
```

## Rules the m5 gate enforces

1. **Tier jobs are separate jobs** — one grep-able job per tier, named after it
   (`smoke` must literally appear; the gate greps for it).
2. **The push lane keeps its budget.** Before: push ran unit tests only. After: push
   runs unit + smoke and must still fit the smoke budget from tier-design.md. If the
   pre-existing push lane was already near its own timeout, move unit tests to a
   shared step with the smoke tier and say so in the record — do not silently double
   the push lane.
3. **Cypress binary caching**: add the cypress binary + `~/.cache/Cypress` to the
   workflow's cache steps (or reuse the repo's existing node_modules cache) — first
   runs without cache are the usual reason a "fast" tier isn't.
4. **CI needs its creds**: if specs need a test account or seed tokens, they come from
   repo/org secrets referenced by name — never literals in the yaml. If the creds
   don't exist as secrets yet, note it in the record as a follow-up (precedent:
   tobor-stage lane ships locally first, CI creds decided separately) and make the
   tier jobs `continue-on-error: false` only once creds land.
5. **No chart tags, no deploy logic** in these edits — this plan touches test lanes
   only; the release lane is nrp-release-promote's business.

When done, the runner re-reads the yaml and quotes the smoke and critical job blocks
as m5's evidence — write the yaml so those quotes are legible (comments naming each
tier and its budget).
