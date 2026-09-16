# s6 — Draft the campaign settings checklist

Produce `marketing/ppc/campaign-settings.md` — the settings the campaign will be built
with, decided here rather than poked at inside the platform UI later. Every row is a
decision made once, recorded, and auditable.

## Document shape

```markdown
# Campaign settings — <campaign slug>

## Settings
- platform: google-ads | meta | other
- campaign type: search | conversion (meta) | …
- objective: <conversions / leads / sales — never "traffic">
- bidding: <manual CPC or platform smart bidding, and WHY given a tiny budget>
- daily budget: <the run's declared cap, plain number — must equal it exactly>
- geo: <targets and exclusions>
- language: <…>
- schedule: <ad schedule, timezone>
- devices: <all / adjustments>
- conversion event: <the run's conversion_event, mapped to the platform conversion action>
- network exclusions: <google-ads: display network OFF, search partners note; meta: audience network note>
- build status: drafted | built (pending launch) | launched

## Rationale
<one short paragraph per non-obvious row>
```

## Settings that matter disproportionately on a small budget

- **Objective = conversions**, never traffic. Traffic objectives buy clicks that were
  never going to convert; on a capped budget that is fatal.
- **Bidding:** start manual CPC (or lowest-cost with a conversion target) — smart
  bidding needs conversion volume a small pilot does not have. Record the reasoning;
  revisit at m5.
- **Network exclusions:** for google-ads search campaigns, the display network is OFF
  (its traffic converts poorly and burns capped budget silently). Decide search
  partners explicitly and record the choice.
- **Daily budget = the cap, exactly.** The `settings` gate compares the number
  numerically; a "roughly the cap" fails. If the platform multiplies monthly budgets
  (~30.4x daily), compute and record the equivalent so the effective daily spend
  still honors the cap.
- **Conversion mapping:** the platform conversion action must map 1:1 to the
  `{inputs.conversion_event}` verified in m2 — same event, same counting.

## Gate

`{plan_root}/bundled/ppc-gate.sh settings marketing/ppc/campaign-settings.md <cap>` —
requires `- platform:`, `- daily budget:` (numeric equal to cap), `- conversion event:`,
`- bidding:`, `- build status:` lines. The build-status line starts at `drafted`; s7
updates it.
