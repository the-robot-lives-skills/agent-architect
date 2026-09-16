# Runner Protocol

How a run-planner runner executes an `nrp-*` plan: the state machine, checkpointing,
gates, failure policy, and resume/drift handling. The manifest contract lives in
`plan-manifest-spec.md`; this document is the runner's side of that contract.

**Prime directives** (a runner never violates these):
1. Never execute an unvalidated manifest (E-class findings halt before any step).
2. Never skip a gate silently — a waived gate requires the user and a run-log entry.
3. Never modify `plan.yaml` mid-run; drift goes through FINGERPRINT_CHECK/re-baseline.
4. Never install a missing utility unasked (show `install_hint`, block).
5. Never claim completion without evidence; the runner grades evidence, not intentions.

## 0. Plan resolution (where the runner looks)

Given a plan name `nrp-<name>` (or an explicit path), resolve in order — **first hit wins**:

1. **Explicit path** — user supplied a path; use it directly (name must still equal the dir, E003).
2. **`$NPL_SKILL_FOLDER/run-plans/`** — the fleet skill folder's family home: `nrp-<name>/` direct, or via the symlink index `all/nrp-<name>`. When `$NPL_SKILL_FOLDER` is set it outranks every default below.
3. **Installed skill folders** — the harness's skill dir: `~/.claude/skills/nrp-<name>` (Claude Code; Codex/Grok equivalents likewise), whether real dir or symlink.
4. **Skills-repo checkout** — `<skills-repo>/skills/ai-agent-platforms/run-plans/nrp-<name>` when a Portfolio/skills checkout is locatable (monorepo submodules included).
5. **Project-local** — `<working-dir>/project-management/plans/nrp-<name>` (nrp-conventions §3).

Unresolved ⇒ report every location searched and stop — never guess a path (domain-spelling corruption). Author mode uses the same order to decide placement defaults (§3 nrp-conventions).

## 1. States

```
IDLE, DISCOVER_RUN, VALIDATE_MANIFEST, INVALID_MANIFEST, PREFLIGHT, BLOCKED_UTILITY,
COLLECT_INPUTS, AWAIT_INPUTS, READY, RUNNING_STEP, AWAIT_CONFIRMATION, STEP_CHECK,
REPAIR_STEP, ESCALATED_STEP, MILESTONE_GATE, REPAIR_GATE, ESCALATED_GATE, ACCEPTANCE,
ESCALATED_ACCEPTANCE, HANDOFF, COMPLETE, ABORTED, HALTED
Resume-only: FINGERPRINT_CHECK, RESUME_VALIDATED, RESUME_REBASELINE, RUN_INVALIDATED, RECOVER
```

## 2. Transition table

| From | Event | To | Runner action |
|---|---|---|---|
| IDLE | run requested | DISCOVER_RUN | resolve plan (name or path); read `plan.yaml` |
| DISCOVER_RUN | no `run-state.yaml` in resolved `runs_dir` | VALIDATE_MANIFEST | fresh run |
| DISCOVER_RUN | `run-state.yaml` exists | FINGERPRINT_CHECK | §5 resume path |
| VALIDATE_MANIFEST | any E-class finding | INVALID_MANIFEST | report error-catalog message + fix; stop (spec §8) |
| VALIDATE_MANIFEST | clean (warnings dispositioned) | PREFLIGHT | run `check` for every declared utility |
| PREFLIGHT | required utility missing | BLOCKED_UTILITY | show id + `install_hint`; wait for user; re-check on go |
| PREFLIGHT | optional utility missing | PREFLIGHT | log degradation, continue |
| PREFLIGHT | all required present | COLLECT_INPUTS | resolve inputs (`from`: default/file first) |
| COLLECT_INPUTS | required input unobtainable | AWAIT_INPUTS | ask the user; record on answer |
| COLLECT_INPUTS | all inputs in | READY | mint `run_id`; write `run-state.yaml` + `run-log.md`; fingerprint v1 recorded |
| READY / between gates | next pending step | RUNNING_STEP | load step guide/skills (missing skill ⇒ `fallback`, log) |
| RUNNING_STEP | `confirmation: user` | AWAIT_CONFIRMATION | present step + why; wait |
| AWAIT_CONFIRMATION | approved | RUNNING_STEP | execute |
| AWAIT_CONFIRMATION | denied | ABORTED | log; state why; run resumable from checkpoint |
| RUNNING_STEP | work done | STEP_CHECK | evaluate `done_when` |
| STEP_CHECK | pass | (next step or MILESTONE_GATE) | record evidence in state + log; checkpoint |
| STEP_CHECK | fail, attempts < budget | REPAIR_STEP | one logged repair attempt → STEP_CHECK |
| STEP_CHECK | fail, budget spent | ESCALATED_STEP | §4 escalation script; user: retry/fix/abort |
| (all steps of milestone pass) | — | MILESTONE_GATE | evaluate `exit_criteria` + milestone `outputs` exist; re-record fingerprint |
| MILESTONE_GATE | pass | (next milestone or ACCEPTANCE) | gate verdict + fingerprint to state/log; **milestone retro** (§7): mini-AAR + tweaks panel, approve/dismiss offered non-blocking |
| MILESTONE_GATE | fail, attempts < budget | REPAIR_GATE | logged repair loop |
| MILESTONE_GATE | fail, budget spent | ESCALATED_GATE | user: fix / waive+log / abort |
| (last gate passed) | — | ACCEPTANCE | judge `acceptance_criteria` + `checklists.final` + all `must_exist` artifacts |
| ACCEPTANCE | fail | ESCALATED_ACCEPTANCE | user: fix / waive+log (outcome waivers are rare and loudly logged) |
| ACCEPTANCE | pass | HANDOFF | emit completion report: artifacts, criteria verdicts, deviations, plan_feedback |
| HANDOFF | — | COMPLETE | suggest `handoff` targets (advisory only) |

