# s2 — Screen against the constraint set

Create `{runs_dir}/screening.md`. The step's gates: a **`## Survivors`** section, and a
**`- constraint:` line for every `ELIMINATED` candidate** (the gate compares counts — an
elimination without a constraint line fails it).

> The quick-filter dimensions come from **market-intelligence** (`SKILL.md`, Phase 2).
> Inlined below so the run proceeds without the skill (log the degradation).

## File skeleton (exact — the gates grep it)

```markdown
# Screening log

## Eliminated

### <niche name> — ELIMINATED
- constraint: <time | skills | budget | audience-size | willingness-to-pay | accessibility | advantage>
- evidence: <one-line observation that justifies the kill>

## Survivors
- <niche name> — <one line on why it survived>
```

The `constraint:` value must name **one specific constraint** — either from the user's
recorded constraint set (time / skills / budget, per `{inputs.constraints}`) or from the
quick-filter dimensions below. "Didn't seem great" is not a constraint.

## Quick filter (kill criteria)

Fail a candidate when any of these hold:

- **Audience size** — no evidence of a community or interest group of meaningful size
- **Willingness to pay** — nothing comparable sells to this audience; no proof anyone
  spends money on the problem
- **Fit** — the problem does not suit the runner's realistic product formats
- **Advantage** — the runner has no knowledge edge and no path to one; anyone could
  build it, so anyone will
- **Accessibility** — no reachable online gathering place for the audience

Constraint-set kills (when `{inputs.constraints}` records limits): time-to-first-artifact
beyond the time budget, skills the runner cannot realistically acquire, spend beyond the
budget. These take precedence over filter kills — a niche that fails the user's actual
budget is dead regardless of demand.

## Procedure

1. **Take candidates one at a time** from `{runs_dir}/candidates.md`. For each, spend at
   most one quick lookup (a search, a community glance) — screening is cheap kills, not
   research. Deep verification is s3/s4's job.
2. **Write an ELIMINATED section per kill**, constraint first, then the one-line
   evidence. If the lookup is inconclusive, don't kill on a hunch — mark it a survivor
   and let s3 spend the depth.
3. **List survivors** in the Survivors section. Expect roughly 3–7 from a 10–20 pool
   (market-intelligence's Phase 2 target: down to 5–7 serious contenders).
4. **Never delete an eliminated candidate's section on rewrite** — the audit trail of
   named constraints IS this artifact's value. A rewrite reproduces prior eliminations
   verbatim and appends new ones.

## What "done" looks like

The m2 gate passes mechanically when constraint lines ≥ ELIMINATED count and Survivors
exists; the judge-checked item then verifies each quoted constraint is a *real*
constraint from the set — so name constraints precisely, not generically.
