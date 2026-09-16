# Worked Example — `nrp-marketing-plan`, Authored and Run

One file, two parts, zero drift: **Part A** authors the plan (final manifest + rationale
for every non-obvious decision); **Part B** is an abridged run transcript executing that
exact manifest. This example doubles as run-planner's own validation — if a plan can't be
authored under the schema without fighting it, the schema is wrong.

---

## Part A — Authoring the plan

### The brief

"We keep producing channel marketing plans ad hoc. Every one forgets something — a
channel without an owner, a budget nobody measured, no first actions. Make it a run
plan: repeatable, gated, evidence-backed."

### End state first (authoring-guide §2)

Before any steps, the artifacts and acceptance criteria — the target:

- `marketing/positioning.md` — audience, promise, three proof points.
- `marketing/plan.md` — ≥2 channel sections, each with owner/budget/KPI, plus the first
  three dated actions.

### Milestone decomposition

| Milestone | Why it's a gate a stakeholder could inspect |
|---|---|
| m1 Discovery & Positioning | "positioning settled" — the doc either names audience/promise/proofs or it doesn't |
| m2 Channel & Budget Plan | the scorecard either passes every channel or names what's missing |
| m3 Review & Acceptance | the whole artifact set re-verified before handoff |

### Decisions ledger (the judgment layer)

- **Inputs (3):** `product` and `audience` genuinely vary per run. `budget_note` is
  optional with a default — plans run unconstrained by default, but the runner records
  the constraint when given. Paths are NOT input-interpolated (artifacts live at fixed
  `marketing/` paths relative to the working directory): fewer moving parts, and the
  product scoping comes from where you run it.
- **Gates:** existence checks are `test -s`; content shape is `grep -c`; the "every
  channel complete" rule is a bundled script (`scorecard.sh`) — a check no one-liner
  expresses. One judge-checked criterion survives in m1 (proof-point quality), and its
  text says exactly what the runner must inspect and quote.
- **Skills, not dependencies:** `marketing` supplies positioning/channel frameworks at
  m2; `content-generator` helps draft channel copy. Both carry real fallbacks — the run
  proceeds (degraded, logged) without them. There is deliberately no `required` flag on
  skill refs anywhere in the schema.
- **No `confirmation: user` steps:** every step writes files inside the working
  directory — nothing destructive, expensive, or irreversible. A plan that deployed or
  sent anything would flag those steps.
- **Idempotency:** all steps fully rewrite their output files (never append), so all are
  `idempotent: true` — a crash mid-m2 costs one step, not the run.
- **Versioning story:** v1.0.0 ran once as a pilot; the pilot proved out m1/m2 but the
  stakeholder always asked "so what do we do Monday?" — v1.1.0 added step s5 (first
  actions) as an **additive MINOR** with a changelog entry. In-flight 1.0.0 runs resume
  fine with a re-baseline confirm. That is the entire versioning workflow.
- **Plan↔plan:** `nrp-landing-page` is referenced `handoff` — a natural next plan, not a
  dependency. No cycles: the landing-page plan (when it exists) references this one only
  as `prerequisite`.

### The complete manifest (v1.1.0)

