# Run Plan Manifest Specification — `plan.yaml` (`noizu.run-plan/v1`)

Normative reference for the run-planner skill. Every `nrp-*` run plan carries exactly one
`plan.yaml` at its skill root. The runner parses this file to validate, execute, gate, and
resume a run. **This document is the contract**; `assets/plan-manifest-template.yaml` is a
derived convenience, and `references/worked-example-nrp-marketing-plan.md` is a full
annotated instance.

- **MUST** = a conforming manifest and any compliant runner are required to honor this.
- **MAY / optional** = runner tolerates absence; semantics stated where present.
- Unknown keys at any level: runner warns and ignores (lenient read), EXCEPT an unknown
  `schema:` major version, which is a hard refusal (E001).
- Keys beginning `x-` at the top level are reserved author extension points: runners never
  warn on them (W0 is suppressed) and never interpret them.

## 1. Identity, format version, content version

| Field | Type | Req | Semantics |
|---|---|---|---|
| `schema` | string | yes | Manifest FORMAT version. Fixed form `noizu.run-plan/v<MAJOR>` (currently `noizu.run-plan/v1`). A compliant runner accepts its own major, tolerates additive minors (W001), refuses unknown majors (E001). |
| `name` | string | yes | Plan identity. MUST match `^nrp-[a-z0-9-]+$` (E002) and MUST equal the plan skill's directory name (E003). |
| `title` | string | yes | Human label, one line. |
| `description` | string | yes | One paragraph: what a successful run produces. Outcomes, not activities. |
| `version` | string | yes | Plan CONTENT semver `MAJOR.MINOR.PATCH` (E004). Bump rules in §2. |
| `changelog` | list | no | Plan evolution log: `[{version, date, changes: [str]}]`, newest first. The plan skill's git history is secondary, not a replacement: in-flight runs read the changelog during re-baseline. MAJOR entries MUST note "invalidates in-flight runs". |
| `x-*` | any | no | Forward-compatible author extensions. Never interpreted, never warned. |

**Two version axes, never conflate them:**

- `schema` changed ⇒ the manifest *language* changed. Runners gate on major.
- `version` changed ⇒ the *plan content* changed. Runs gate on the bump class:

| Bump | Allowed changes | Effect on in-flight runs |
|---|---|---|
| PATCH | wording, clarifications; no step/gate/artifact changes | none — runs continue |
| MINOR | additive steps, checklists, optional artifacts, optional utilities | resume allowed after `RESUME_REBASELINE` consent; any changed gate re-runs |
| MAJOR | steps changed/removed; any `exit_criteria` or `acceptance_criteria` change | run invalidated (`RUN_INVALIDATED`); preserved read-only |

## 2. Run context

| Field | Type | Req | Semantics |
|---|---|---|---|
| `inputs` | list | no | What the runner collects before executing. Each entry: `{id, ask, from, required, default, dest}` — see table below. Referenced elsewhere as `{inputs.<id>}`. |
| `runs_dir` | string | no | Where `run-state.yaml` + `run-log.md` land, relative to the working directory. Supports `{plan.name}` and `{run_id}`. Default: `runs/{plan.name}/{run_id}`. |

| Input field | Type | Req | Semantics |
|---|---|---|---|
| `id` | string | yes | Identifier; interpolated as `{inputs.<id>}`. |
| `ask` | string | yes* | Prompt shown to the user (or read instruction). *Required when `from: user\|file`. |
| `from` | enum | yes | `user` (ask) · `file` (read path in `ask`) · `default` (use `default`). |
| `required` | bool | yes | If true and unobtainable → `AWAIT_INPUTS`/escalate. |
| `default` | any | no | Only meaningful when `required: false`. |
| `dest` | string | yes | Dotted path in the run context where the answer is recorded (e.g. `run_context.product`). |

## 3. Deliverables & acceptance

| Field | Type | Req | Semantics |
|---|---|---|---|
| `artifacts` | list | yes* | Declared once, referenced by `id` from steps/milestones. Entry: `{id, path, must_exist, description}`. `path` is relative to the **working directory**, interpolated with `{inputs.*}` (E009 for dangling refs; W004 for artifacts nothing produces). *Required unless the plan produces no files (rare; then `acceptance_criteria` carries the burden). |
| `acceptance_criteria` | list[str] | yes | PLAN-level outcome statements, judge-checked (the runner states evidence inspected). A run is not COMPLETE until every criterion passes. Distinct from milestone gates (mechanical) and `checklists.final` (operational mechanics). |

