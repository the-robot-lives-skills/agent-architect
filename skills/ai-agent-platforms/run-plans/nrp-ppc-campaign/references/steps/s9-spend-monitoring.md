# s9 — Log spend & monitor pacing (bounded window)

Collect one CSV row per day for the `{inputs.monitor_days}`-day window (default 7) into
`{runs_dir}/spend-log.csv`. This is an **append step** — honestly `idempotent: false`;
on resume, verify the rows that exist rather than re-writing the window.

## Format (the gate parses exactly this)

```csv
date,spend,conversions,cost_per_conv
2026-09-17,41.20,2,20.60
2026-09-18,50.00,0,0
```

- Header is exactly `date,spend,conversions,cost_per_conv` — no spaces, no BOM.
- `spend` in account currency, plain number. A zero-spend day is a real row (the
  pacing gate counts rows, so a paused day still counts — but note why in
  `{runs_dir}/campaign-record.md`).
- `cost_per_conv` is `0` when conversions are 0 — do not invent a number.

## Where the numbers come from

- Platform dashboard daily views, entered by hand with the date labeled; or
- A platform-exported CSV/JSON normalized into the schema above. For JSON exports,
  `jq` (optional utility) does the shaping:

```sh
jq -r '.rows[] | [.date, (.spend|tostring), (.conversions|tostring), (.cost_per_conv//0|tostring)] | join(",")' export.json >> {runs_dir}/spend-log.csv
```

## The daily discipline

1. Append the row for the day (same time each day — pacing drifts intra-day; the cap
   check is against platform-reported *charged* spend, not impressions).
2. Sanity-check pacing: cumulative spend should track ~cap × days elapsed. Wildly
   under-pacing means targeting too narrow; over-pacing risks a cap breach.
3. **If any single day exceeds the cap** (platform budgets can overshoot on
   high-velocity days): lower the platform daily budget so the trailing average
   honors the cap, note the remediation in the campaign record, and keep logging. The
   pacing gate failing the milestone is a real signal — escalate it, do not edit the
   CSV to hide it. **Never edit an existing row.**
4. Reconcile weekly: spend-log conversion counts vs platform-reported conversions.
   Any mismatch beyond rounding goes in the campaign record with both numbers quoted —
   the m4 exit gate asks the runner to quote this reconciliation.

## Gate

```sh
{plan_root}/bundled/ppc-gate.sh pace {runs_dir}/spend-log.csv {inputs.daily_budget_cap} {inputs.monitor_days}
```

— header exact, ≥ `{inputs.monitor_days}` data rows, every row's spend ≤ cap. This
gate failing is why m4 exists; it is the mechanical form of "never spend more than we
decided to spend."