```yaml
schema: noizu.run-plan/v1
name: nrp-marketing-plan
title: Channel Marketing Plan
description: >-
  Produces a positioning doc and a channel marketing plan for a product: every channel
  with an owner, budget, and measurable KPI, plus the first three dated actions.
version: 1.1.0
changelog:
  - version: 1.1.0
    date: 2026-09-16
    changes:
      - "added step s5 'first three dated actions' after pilot feedback"
  - version: 1.0.0
    date: 2026-08-30
    changes: ["initial published version"]

inputs:
  - id: product
    ask: "Which product is this marketing plan for?"
    from: user
    required: true
    dest: run_context.product
  - id: audience
    ask: "Who is the primary audience (one sentence)?"
    from: user
    required: true
    dest: run_context.audience
  - id: budget_note
    ask: "Any budget constraint to respect? (enter to skip)"
    from: user
    required: false
    default: "unconstrained"
    dest: run_context.budget_note

runs_dir: runs/{plan.name}/{run_id}

artifacts:
  - id: positioning-doc
    path: "marketing/positioning.md"
    must_exist: true
    description: "Audience, promise, and three proof points"
  - id: channel-plan
    path: "marketing/plan.md"
    must_exist: true
    description: "Channel sections (owner/budget/KPI each) plus first three dated actions"

acceptance_criteria:
  - "Every channel in marketing/plan.md lists an owner, a budget figure, and one measurable KPI"
  - "The plan names its first three concrete actions, each with a date"
  - "marketing/positioning.md states the audience, the promise, and three proof points"

skills:
  - name: marketing
    phase: m2
    purpose: "positioning and channel-selection frameworks"
    fallback: "use the inline frameworks in references/steps/s3-channel-selection.md; note the degradation in the run log"
  - name: content-generator
    phase: m2
    purpose: "drafting channel copy snippets"
    fallback: "draft copy directly in the step without generation tooling; note the degradation"

plans:
  - name: nrp-landing-page
    relationship: handoff
    purpose: "turns the chosen messaging into a front-end marketing page"

milestones:
  - id: m1
    title: Discovery & Positioning
    exit_criteria:
      - text: "positioning doc exists and is non-empty"
        verify: "test -s marketing/positioning.md"
      - text: "positioning doc names audience, promise, and three proof points (runner inspects the file and quotes them)"
    outputs: [positioning-doc]
  - id: m2
    title: Channel & Budget Plan
    exit_criteria:
      - text: "at least two channel sections exist"
        verify: "test $(grep -c '^## Channel' marketing/plan.md) -ge 2"
      - text: "every channel section lists Owner, Budget, and KPI"
        verify: "{plan_root}/bundled/scorecard.sh marketing/plan.md"
      - text: "first-actions section exists"
        verify: "grep -q '^## First actions' marketing/plan.md"
    outputs: [channel-plan]
    on_fail:
      repair_attempts: 2
      then: escalate
  - id: m3
    title: Review & Acceptance
    exit_criteria:
      - text: "scorecard passes on the final plan"
        verify: "{plan_root}/bundled/scorecard.sh marketing/plan.md"
      - text: "positioning doc still valid after m2 edits"
        verify: "test -s marketing/positioning.md"
    outputs: [positioning-doc, channel-plan]

steps:
  - id: s1
    milestone: m1
    title: Gather product context
    instructions: "Collect from the working repo and {inputs.product}'s docs: what it does, for whom, current messaging, competitors. Save findings to runs notes in this run's runs_dir."
    outputs: []
    done_when:
      - text: "context notes saved under the run's runs_dir"
        verify: "test -s {runs_dir}/context-notes.md"
    idempotent: true
  - id: s2
    milestone: m1
    title: Write the positioning doc
    guide: references/steps/s2-positioning.md
    skills: [marketing]
    outputs: [positioning-doc]
    done_when:
      - text: "positioning doc exists and is non-empty"
        verify: "test -s marketing/positioning.md"
    idempotent: true
  - id: s3
    milestone: m2
    title: Select channels
    guide: references/steps/s3-channel-selection.md
    skills: [marketing]
    outputs: [channel-plan]
    done_when:
      - text: "at least two channel sections drafted"
        verify: "test $(grep -c '^## Channel' marketing/plan.md) -ge 2"
    idempotent: true
  - id: s4
    milestone: m2
    title: Allocate budgets and KPIs
    instructions: "For each channel section in marketing/plan.md add '- Owner:', '- Budget:' (a figure or explicit TBD-with-owner), and '- KPI:' (one measurable metric). Budget constraint on record: {inputs.budget_note}."
    outputs: [channel-plan]
    done_when:
      - text: "every channel lists Owner, Budget, KPI"
        verify: "{plan_root}/bundled/scorecard.sh marketing/plan.md"
    idempotent: true
  - id: s5
    milestone: m2
    title: First three dated actions
    instructions: "Append to marketing/plan.md a '## First actions' section: the three highest-leverage next actions, each with an owner and a calendar date."
    outputs: [channel-plan]
    done_when:
      - text: "first-actions section exists with three entries"
        verify: "test $(grep -cE '^[0-9]+\\.' marketing/plan.md) -ge 3"
    idempotent: true
  - id: s6
    milestone: m3
    title: Final review packaging
    guide: references/steps/s6-review.md
    outputs: [channel-plan, positioning-doc]
    done_when:
      - text: "scorecard passes on the final plan"
        verify: "{plan_root}/bundled/scorecard.sh marketing/plan.md"
    idempotent: true

checklists:
  preflight:
    - "working directory is the target product/project root and is writable"
  final:
    - "marketing/positioning.md and marketing/plan.md open and render as clean markdown"

utilities:
  cli:
    - id: awk
      check: "command -v awk"
      install_hint: "brew install gawk  # or your platform's awk"
      required: true
  bundled:
    - id: scorecard
      path: bundled/scorecard.sh
      check: "test -x {plan_root}/bundled/scorecard.sh"
      purpose: "m2/m3 gate verifier: fails unless >= 2 channel sections each carry Owner, Budget, KPI"
      required: true

handoff: [nrp-landing-page]
```

