# Run Log — {plan.name} · {run_id}

> Human-readable narrative for one run. The machine checkpoint beside this file
> (`run-state.yaml`) is authoritative for state; this log is authoritative for WHY.
> One entry per step, one per gate. Evidence is quoted or pathed, never asserted.

## Header

| | |
|---|---|
| Plan | {plan.name} v{plan.version} |
| Fingerprint | `sha256:…` (at run start) |
| Run ID | {run_id} |
| Working dir | `/abs/path/to/target/project` |
| Started | YYYY-MM-DDTHH:MM:SSZ |

## Preflight

- Utilities: `<id>` ✅ / ⚠️ missing-optional (degradation logged below)
- Preflight checklist: item → verdict
- Inputs collected: `{inputs.x}` = … (source: user/file/default)

## Steps

### s1 — {title} (milestone m1)

- **Skills loaded:** <name> (or: fallback used — <why>)
- **Actions:** what was actually done
- **Evidence:** `path/or/command/output` — quote the deciding lines
- **Deviations:** none | {what, why} (out-of-scope class (a) fix)
- **done_when:** item → pass/fail (attempts: N)

*(repeat per step)*

## Milestone gates

### m1 — {title}

| Criterion | Verdict | Evidence |
|---|---|---|
| {exit_criteria text} | pass | `verify` output / quoted inspection |
| {judge-checked criterion} | pass | runner inspected `<file>`, quotes: "…" |

**Gate verdict: PASS** · checked at fingerprint `sha256:…`

## Blocked / escalated events

| When | State | Blocker | Resolution |
|---|---|---|---|
| ts | BLOCKED_UTILITY | `<util>` missing | user installed; re-check passed |

## Re-baseline log

*(empty unless the plan drifted mid-run)*

| From → To | Version delta | User consent | Gates re-run |
|---|---|---|---|

## Plan feedback

*(class (c) findings for the plan's next version — copied from run-state.yaml)*

- {finding, where in the plan, suggested change}

## Milestone retros

*(one block per passed gate — mini-AAR + tweaks panel; approvals recorded here)*

### m{N} retro

- Friction: {failed verifies, repairs, fallbacks}
- Plan tweaks: {what, why, class PATCH/MINOR/MAJOR} — **approved/dismissed by user**
- Skill tweaks: {run-planner doctrine gaps} — **approved/dismissed by user**

## Run AAR

| Question | Answer (evidence-cited) |
|---|---|
| Planned | {milestones + acceptance, one line each} |
| Actual | {gate verdicts, outcomes, evidence pointers} |
| Why the difference | {per deviation/repair/escalation: root cause} |
| Sustain | {keep doing} |
| Improve | {→ copied into plan_feedback[]} |
| Stop | {notes for plan maintainer} |

## Completion report

- **Verdict:** COMPLETE | COMPLETE (degraded — waived criteria listed) | ABORTED at <state>
- Acceptance criteria: criterion → verdict (+evidence)
- Artifacts: `path` → exists, verified
- Suggested handoff (advisory): {handoff targets}