## 4. Cross-skill / cross-plan references (ALL advisory, cycle-safe)

| Field | Type | Req | Semantics |
|---|---|---|---|
| `skills` | list | no | Skills this plan leverages. Entry: `{name, phase, purpose, ref?, fallback}` — `name` = skill directory name; `phase` = milestone id at which it loads; `ref` = optional path INTO that skill; `fallback` = inline guidance to proceed with when the skill is absent (logged as degradation, never a hard stop). There is deliberately no `required: true` — advisory refs only. |
| `plans` | list | no | Other nrp-* plans. Entry: `{name, relationship, purpose}`; `relationship` ∈ `handoff \| prerequisite \| related` (E018). Prerequisite = run/check before this plan's execution makes sense. Handoff = natural next plan after COMPLETE. |
| `handoff` | list[str] | no | Flat list of plan names suggested on COMPLETE (advisory; duplicates info a `plans[].relationship: handoff` would carry — either form is valid, not both for the same target). |

**Cycles & the load-once rule:** cross-references (skill↔plan, plan↔plan) MAY be cyclic —
back-references are normal, and a `handoff` edge pointing at a plan that lists this plan as
`prerequisite` is the ordinary forward-motion chain. The runner NEVER recursively reloads an
already-loaded skill or plan: every reference is loaded at most once per run (load-once
guard). A cyclic `prerequisite` chain draws W006 and is permitted; execution order comes
from the linear step chain, never from the reference graph.

## 5. Milestones & steps

| Field | Type | Req | Semantics |
|---|---|---|---|
| `milestones` | list | yes | Ordered gates. ≥1 required (E005). Entry: `{id, title, exit_criteria, outputs?, on_fail?}`. |
| `milestones[].id` | string | yes | Stable id (`m1`, `m2`, … by convention). Unique (E019). |
| `milestones[].exit_criteria` | list | yes | The mechanical gate. Each: `{text, verify?}`. `verify` = shell one-liner, zero exit = pass. Absent `verify` ⇒ judge-checked: runner MUST state the evidence it inspected in the run log. Every item MUST name observable evidence in its text (authoring defect otherwise — plan quality gate rejects it). |
| `milestones[].outputs` | list[str] | no | Artifact ids this milestone contributes to; each must exist by gate time if `must_exist` and declared so. |
| `milestones[].on_fail` | map | no | `{repair_attempts: <int>, then: escalate\|halt}`. Defaults: `repair_attempts: 2`, `then: escalate`. |
| `steps` | list | yes | Execution order = list order. ≥1 per milestone (E005). Entry fields below. |

| Step field | Type | Req | Semantics |
|---|---|---|---|
| `id` | string | yes | Unique (E019); `s1`, `s2`, … by convention. |
| `milestone` | string | yes | Milestone id this step belongs to (E006). |
| `title` | string | yes | One line. |
| `guide` XOR `instructions` | string | yes (≥1) | `guide` = path to a how-to file INSIDE this plan skill (e.g. `references/steps/s2-audience.md`) — the prose depth. `instructions` = short inline text. Exactly one of the two, or both is an error (E007). |
| `skills` | list[str] | no | `skills[].name` ids to load for this step (advisory; missing skill ⇒ use its `fallback`, log). |
| `tools` | list[str] | no | Harness tools, advisory documentation only. |
| `utilities` | list[str] | no | Utility ids (from §6) this step needs; all must have passed preflight if `required`. |
| `outputs` | list[str] | no | Artifact ids produced/updated (E009 if undeclared). |
| `done_when` | list | yes | Step-level checks BEFORE the milestone gate. Same `{text, verify?}` shape as exit_criteria; same evidence rule. |
| `idempotent` | bool | yes | Safe to re-execute after crash? If false, resume RE-verifies via `done_when` instead of re-executing. |
| `confirmation` | enum | no | `none` (default) · `user` — runner waits for explicit approval BEFORE executing (destructive/expensive/irreversible steps). |
| `on_fail` | map | no | `{repair_attempts, then}`; defaults `1` / `escalate`. |
| `depends_on` | list[str] | no | **v1 = linear chain only**: first step `[]`, every other step exactly `[<previous step id>]` (E008). The field exists so a future v2 DAG is additive, not a format break. Parallel decomposition remains agentic-project-manager's contract. |

