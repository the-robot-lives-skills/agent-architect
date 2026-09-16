# nrp-rnd-study — Introduction

An executable run plan that answers a research question with evidence: frame a
falsifiable hypothesis, design the minimum viable experiment, run data collection with
deviations logged, analyze against pre-registered thresholds, and publish findings —
tracked end to end by the experiment log's Status state machine, where a falsified or
abandoned-but-answered study is as much a success as a confirmed one.

## What a run produces

- **`{runs_dir}/experiment-log.md`** — the `EXP-YYYY-NNN` log: Status line at the
  current state, dated Status History of every transition, plus Research Question,
  Hypothesis (H1/H0), Variables, Method, Success Criteria, Data Collection, Results,
  Conclusions.
- **`{runs_dir}/raw-data/`** — the collected data, exactly as gathered, never edited.
- **`{runs_dir}/collection-log.md`** — period, sample size actual vs planned, and a
  Deviations section logging every departure from protocol.
- **`{runs_dir}/analysis.md`** — each criterion's measured value vs threshold, effect
  size, alternative explanations, confidence.
- **`{runs_dir}/findings.md`** — ≥6 sections ending in a Publication disposition:
  Summary, Research Question, Hypothesis & Success Criteria, Method, Results,
  Conclusions (`H1 supported?` + confidence + caveats), Limitations & Next Steps.
- The actual thing: an answer to `{inputs.question}` a third party could check — and
  replicate from the logs alone.

## What a run needs (inputs)

| Input | Required | Purpose |
|---|---|---|
| `question` | yes | the research question, one sentence |
| `success_signal` | yes | what result would settle it — operationalized into H1/criteria in m1–m2 |
| `spend_cap` | no (default `$0`) | anything above waits for explicit user approval before the money moves |
| `publish_target` | no (default `none`) | where findings publish; `none` keeps them local |
| `data_tooling` | no (default: POSIX shell) | collection/analysis tooling — verified in preflight, not assumed |

## Preconditions

- A writable working directory for `{runs_dir}`.
- Whatever tooling `{inputs.data_tooling}` names resolves before s3 (preflight probes
  it; the common python3/node/curl probes are declared non-required).
- No utility is required: every gate uses shell builtins (`test`, `grep`, `ls`).

## The consent rules

Free/local studies proceed unattended. Any spend above `{inputs.spend_cap}` — paid
APIs, provisioned infra, paid participants — pauses for explicit user approval before
the money moves, and the approval is logged. Publishing to an external target is
irreversible, so the s6 publish step always confirms with the user first; with
`publish_target: none` it is a logged no-op.

## The state machine

`Proposed → Designed → Running → Collected → Analyzed → Complete | Abandoned` — one
dated transition per boundary in the log's Status History, grepped at every milestone
gate. Abandoned is reachable from any state and always carries a concrete reason;
an abandoned study that answers the question is a valid COMPLETE.

## Related

- Manifest schema: **run-planner** (`references/plan-manifest-spec.md`)
- Source discipline: **research-and-development** (6-phase workflow, experiment-log
  format, analysis checklist, publication formats)
- Sibling plan: **nrp-spike** — answers go/no-go feasibility; this plan answers truth
  questions