> Note `{runs_dir}` in s1's `verify` and `{plan_root}` in the bundled-utility checks and
> gate verifies: the runner substitutes the active run's directory and the plan skill's
> root respectively (spec §7 interpolation — bare `bundled/…` paths only resolve when the
> working directory happens to be the plan root). `{inputs.budget_note}` in s4 shows
> input interpolation inside step instructions.

### The bundled utility

```sh
#!/bin/sh
# bundled/scorecard.sh — gate verifier for nrp-marketing-plan (m2/m3)
# Usage: {plan_root}/bundled/scorecard.sh [plan-file]   (default: marketing/plan.md)
# Pass (exit 0): >= 2 '## Channel' sections, each listing '- Owner:', '- Budget:', '- KPI:'.
set -u
PLAN="${1:-marketing/plan.md}"
[ -s "$PLAN" ] || { echo "FAIL: $PLAN is missing or empty"; exit 1; }

n=$(grep -c '^## Channel' "$PLAN")
if [ "$n" -lt 2 ]; then
  echo "FAIL: expected >= 2 '## Channel' sections, found $n"
  exit 1
fi

awk '
  function report(sec) {
    missing = ""
    if (!o[sec]) missing = missing " Owner"
    if (!b[sec]) missing = missing " Budget"
    if (!k[sec]) missing = missing " KPI"
    printf "FAIL:%s in %s\n", missing, sec
    bad = 1
  }
  /^## Channel/ { sec = $0; seen[sec] = 1; o[sec] = b[sec] = k[sec] = 0; next }
  sec != "" && /^- Owner:/  { o[sec] = 1 }
  sec != "" && /^- Budget:/ { b[sec] = 1 }
  sec != "" && /^- KPI:/    { k[sec] = 1 }
  END {
    total = 0
    for (s in seen) { total++; if (!o[s] || !b[s] || !k[s]) report(s) }
    if (!bad) printf "OK: %d channel sections complete\n", total
    exit bad ? 1 : 0
  }
' "$PLAN"
```

(Tiny, stdlib-only, executable, `check: "test -x {plan_root}/bundled/scorecard.sh"` — the
pattern plan-authoring-guide §4 prescribes. `awk` is declared as a required CLI utility
because the script depends on it.)

### A step guide, excerpted

`references/steps/s3-channel-selection.md` (abridged — the real file carries the full
frameworks):

> **Select channels.** Working from positioning.md: shortlist 3–5 candidate channels
> (SEO/content, paid social, partnerships, community, outbound email, launch presses).
> For each: where does {audience} already pay attention, what would the first experiment
> cost, and what would we measure? Keep the 2+ that survive; draft each as:
>
> ```markdown
> ## Channel: <name>
> - Thesis: why this channel, one sentence
> - Owner: <name/role>
> - Budget: <figure or TBD-with-owner>
> - KPI: <one measurable metric>
> ```
>
> *Fallback (marketing skill absent):* score candidates on reach/fit/cost in a simple
> table and keep the top 2+; note in the run log that structured frameworks were
> unavailable.

*(The assembled example also carries short `references/steps/s2-positioning.md` and
`s6-review.md` guides — omitted here for brevity; the manifest's `guide` paths reference
them.)*

### Author-mode self-check

Walked `references/quality-checklist.md`: A clean (catalog dry-run: zero E; W005
dispositioned on the m1 judge-checked item — text states what to inspect and quote). B:
sabotage test — delete a channel's KPI line and the m2 gate flips (scorecard FAIL);
rename positioning.md and m1 flips. C: linear chain s1→s6; no destructive steps; inputs
have `dest`s. D: fallbacks real; `nrp-landing-page` is a declared forward reference
(acceptable: relationship `handoff`, noted in prose). E: scorecard declared with check +
purpose; awk required because the gate depends on it. F: version 1.1.0 = MINOR over
pilot, changelog current. Weighted self-score 8.6 — publish.