## 6. Checklists & utilities

| Field | Type | Req | Semantics |
|---|---|---|---|
| `checklists.preflight` | list[str] | no | Operational checks run after manifest validation, before first step (e.g. "target directory writable"). |
| `checklists.final` | list[str] | no | Operational final checks. These are mechanics; `acceptance_criteria` is the outcome bar. |
| `utilities.cli` | list | no | `{id, check, install_hint?, required}`. `check` = shell one-liner, zero exit = present. Missing+required ⇒ BLOCKED_UTILITY with `install_hint`; the runner NEVER installs unasked. |
| `utilities.mcp` | list | no | `{id, check, required}`. `check` describes a probe (tool present / ToolSearch hit). Spec-only or absent tools count as missing. |
| `utilities.bundled` | list | no | Plan-specific source/bins shipped inside the plan skill. `{id, path, check, purpose, required}`. **`path` is relative to the PLAN SKILL ROOT** (the `nrp-*` directory), conventionally under `bundled/`. |

## 7. Interpolation

- `{inputs.<id>}` — substitutes a collected input value (paths in `artifacts[].path`, `runs_dir`, criteria text, step instructions).
- `{plan.name}` / `{run_id}` — valid in `runs_dir`.
- `{runs_dir}` — the resolved run directory; valid in criteria `verify` strings, step instructions, AND `artifacts[].path` (run-scoped records — go-live records, release records, run evidence — belong beside the run log).
- `{plan_root}` — the plan skill's root directory (where `bundled/` lives); valid in any `check`/`verify` string. Commands that execute bundled utilities MUST anchor with `{plan_root}` — a bare `bundled/…` path only resolves when the working directory happens to be the plan root, which placement rules (nrp-conventions §3) do not guarantee.
- Unknown placeholders are a validation error (E014): typos must fail at VALIDATE_MANIFEST, never mid-run.
- Substitution is literal text insertion; quoting/escaping is the author's job in `verify:` strings.
- **Placeholder grammar is exact:** only the forms above are placeholders. Shell parameter expansions (`${var:=…}`), tool format tokens (curl `-w '%{http_code}'`), and arbitrary brace groups are NOT placeholders — E014 fires only on `{` + a dotted/`plan.`-shaped token that matches none of the known forms.

## 8. Validation rules & error catalog

A runner MUST enforce, at VALIDATE_MANIFEST (fresh run) or FINGERPRINT_CHECK (resume):

