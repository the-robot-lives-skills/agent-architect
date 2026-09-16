# nrp-spike — Introduction

An executable run plan that answers a feasibility question with evidence: frame the
hypothesis and kill criteria before building, spike the riskiest part, measure every
success criterion, score feasibility, and issue a GO/NO-GO report — where NO-GO backed
by evidence is as much a success as GO.

## What a run produces

- **`{runs_dir}/framing-brief.md`** — hypothesis, ≥3 testable success criteria, kill
  criteria, anti-scope, timebox (written before any code).
- **`{runs_dir}/spike-transcript.md`** — build decisions, halfway checkpoint, and the
  end-to-end run: command + real output quoted, success or failure.
- **`{runs_dir}/evidence-matrix.md`** — one measured-result row per criterion.
- **`{runs_dir}/feasibility-scores.md`** — the six-dimension matrix, 1–5 each, with
  the computed average.
- **`{runs_dir}/go-nogo-report.md`** — ≥5 sections ending in
  `Recommendation: GO|GO WITH CONDITIONS|NO-GO` with rationale and next steps.
- The actual thing: a defensible decision about whether the candidate approach is
  worth production investment.

## What a run needs (inputs)

| Input | Required | Purpose |
|---|---|---|
| `question` | yes | the feasibility question, one sentence |
| `approach` | yes | the candidate approach/technology under test |
| `timebox` | no (default `one working session`) | translated into a bounded build/test effort budget before s2 |
| `spend_cap` | no (default `$0`) | anything above waits for explicit mid-run user approval |
| `spike_dir` | no (default `spike/`) | scratch dir for throwaway code, relative to the working directory |
| `runtime` | no (default: POSIX shell) | the spike's toolchain — verified in preflight, not assumed |

## Preconditions

- A writable working directory for `{inputs.spike_dir}` and `{runs_dir}`.
- Whatever toolchain `{inputs.runtime}` names resolves on PATH (preflight probes it;
  the common python3/node/curl probes are declared non-required).
- No utility is required: every gate uses shell builtins (`test`, `grep`, `ls`).

## The consent rules

Free/local spikes proceed unattended. Any spend above `{inputs.spend_cap}` — paid API
calls, provisioned infra — pauses for explicit user approval before the money moves,
and the approval is logged in the run log. The spike code is throwaway and touches
nothing it doesn't have to; there are no destructive steps.

## Related

- Manifest schema: **run-planner** (`references/plan-manifest-spec.md`)
- Source discipline: **rapid-prototype** (hypothesis extraction, spike rules,
  feasibility rubric, report template)
