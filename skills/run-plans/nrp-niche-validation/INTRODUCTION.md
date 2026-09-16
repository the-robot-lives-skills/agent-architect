# INTRODUCTION — nrp-niche-validation

Canonical I/O contract for this run plan.

## Inputs a run needs

| Input | Required | What it is |
|---|---|---|
| `market_space` | yes | The market space or domain to explore for niche opportunities |
| `constraints` | no | Time / skills / budget set to screen candidates against (default: unconstrained — recorded on the run when given) |
| `shortlist_size` | no | Target size of the final shortlist (default: 3) |

## Artifacts a run outputs

All under `{runs_dir}` (beside the run log):

| Artifact | Path | Gate |
|---|---|---|
| candidates | `{runs_dir}/candidates.md` | m1 |
| screening | `{runs_dir}/screening.md` | m2 |
| deep dives | `{runs_dir}/deep-dive.md` | m3 |
| validation | `{runs_dir}/validation.md` | m4 |
| shortlist | `{runs_dir}/shortlist.md` | m5 |

## Milestones

1. **m1 Discovery** — ≥10 candidate niches enumerated, each with its own section and a
   discovery source
2. **m2 Screening** — elimination log where every ELIMINATED candidate names the
   constraint that killed it; survivors listed
3. **m3 Deep Dive** — every survivor gets Demand / Competition / Monetization sections,
   strongest signals first
4. **m4 Validation** — every finalist gets ≥1 primary-signal probe (search-volume,
   community-pain, competitor-gap) with the deciding evidence quoted and classified
   against the signal hierarchy
5. **m5 Scored Shortlist** — six-dimension weighted score table (scorecard-verified
   shape/arithmetic/verdict) plus the ranked shortlist with evidence pointers; a thin or
   empty list is valid when the cited evidence justifies it

## The scorecard gate

`bundled/scorecard.sh` (stdlib sh + awk) is the m5/s5 verifier: exit 0 only when every
`### <niche>` block in shortlist.md carries all six dimension scores, a `- total:` that
matches the weighted arithmetic within 0.05, and a `- verdict:` consistent with the
thresholds (≥ 7.0 `pursue` · ≥ 5.0 `build-when-capacity` · else `pass`). Requires `awk`
(required CLI utility; BLOCKED_UTILITY + install hint when missing). `curl` is optional.

## Failure & resume

All steps are idempotent (full-file rewrite, never append); a crash mid-milestone costs
one step, not the run. Gates retry twice then escalate. Nothing in the default path
spends money — paid research tools require an explicit user go-ahead before use.

## Framework provenance

Promoted from the **market-intelligence** skill; its scoring rubric and signal hierarchy
are inlined in the step guides, so the run degrades gracefully if the skill is absent.