`HALTED`: INVALID_MANIFEST or a `then: halt` gate policy — resumable after user
intervention. `ABORTED`: user declined or aborted — resumable from checkpoint.

## 3. Checkpointing

At EVERY transition the runner rewrites `run-state.yaml` (template:
`assets/run-state-template.yaml`): `state`, per-step `status/attempts/evidence`, gate
verdicts with `checked_at_fingerprint`, `inputs_collected`, `deviations`,
`plan_feedback`, `rebaselines`, timestamps. `run-log.md` (template:
`assets/run-log-template.md`) carries the human narrative — one entry per step (inputs
used, actions, evidence, deviations) and one per gate (criterion → verdict → evidence).
A run that can't resume didn't checkpoint.

## 4. Escalation & degradation policy

**Escalate to the user (exhaustive):** gate/step failure past repair budget · required
input unobtainable · `confirmation: user` reached · out-of-scope discovery class (b)/(c) ·
confirmation denied · resume drift beyond PATCH without consent.

**Never escalate (log-only degradation):** advisory skill missing → use its `fallback` ·
optional utility missing → proceed, note in log · single criterion failing within repair
budget · judge-checked criterion passing — but the runner MUST state the evidence it
inspected, quoted, in the log.

**Out-of-scope discovery triage (never silently re-scope):**
- (a) trivial, affects current step → fix it, log in `deviations[]`, continue.
- (b) affects later steps/gates → BLOCKED (state `blocked_on`), present finding +
  recommendation, wait for user.
- (c) reveals the plan itself is wrong → log `plan_feedback[]` (feeds the plan's next
  version), continue under current plan while gates can still pass; else escalate.

**Escalation message shape:** current state + what failed (criterion quoted) + evidence
inspected + repair attempts made + the three options (fix now / waive+log / abort) + the
runner's recommendation. No open-ended "what do you want to do?" — recommend.

## 5. Resume & drift policy

`run-state.yaml` found ⇒ FINGERPRINT_CHECK: compare recorded `plan.fingerprint` (sha256
of `plan.yaml` bytes) against the current file. Also compare `plan.version`.

| Case | State | Action |
|---|---|---|
| fingerprint matches | RESUME_VALIDATED → RECOVER | clean resume |
| differs, delta PATCH | RESUME_VALIDATED → RECOVER | wording-only change: log the drift in `rebaselines[]` (consent not required), continue — gates are unchanged by definition |
| differs, delta MINOR | RESUME_REBASELINE | show changelog-diff summary + version pair; user consents → log `rebaselines[]`; re-check collected gate evidence against new criteria; re-run any changed gate |
| differs, delta MAJOR | RUN_INVALIDATED | run preserved read-only under `runs_dir`; report names the changed gates; fresh start required |

