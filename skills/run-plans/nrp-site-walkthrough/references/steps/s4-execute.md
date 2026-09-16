# s4 — Execute each walkthrough

This step takes **external actions on the live target** — goal flows may submit forms,
create accounts, or place records. That is why the step carries `confirmation: user`:
the runner waits for explicit approval before driving the site, and the run log records
that approval. Goals that mutate data should use the test values from the registry's
`variables:` (test email addresses, etc.), never real user data.

## Per goal, per script

Work through `walkthroughs/<goal>.md` one script at a time, creating
`{runs_dir}/executions/<goal>/` for each. For every step, append a transcript row to
the goal's `evidence.md`:

```
| # | Step | Action | Observed | OK? |
|---|------|--------|----------|-----|
| 1 | Navigate to Home | GET {inputs.target_url} | 200, title "…" | ✅ |
```

Evidence mode follows `{inputs.browser_tooling}`:

- **Browser tooling available** — screenshot every page navigation, form submission,
  state change, and error state to `{runs_dir}/executions/<goal>/step<N>-<slug>.png`,
  and reference each from `evidence.md` (site-walkthrough screenshot rules).
- **No browser tooling** — state `Screenshots omitted — textual-evidence mode` at the
  top of `evidence.md` and ground every observation in DOM excerpts / fetched HTML.
  The report (s5) will declare this mode too.

Login-gated goals: use credentials the user supplied mid-run (or the nrp-sso-smoke
recipe on OIDC portfolio apps). Never reuse a personal session.

## Verdict rules (sdet-engineer judgment when installed; the rules are normative)

At the goal's terminal step, check every success criterion against what was actually
observed, then write `{runs_dir}/executions/<goal>/verdict.txt`:

- **`VERDICT: PASS`** — all success criteria verified, **no fallback edge was taken**.
- **`VERDICT: FALLBACK-USED`** — the goal completed, but via a modeled fallback edge
  (browse-instead-of-search). Name the edge taken and the step that triggered it in
  `evidence.md`. A fallback that satisfies the goal's success criteria is a real user
  path — hence a distinct verdict, not a failure.
- **`FAIL` (→ repair ladder)** — a step failed: element not found, action rejected,
  success criterion unverifiable.

`verdict.txt` is one line: `VERDICT: PASS` / `VERDICT: FALLBACK-USED` — the m4 gate
greps exactly this pattern and rejects FAIL/blank.

## The repair ladder (bounded: `repair_attempts: 2`, then escalate)

On a FAIL:

1. **Repair attempt 1** — re-check the failing step's selector against the *live* DOM
   (the registry selector may be stale — a redesign, a renamed class). If the element
   moved, update the page YAML + walkthrough, note the drift in `evidence.md`, and
   retry the step once.
2. **Repair attempt 2** — if it still fails, decide honestly: is this a broken user
   path (site bug) or automation flake (timing, overlay, animation)? One cooldown
   retry for flake-shaped failures.
3. **Escalate** — still failing ⇒ the run ends escalated, **not COMPLETE**: write
   `VERDICT: FAIL` + the failing step quoted verbatim from the walkthrough into
   `evidence.md`, and stop. s5 (if reached via a later re-run) records the escalation
   in the report; this run's report states `Verdict: ESCALATED`.

Do not soften a FAIL into FALLBACK-USED by inventing a path that isn't a registry
edge — that's exactly the failure the two-verdict scheme exists to prevent.

## Done when

- One `executions/<goal>/` per goal YAML, each containing `verdict.txt`
  (`VERDICT: PASS|FALLBACK-USED`) and `evidence.md` with the transcript table.
- Each `evidence.md` quotes the terminal observation — the success criteria marked
  verified with what was actually seen (m4's judge-checked item; the runner quotes one
  into the run log).
- Screenshots present (browser mode) or the textual-evidence note (no-browser mode).
- The s4 `confirmation: user` approval is recorded in the run log.
