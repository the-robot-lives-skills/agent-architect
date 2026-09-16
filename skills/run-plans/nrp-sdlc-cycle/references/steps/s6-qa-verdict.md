# s6 — QA gate

Goal: confidence to ship, stated as a verdict with evidence — the sdet qa-gate
pattern applied to this cycle's ticket set.

## The pattern

For every ticket whose build state says **merged**, judge the ticket against its own
acceptance criteria and issue a verdict. A verdict without quoted evidence does not
stand; an adjective ("looks good") is not evidence. Per ticket:

1. **Scoped tests** — run the suite covering the changed code; quote the pass line
   (command + count), not "tests pass".
2. **E2E smoke** — the end-to-end path the acceptance criteria name; quote the
   asserting test or the observed behavior (command + result).
3. **Acceptance demonstrated** — walk each sentence of the ticket's `Acceptance:` line
   and attach its evidence. Any sentence without evidence = the verdict fails that
   ticket.
4. **Telemetry live** — confirm the hooks from the ticket's `Telemetry:` criteria
   actually emit (a test event in the dashboard counts; "the code looks right" does
   not).

Deferred tickets get `verdict: n/a (deferred — see build state)`, never PASS.

## Output format

`{runs_dir}/m4-qa-verdict.md`:

```markdown
## tkt-001 — remember payment method at checkout
verdict: PASS
evidence: mix test test/e2e/checkout_saved_method_test.exs — 3 tests, 0 failures;
  smoke event checkout_method_preselected visible in dashboard within 60s.

## tkt-002 — ...
verdict: FAIL — acceptance sentence 2 (keyboard nav) has no evidence; scoped suite
  green but E2E not exercised. Returned to build.

overall verdict: PASS
```

The milestone gate greps `^overall verdict: PASS` — it only exists when every merged
ticket passed. If any merged ticket FAILs, return it to s4 (fix or defer with
reason), then re-issue the verdict; do not soften the overall line to unblock the run.

> For test-tier design and what a qa verdict should weigh, see **sdet-engineer**
> (acceptance-criteria judging, E2E strategy). If the failures reveal tier gaps
> rather than ticket bugs, note them for nrp-test-hardening in the retro.
