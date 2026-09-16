# s10 — Kill/scale review (USER DECISION GATE)

`confirmation: user` — the runner presents the analysis, the **user decides**, and the
decision must be consistent with the criteria declared in m1 *before* any spend
happened. The m5 gate enforces that citation: a decision that ignores the pre-declared
kill criteria fails the milestone even if the numbers are good.

## Procedure

1. Compute the actuals from `{runs_dir}/spend-log.csv`: total spend, total conversions,
   observed CPA, best/worst `utm_content` variants, pacing profile.
2. Quote each `- Kill:` criterion from `marketing/ppc/audience-brief.md` **verbatim**,
   next to the actual number it is tested against, and mark triggered/not-triggered.
3. Decide — the vocabulary is exactly one of:
   - **scale** — no kill criterion triggered, CPA at or better than target, at least
     one variant clearly winning: propose the next budget tier (a NEW decision, with a
     new cap, for the user to approve — never auto-raise).
   - **iterate** — no kill criterion triggered but CPA above target or no variant
     separated: name the single highest-confidence change (audience, landing, variant
     mix) and keep the cap.
   - **kill** — any kill criterion triggered, or the platform shows a structural
     mismatch (no conversion-path volume at any CPA): pause the campaign. Say the
     number that killed it, not a feeling.
4. Write `marketing/ppc/scale-kill-review.md`:

```markdown
# Scale/kill review — <campaign slug>

## Metrics
| Metric | Target/kill line | Actual | Source |
|---|---|---|---|
| CPA | <target> | <actual> | spend-log.csv |
| Total spend | <cap × days> | <actual> | spend-log.csv |
| Conversions | — | <actual> | spend-log.csv |
| Best variant (utm_content) | — | <value> | platform per-variant |

## Criteria evaluation
- Kill: "<verbatim criterion>" — <triggered / not triggered> (actual: <number>)
- Kill: "<verbatim criterion>" — …

- Decision: scale | iterate | kill — <one-sentence justification naming the numbers>
- Approved: <user name/handle> — <date>
```

## Anti-rationalization notes (read aloud if tempted)

- Sunk cost is not an argument. "We've already spent X" appears in zero kill criteria.
- A winning variant does not rescue triggered kill criteria — criteria trigger on
  campaign economics, not on hope inside one ad.
- The user may overrule the criteria (it is their money), but the review must record
  that the decision overrode a triggered criterion — silent overrides are how
  "temporary" campaigns survive for quarters.

## Gate

`{plan_root}/bundled/ppc-gate.sh review marketing/ppc/scale-kill-review.md` — metrics
table (header + separator + ≥2 data rows), `- Decision:` line, `- Approved:` line. The
judge item goes further: the runner quotes the m1 criteria and the decision's numbers
side by side.
