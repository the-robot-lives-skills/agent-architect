# Plan Authoring Guide

How to turn "we keep doing X by hand" into an `nrp-*` run plan the runner can execute,
gate, and resume. Read `plan-manifest-spec.md` for the field contract first; this is the
judgment layer the spec deliberately leaves to you.

## 1. Decide it's a plan at all

Run plans pay off when a workflow is **repeated, multi-step, has a defined end state, and
benefits from evidence-backed completion**. Anti-cases:

- One-shot tasks — just do the task.
- Pure reference lookups — that's a skill's knowledge base, not a plan.
- Parallel multi-agent decomposition — that's **agentic-project-manager**; plans are
  linear (v1 `depends_on` chain) by design.
- "Execute our SDLC loop" — that's **sdlc-engineer**'s orchestration.

## 2. Decompose: goal → milestones → steps

1. Write the **end state first**: what exists after a successful run? Draft the
   `artifacts[]` and `acceptance_criteria` now, before any steps — they are the target
   everything else aims at.
2. Split the path to that end state into 2–5 **milestones** — each one a defensible
   checkpoint a stakeholder could inspect ("positioning settled", "channels + budgets
   allocated"). If a milestone's exit can't be inspected, it's not a milestone; it's a
   step.
3. Fill milestones with **steps** sized to one working session-context chunk: enough
   guidance that a fresh agent could execute it from the step alone, small enough that a
   crash loses minutes, not hours.

## 3. Write gates that can't be vibes

Every `done_when` and `exit_criteria` item MUST name observable evidence. The runner
grades evidence, not intentions — an uncheckable criterion is a plan defect (W005), and a
plan full of them will "pass" meaninglessly.

| Pattern | Weak (rejected) | Strong (accepted) |
|---|---|---|
| Existence + substance | "positioning is done" | `verify: "test -s marketing/positioning.md"` |
| Content shape | "plan covers channels" | `verify: "grep -c '^## Channel' marketing/plan.md"` (assert ≥ N) |
| Derived metric | "budgets are allocated" | bundled `scorecard.sh` exit 0 |
| Judgment (last resort) | — | text states WHAT to inspect: "positioning.md names audience, promise, and 3 proof points — runner inspects file and quotes them" |

Rules of thumb:
- Prefer `verify:` one-liners (`test`, `grep -c`, bundled scripts) — zero exit = pass.
- Reserve judge-checked items for genuinely qualitative claims, and write them as
  inspection instructions, not adjectives. "Good quality" is not a criterion.
- Acceptance criteria are OUTCOMES ("every channel has owner, budget, and KPI"), never
  activities ("we met to discuss channels").

## 4. Steps: guide vs instructions, skills, utilities

- **`instructions`** (inline) for steps a competent agent needs one sentence for.
- **`guide`** (file under `references/steps/`) when the step needs frameworks, examples,
  or domain depth. A guide that's two sentences should have been `instructions`; inline
  text that's grown past a paragraph should become a guide.
- **`skills[]`** — reach for installed skills the step genuinely leverages, one `purpose`
  each, and ALWAYS author the `fallback`: what the step does when the skill is missing.
  A fallback that just says "proceed" is a missing fallback.
- **`utilities.bundled`** — when a gate needs a computed check (counts, scores, diffs),
  ship a tiny script in the plan's `bundled/`. Rules: single file, stdlib-only where
  possible, executable, `--help` via usage line, and a `check:` that verifies
  executability. Binaries need `src/` + build note in `bundled/src/`. If the check needs
  an interpreter, declare it under `utilities.cli` with `install_hint`.

### 4a. Plans that produce graphical assets

If a run produces or selects images, OG/share cards, icons or logos, campaign creative,
direction boards, or audio/video, do not re-derive the generation workflow in the plan.
Wire it to the shared reference
[`../../run-plans/_shared/media-assets.md`](../../run-plans/_shared/media-assets.md):

- **`skills[]`** — declare `media-generator` for the asset-producing phase (authoring
  `.media.prompt` files, running `generate-media-prompt`), and `graphic-designer` when the
  plan ships visual assets (critique before anything ships). Both need a `purpose` and a
  `fallback` that points at the shared reference.
- **`utilities.cli`** — declare `generate-media-prompt` with
  `check: "command -v generate-media-prompt"`,
  `install_hint: "make install-utilities  # monorepo root -> Portfolio/Utilities/Makefile"`,
  and `required: false` (the media-generator fallback covers its absence).
- **The asset step's guide** — one "Assets: use the media tool" paragraph linking the shared
  reference and naming the concrete assets this plan produces plus their fixed sizes. The
  depth lives in the shared doc; don't copy it.
- **`checklists.final`** — add "no media-tool scratch (`.genai.*`) remains under any
  served/asset dir". Generated scratch inside `public/` or `priv/static/` ships as live URLs.
- **Consider a dimension-verified exit criterion** for fixed-size assets (e.g. the OG card
  measures exactly 1200x630) — the provider does not guarantee `output.dimensions`, so the
  gate must measure the final file. Note the cost: **adding or changing any `exit_criteria`
  is a MAJOR bump** that invalidates in-flight runs (`nrp-conventions.md` §5). Adding the
  skills, utility, guide paragraph, and checklist line alone is MINOR.

## 5. Inputs, confirmation, failure policy

- Collect via `inputs[]` only what genuinely varies per run; hardcode the rest into the
  plan. Every input needs `dest` — steps reference answers as `{inputs.<id>}`.
- `confirmation: user` on steps that are destructive, expensive, or irreversible
  (deploying, sending, deleting, spending money). Everything else runs unattended.
- Leave `on_fail` defaults unless you have a reason: steps retry once then escalate;
  gates retry twice then escalate. Use `then: halt` only where a failed gate makes every
  later step meaningless.

## 6. Hand-authoring walkthrough (patch the template)

1. `cp assets/plan-manifest-template.yaml plan.yaml` (in your new `nrp-<slug>/` dir) —
   or let run-planner author mode generate it.
2. Fill identity: `name` == directory, `version: 0.1.0`, changelog seed entry.
3. Fill `inputs[]`, `artifacts[]`, `acceptance_criteria` (§2, §3 above).
4. Write milestones + their gates; then steps + `done_when`. Gates and step checks usually
   share `verify` lines — that's normal and intended.
5. Add `skills[]`/`plans[]` refs with fallbacks; declare `utilities`.
6. Validate: walk the error catalog in `plan-manifest-spec.md` §8 — or ask the runner's
   author mode to validate (E001–E020, W001–W005).
7. Run the quality checklist (`references/quality-checklist.md`) before publishing.

> For a complete plan authored end-to-end with per-decision rationale, see
> `worked-example-nrp-marketing-plan.md`.
> For what the runner does with your gates at run time, see `runner-protocol.md`.