If the fingerprint differs but the version did NOT change, treat it as MAJOR-class drift
(untracked edit): RUN_INVALIDATED unless the user explicitly re-baselines.

RECOVER semantics:
- The step that was `in_progress` at interruption: if `idempotent: true` → re-execute;
  else re-verify via `done_when` first, execute only if verification fails.
- `complete` steps: cheap re-verify only (evidence still present / `verify` still exits
  0). Never blind re-execute.
- Gates already `pass` at the current fingerprint are not re-judged (unless the
  re-baseline changed their criteria).

## 6. Completion report

HANDOFF emits, in chat and appended to `run-log.md`: plan name+version, run_id, per-milestone
gate verdicts with evidence pointers, acceptance criteria verdicts, artifacts with paths,
`deviations[]` and `plan_feedback[]` summaries, and — as **suggestions, clearly advisory**
— the plan's `handoff` targets. Completion is claimed only when every acceptance criterion
and `must_exist` artifact is verified; a waived acceptance is a degraded completion and is
labeled as such in the report.

## 7. Run AAR & FOCUS ORDER

**Milestone retro (between gates):** at every MILESTONE_GATE **pass**, before starting the
next milestone, the runner emits a compact retro (≤10 lines in `run-log.md`):

- mini-AAR: what the milestone intended vs delivered; friction encountered (failed
  verifies, repairs, fallbacks used, weak judge-checks).
- **Tweaks panel — suggestions only, nothing auto-applies.** Two lanes:
  - *Plan tweaks* — tighter `verify` one-liners, missing steps, gate/repair-budget
    adjustments, wording fixes. Each classified by its bump class (spec §1): PATCH/MINOR
    apply-able at exit; MAJOR means the run's own exit report flags it for the next
    version.
  - *Skill tweaks* — where run-planner's own doctrine fell short (missing guidance,
    confusing escalation wording, a checklist that would have prevented this failure
    mode). Each becomes a backlog note for the run-planner skill itself.
- Every suggestion carries `{what, why, evidence, proposed change, class}`. **No
  suggestions is a valid outcome** — never invent filler. The runner presents the panel
  and asks for approve/dismiss per item, but does NOT block on it: unattended runs
  continue; approvals queue in the log.

**Application (at run exit only):** approved PATCH/MINOR plan tweaks are applied to the
plan's `plan.yaml` AFTER the run ends (never mid-run — prime directive 3), each with its
version bump + changelog entry; MAJOR-class and skill tweaks are recorded in the
completion report as recommendations for the maintainer. Editing `plan.yaml` mid-run is a
protocol violation even when the user approved the tweak in chat — capture it, apply it
at exit.

**AAR (every exit):** COMPLETE, ESCALATED, ABORTED, HALTED, and RUN_INVALIDATED all end
with a four-question After Action Review appended to `run-log.md` (≤20 lines — a debrief,
not a novel). The exit AAR summarizes the milestone retros rather than re-deriving them:

1. **What was supposed to happen?** — the plan's milestones + acceptance criteria, one
   line each, quoted from the manifest.
2. **What happened?** — gate verdicts, step outcomes, evidence pointers.
3. **Why the difference?** — every deviation, repair, and escalation with its root cause.
   Mechanisms, not blame.
4. **Sustain / Improve / Stop?** — SUSTAIN stays in the log. **IMPROVE items become
   `plan_feedback[]` entries** — this is the loop that versions the plan forward (spec
   §1 changelog). STOP items are noted for the plan's maintainer.

**FOCUS ORDER (interrupted runs):** on entering RECOVER or RESUME_REBASELINE, the runner
emits a compact refocus brief (≤15 lines) before executing anything: mission = next
milestone + its gate · position = last checkpoint (step id, fingerprint) · next 3 steps ·
do-not-reopen = passed gates and waived items. Long runs lose context at exactly the
moment they resume — the FOCUS ORDER is the antidote, sourced entirely from
`run-state.yaml`, never re-derived.

> The standalone `/aar` command applies the same matrix to a whole session; this section
> is its per-run form.

> Manifest contract: `plan-manifest-spec.md` · Authoring the gates this protocol enforces:
> `plan-authoring-guide.md` · Worked run transcript: `worked-example-nrp-marketing-plan.md`
