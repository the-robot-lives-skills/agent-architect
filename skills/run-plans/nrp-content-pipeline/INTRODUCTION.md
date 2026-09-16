# INTRODUCTION — nrp-content-pipeline

Canonical I/O contract for this run plan.

## Inputs a run needs

| Input | Required | What it is |
|---|---|---|
| `site` | yes | The site/domain the pipeline is for; the run's working directory should be its repo or content workspace |
| `niche` | yes | Topic area to research and publish in |
| `cadence` | no | Posts per week, integer (default: 2) |
| `horizon` | no | Calendar horizon in weeks, integer (default: 4) |

## Artifacts a run outputs

| Artifact | Path (relative to working directory) | Gate |
|---|---|---|
| research corpus | `content/research-corpus.md` | m1 |
| topic backlog | `content/topic-backlog.md` | m2 (bundled backlog-check) |
| abstracts | `content/abstracts.md` | m3 |
| editorial calendar | `content/editorial-calendar.md` | m4 (bundled calendar-check), re-checked m5 (bundled pipeline-check) |
| handoff notes | `content/handoff-notes.md` | m5 |
| scope notes | `{runs_dir}/scope-notes.md` | step s1 |

## Milestones

1. **m1 Research Corpus** — scope notes saved; corpus with ≥10 source-cited trend/keyword
   entries
2. **m2 Demand Validation** — every backlog row has a numeric demand score and an
   explicit proceed/refine/skip decision; ≥ (cadence x horizon) eligible rows
3. **m3 Ideation & Abstracts** — ≥ (cadence x horizon) abstracts, each with
   Type/Platform/Keywords/Hook/Effort
4. **m4 Editorial Calendar** — the full horizon dated, topic-assigned, channel-assigned,
   in date order (bundled calendar-check)
5. **m5 Handoff Notes & Consistency** — every calendar topic has an abstract and an
   assignment (bundled pipeline-check); Scope line records that nothing was published

## The gates

`bundled/backlog-check.sh`, `bundled/calendar-check.sh`, and `bundled/pipeline-check.sh`
(stdlib sh + awk) are the m2/m4/m5 verifiers — exit 0 only when the row/slot/cross-check
shape holds at the declared counts. Deleting any required field flips the gate. All
three need `awk` (required CLI utility; BLOCKED_UTILITY + install hint when missing).

## Failure & resume

All steps are idempotent (full-file rewrites, never appends); a crash mid-milestone
costs one step, not the run. Resume re-verifies completed steps cheaply and continues at
the first incomplete step, gated by a plan.yaml fingerprint check. on_fail defaults
everywhere (steps retry once, gates twice, then escalate to a human).

No step carries `confirmation: user` — this plan publishes nothing; its most invasive
act is writing files under `content/`.

## Skills leveraged (advisory, all with fallbacks)

content-generator (primary — research prompts, demand rubric, ideation, abstract and
calendar templates) · market-intelligence (competitor gap validation) · seo-guru
(keyword/search-intent sanity). Absent skills degrade the run and are logged; they never
block it.

## Handoff

On COMPLETE the runner suggests **nrp-launch**: the calendar is the launch feed.
**nrp-seo-baseline** is the prerequisite — run it first, or record a conscious waiver in
the run log.

## Prerequisite note

`plans[]` references nrp-launch, authored in the same wave as this plan; until it
merges, the handoff target is a declared forward reference (changelog-noted).