---

## Part B — Running the plan (abridged transcript)

### Preflight — the BLOCKED_UTILITY demo

```
DISCOVER_RUN      no runs/state → fresh run
VALIDATE_MANIFEST clean (0 E, W005 ×1 dispositioned)
PREFLIGHT         awk: `command -v awk` → exit 1  ✗ required
                  scorecard: test -x → pass ✓
→ BLOCKED_UTILITY: 'awk' is required by gates (m2/m3 scorecard).
  install_hint: brew install gawk  # or your platform's awk
  (runner waits; never installs unasked)
```

User installs awk → re-check exits 0.

```
COLLECT_INPUTS    product = "Tracktimo" (user)
                  audience = "indie devs who hate timesheets" (user)
                  budget_note = default "unconstrained"
READY             run_id r-20260916-101400; runs/nrp-marketing-plan/r-20260916-101400/
                  run-state.yaml + run-log.md initialized; fingerprint recorded
```

### m1 — clean pass

```
RUNNING_STEP s1   context gathered from repo docs → runs_dir/context-notes.md
STEP_CHECK   s1   `ls …/context-notes.md` → 0  ✓ evidence recorded
RUNNING_STEP s2   marketing skill loaded; positioning.md written
STEP_CHECK   s2   test -s → 0 ✓
MILESTONE_GATE m1 criterion 1: test -s → 0 ✓
              criterion 2 (judge-checked): runner inspected positioning.md and quoted
              audience ("indie devs…"), promise, and the three proof points → PASS
              fingerprint re-recorded
```

### Interruption interlude — crash-safe resume

Session killed between m1 and m2. Restart, `run-state.yaml` found:

```
FINGERPRINT_CHECK sha256 matches current plan.yaml → RESUME_VALIDATED
RECOVER           s1, s2 complete: cheap re-verify (test -s → 0) — never re-executed
                  m1 gate: already pass at this fingerprint — not re-judged
→ RUNNING_STEP s3 (first incomplete step)
```

### m2 — gate failure, bounded repair, pass

```
RUNNING_STEP s3   3 channels drafted ✓
RUNNING_STEP s4   budgets/KPIs added — but '## Channel: Partnerships' got a Budget
                  with no KPI line
STEP_CHECK   s4   scorecard → "FAIL: KPI in ## Channel: Partnerships"  ✗ (attempt 1/1)
REPAIR_STEP  s4   KPI added ("partnership-sourced signups / month")
STEP_CHECK   s4   scorecard → "OK: 3 channel sections complete"  ✓
RUNNING_STEP s5   '## First actions' appended (3 dated items) ✓
MILESTONE_GATE m2 all three criteria → PASS (scorecard output quoted in log)
```

### m3 → COMPLETE

```
RUNNING_STEP s6   final read-through; both docs re-verified
MILESTONE_GATE m3 scorecard + test -s → PASS
ACCEPTANCE        criterion 1: scorecard OK (quoted) ✓
                  criterion 2: 3 numbered dated actions counted ✓
                  criterion 3: positioning elements quoted ✓
                  final checklist: both files render ✓
HANDOFF → COMPLETE
```

Completion report: plan v1.1.0, run r-20260916-101400, 3/3 gates PASS, 3/3 acceptance
PASS, artifacts `marketing/positioning.md` + `marketing/plan.md`, deviations: none,
plan_feedback: *"s5's numbered-line grep also counts numbered list items elsewhere in the
doc — tighten to the First actions section in next PATCH"*, suggested handoff:
**nrp-landing-page** (advisory).

### The drift scenarios (what would have happened)

- Plan bumped **MINOR** mid-run (new optional checklist): resume → RESUME_REBASELINE →
  show changelog ("added step s5…"), user consents, re-baseline logged, changed gates
  re-run, run continues.
- Plan bumped **MAJOR** (an exit criterion reworded): resume → RUN_INVALIDATED →
  `r-20260916-101400/` preserved read-only, report names the changed gate, fresh start
  required. No silent gate swaps, ever.

---

> Authoring rules behind these choices: `plan-authoring-guide.md` · Field semantics:
> `plan-manifest-spec.md` · The state machine the transcript walks: `runner-protocol.md`
