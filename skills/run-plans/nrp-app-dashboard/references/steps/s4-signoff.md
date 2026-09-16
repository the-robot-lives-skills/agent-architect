# s4 — Design critique and Ship/No-ship verdict

Run the graphic-designer sign-off model over the s3 wireframes/mockups and write
`{runs_dir}/design-signoff.md`. Load **graphic-designer**
(`references/design-signoff-checklist.md`, medium: web/UI; scorecard:
`assets/signoff-scorecard.md`). Fallback: the rubric distilled below — run it inline,
mechanism-named findings only, and note the degradation in the run log.

This step critiques; it does NOT get user approval (that is s5, a separate user
confirmation). Do not modify the wireframes in this step except to fix findings —
revised wireframes get re-critiqued before the verdict.

## Verdict model

Every finding gets a tier:

- **Blocking** — a mechanical failure that would ship broken: contrast below 4.5:1
  (body) / 3:1 (UI); no defined empty/error state for a region; grid spans inconsistent
  with the stated 8pt rhythm; chart type that cannot represent the metric's shape;
  keyboard order unreachable region. Blocking ⇒ verdict is **No-ship** until fixed.
- **Advisory** — would ship, but worse: type-scale ratio drifting, legend placement,
  density above comfort. Ship allowed with advisories recorded.
- **Nit** — taste-level; record, never gate.

No adjectives without mechanisms: "clean" is not a finding; "tile gutters alternate
12/16/12px breaking the 8pt rhythm — normalize to 16px" is.

## Critique checklist (walk in order)

1. **System** — is there one grid, one type scale, one spacing unit? Name them; any
   element outside the system is a finding.
2. **Hierarchy** — does the KPI row read first, primary chart second, tables last?
   Check size/weight/position mechanics, not intent.
3. **Data honesty** — chart types match metric shapes (spec inventory); axes start
   where honesty requires; deltas state their baseline.
4. **States** — every region's loading/empty/error drawn or annotated; empty states
   carry copy + action.
5. **Contrast** — spot-check ink-on-surface pairs against the theme tokens (both light
   and dark if the app ships both); quote the computed ratios for anything near the
   line.
6. **Density & negative space** — gutters, row rhythm, whitespace budget at production
   data volume.
7. **Keyboard/a11y on paper** — tab order annotation complete; every chart has a
   planned text alternative.

## Sign-off record format (`{runs_dir}/design-signoff.md`)

```
# Design Sign-off — dashboard
date: YYYY-MM-DD
reviewed: <paths of the dashboard-* files>
spec: project-management/dashboard-spec.md

## Blocking
<findings, each: mechanism + concrete fix + status: open|fixed>

## Advisory
<findings>

## Nit
<findings>

verdict: ship|no-ship
```

Rules: fix Blocking findings (editing the wireframes), re-critique the fixes, then set
the verdict. The m3 gate greps `^verdict: ship` and a human-inspected empty Blocking
section — so when the section is empty, leave it present but empty, never delete it.

s5 (next step) presents this record to the user; the gate only closes when the user
appends approval. A `no-ship` verdict that survives a second critique round escalates
instead of looping.