| ID | Severity | Condition | Message pattern | Fix |
|---|---|---|---|---|
| E001 | error | `schema` missing or unknown major | `unsupported manifest format '<x>' (runner speaks noizu.run-plan/v1)` | regenerate/upgrade plan or runner |
| W001 | warn | additive minor newer than runner knows | `manifest minor '<x>' newer than runner; proceeding leniently` | — |
| E002 | error | `name` fails `^nrp-[a-z0-9-]+$` | `plan name '<x>' violates nrp- naming` | rename plan + directory together |
| E003 | error | `name` ≠ plan skill directory name | `plan name '<x>' ≠ directory '<y>'` | align the two |
| E004 | error | `version` missing / not semver | `plan version '<x>' is not MAJOR.MINOR.PATCH` | set semver |
| E005 | error | zero milestones, or a milestone with zero steps | `milestone '<id>' has no steps` | decompose or delete |
| E006 | error | step references unknown milestone | `step '<id>' references unknown milestone '<m>'` | fix id |
| E007 | error | step has neither/nor both `guide`/`instructions` | `step '<id>' needs exactly one of guide, instructions` | add one, drop the other |
| E008 | error | `depends_on` breaks the v1 linear chain (unknown id, multiple deps, non-predecessor) | `step '<id>' depends_on '<d>' breaks linear execution (v1)` | re-order steps or drop dep |
| E009 | error | artifact id referenced (outputs) but not declared | `unknown artifact id '<a>' in '<where>'` | declare the artifact |
| E010 | error | utility referenced by a step but not declared | `step '<s>' references undeclared utility '<u>'` | declare in utilities |
| E011 | error | utility entry missing `check` (cli/bundled) or `path`/`purpose` (bundled) | `utility '<u>' missing <field>` | complete the entry |
| E012 | error | criteria item missing `text` | `criteria item in '<where>' has no text` | write the statement |
| E013 | error | `acceptance_criteria` empty/absent | `plan defines no acceptance criteria` | author outcomes |
| E014 | error | unknown `{placeholder}` in an interpolated field | `unknown placeholder '<p>' in '<field>'` | fix typo or declare the input |
| E015 | error | input with `from: default` but no `default`, or `required: true` with `default` set | `input '<id>' misconfigured (default/required)` | fix the input |
| E016 | error | `confirmation` ∉ {none, user} | `step '<s>' confirmation '<x>' invalid` | use none/user |
| E017 | error | `on_fail.then` ∉ {escalate, halt} | `'<where>' on_fail.then '<x>' invalid` | use escalate/halt |
| E018 | error | `plans[].relationship` invalid | `plan ref '<p>' relationship '<x>' invalid` | handoff/prerequisite/related |
| E019 | error | duplicate ids (steps, milestones, artifacts, utilities, inputs) | `duplicate id '<x>' in <collection>` | rename |
| E020 | retired | *(was: prerequisite cycle — cycles now permitted, see §4)* | — | see W006 + load-once rule |
| W006 | warn | `prerequisite` chain forms a cycle | `prerequisite cycle: <a> → <b> → <a> — permitted; load-once enforced` | none — runner loads each plan once |
| W002 | warn | unknown field at any level | `unknown field '<path>'; ignored` | intended field? fix spelling |
| W004 | warn | artifact declared but never in any outputs | `artifact '<a>' is never produced` | add to step/milestone outputs |
| W005 | warn | criteria item has neither `verify` nor self-evident artifact reference | `'<where>' criterion '<text…>' is judge-checked — runner will state evidence` | prefer adding `verify` |

**Fingerprint:** `sha256` over the raw bytes of `plan.yaml`. Recorded in `run-state.yaml`
at run start and re-recorded at every milestone gate. It detects *any* byte change; the
`version` bump class (§1) decides what that change means for the run.

## 9. Minimal conforming example

```yaml
schema: noizu.run-plan/v1
name: nrp-minimal
title: Minimal conforming plan
description: >-
  Demonstrates the smallest valid manifest: one milestone, one step, one artifact,
  one acceptance criterion.
version: 1.0.0
inputs:
  - id: topic
    ask: "What topic is the summary for?"
    from: user
    required: true
    dest: run_context.topic
artifacts:
  - id: summary
    path: "out/{inputs.topic}/summary.md"
    must_exist: true
    description: "One-page summary of the topic"
acceptance_criteria:
  - "summary.md states the topic, three key facts, and one open question"
milestones:
  - id: m1
    title: Research & write
    exit_criteria:
      - text: "summary file exists and is non-empty"
        verify: "test -s out/{inputs.topic}/summary.md"
    outputs: [summary]
steps:
  - id: s1
    milestone: m1
    title: Research and draft the summary
    instructions: "Research the topic, then write out/{inputs.topic}/summary.md with three key facts and one open question."
    outputs: [summary]
    done_when:
      - text: "summary file exists and is non-empty"
        verify: "test -s out/{inputs.topic}/summary.md"
    idempotent: true
checklists:
  final:
    - "summary.md renders as clean markdown"
x-notes: "minimal example — extend via x-* fields, never ad-hoc keys (unknown non-x keys trigger W002)"
```

> For the full annotated plan with skills refs, bundled utilities, gates, and a run
> transcript, see `worked-example-nrp-marketing-plan.md`.
> For how the runner enforces this spec state-by-state, see `runner-protocol.md`.
> For authoring guidance (decomposition, criteria quality), see `plan-authoring-guide.md`.
