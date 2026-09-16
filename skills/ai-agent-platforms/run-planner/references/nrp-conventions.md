# NRP Conventions — Naming, Layout, Placement, Interop, Versioning

The house rules for every run plan skill (`nrp-*`). run-planner (this skill) owns these
conventions; each generated plan must satisfy them independently — a plan that violates
them is rejected by `references/quality-checklist.md`.

## 1. Naming

- Plan skills are named **`nrp-<slug>`** — lowercase kebab, `^nrp-[a-z0-9-]+$`, 2–64 chars.
- `plan.yaml`'s `name` **MUST equal the plan skill's directory name** (E003). Renames move
  both together.
- `nrp` = *Noizu Run Plan*. The prefix is the family marker: anything `nrp-*` is a plan
  skill, follows this document, and is executable by the run-planner runner. Anything not
  `nrp-*` is not a run plan, whatever its folder resembles.

## 2. Plan skill layout

A run plan is a **full canonical skill** — it must stand alone under the ecosystem's
canonical format, plus the plan-specific additions:

```
nrp-<slug>/
├── INTRODUCTION.md              # canonical I/O contract (inputs a run needs, artifacts out)
├── SKILL.md                     # canonical entry point; frontmatter name == nrp-<slug>
├── plan.yaml                    # THE manifest — normative spec in run-planner
├── references/
│   ├── steps/                   # per-step guides (step.guide paths point here)
│   │   ├── s1-<slug>.md
│   │   └── …
│   └── …                        # any domain depth the steps need
├── bundled/                     # plan-specific utilities: scripts, bins, and their src/
│   ├── <tool>.sh|py|…
│   └── src/…                    # source for compiled bins, when any
└── assets/                      # optional fill-in templates the run's artifacts use
```

- `bundled/` is the plan-utilities home (manifest `utilities.bundled[]` paths are relative
  to the plan skill root). Keep bundled tools tiny, executable, and self-checking; declare
  each with a `check:` so preflight verifies it mechanically.
- A plan may also carry a canonical `scripts/` for general automation, but only when
  non-empty (ecosystem rule). `bundled/` is preferred for plan-specific tools.
- `assets/` templates are optional; when present, step guides reference them.

## 3. Where plans live

- **Repo-published plans** (meant for cross-project reuse) live in the skills repo under
  the dedicated family subfolder **`skills/ai-agent-platforms/run-plans/nrp-<slug>/`** — one browsing surface
  for the whole executable-plan family (fleet directive 2026-09-16, superseding the
  earlier "no plans/ subcategory" guidance). The `nrp-` prefix plus this subfolder make
  plans discoverable without scattering them across domain categories.
- **`skills/ai-agent-platforms/run-plans/all/`** is the symlink index — one relative link per plan. It is the
  reference/install surface for harnesses (Claude Code, Codex, Grok): point installers or
  `skills[].ref` paths at `all/` once instead of registering every plan individually.
  Regenerate links after adding/removing plans; never author inside `all/`.
- **Project-local plans** (one-off, single project) live inside the target project —
  e.g. `<project>/project-management/plans/nrp-<slug>/` — following the same layout.
  Project-local plans still obey naming, manifest, and quality rules; they simply skip
  skills-repo registration until promoted.
- **Promotion:** a project-local plan reused twice becomes a repo-published plan — move it
  into the skills repo, register it (catalog/categories/README), bump nothing content-wise
  (placement is not a content change).

## 4. Interop — plans ↔ skills ↔ plans

**Direction plan → skill (leverage):**
- `plan.yaml` `skills[]` names the skills a run loads, with `phase` (which milestone),
  `purpose`, optional `ref` into the skill, and ALWAYS a `fallback` — advisory refs, never
  hard dependencies. A missing skill is a logged degradation, not a blocked run.
- Cross-reference blockquotes in plan prose follow ecosystem form:
  `> For positioning frameworks, see **marketing** (`references/frameworks.md`).`

**Direction skill → plan (reference):**
- A skill may list plans in its `Related Skills` section with the mandatory timing
  sentence: `- **nrp-marketing-plan** — executable run plan for producing a channel
  marketing plan; use it when you want this skill's frameworks applied gate-by-gate to
  completion.`

**Plan ↔ plan:**
- `plans[]` with `relationship: prerequisite | handoff | related`, plus/instead the flat
  `handoff[]` list. Cycles are permitted (W006) — the load-once guard prevents recursive
  reloads.
- Reference other plans exactly as skills: advisory, with purpose, no execution coupling.

**Cycle rule (both directions):** cycles are permitted — the runner enforces **load-once**:
each referenced skill/plan is loaded at most once per run, never recursively reloaded.
Don't contort references to avoid cycles; note the chain and rely on the guard.

## 5. Versioning policy (full)

Three axes — never conflate them:

| Axis | Field | Governed by |
|---|---|---|
| Manifest language | `schema: noizu.run-plan/v<N>` | run-planner's spec (this family, v1) |
| Plan content | `version: MAJOR.MINOR.PATCH` | bump rules below |
| Run state | `run-state.yaml` fingerprints | runner-protocol drift policy |

**Content bump rules (normative):**

- **PATCH** — wording, clarifications, typo fixes, `install_hint` improvements: nothing
  that changes what a step does, what a gate checks, or what artifacts exist. In-flight
  runs are unaffected (fingerprint drift is logged, run continues or resumes cleanly).
- **MINOR** — additive only: new steps appended within existing milestones, new
  checklists, new optional artifacts/utilities/inputs, new `plans[] related` refs. Resume
  requires `RESUME_REBASELINE` user consent; gates whose criteria changed re-run.
- **MAJOR** — steps changed or removed, order changed, any `exit_criteria` or
  `acceptance_criteria` change, `must_exist` added to an artifact, input made required.
  In-flight runs are INVALIDATED: the run directory is preserved read-only, a fresh start
  is required, and the changelog entry MUST say *"invalidates in-flight runs"*.

**Changelog:** every MINOR/MAJOR bump adds a `changelog[]` entry (`{version, date,
changes: [...]}`, newest first). PATCH bumps SHOULD log when they touch anything a reader
might rely on. The changelog is the resume-time diff surface — write entries a runner can
summarize to a user in one sentence.

**Deprecation:** a plan superseded by another keeps its directory, sets `description` to
point at the successor, and logs a final MAJOR changelog entry. Never delete a published
plan that in-flight runs may reference.

**Schema evolution:** run-planner owns `noizu.run-plan/v*`. Additive optional fields =
minor (old runners warn+ignore); renamed/removed/semantic changes = major (old runners
refuse). The `x-*` namespace exists precisely so authors can extend without waiting for
schema majors.

## 6. Registry & promotion of the manifest schema itself

`plan.yaml`'s normative spec lives in run-planner (`references/plan-manifest-spec.md`);
plans consume it by cross-reference:

> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).

Promote the spec to `shared/` only when a **second non-run-planner consumer** appears
(a CI manifest validator, a foreign runner). Until then a shared copy would be drift bait
with zero extra consumers.

## 7. Registration checklist (repo-published plans)

1. Skills-repo worktree off `develop`; plan skill under `skills/ai-agent-platforms/run-plans/nrp-<slug>/`
   (per §3).
2. `catalog.yaml` entry (`category:` = matching logical key), `categories.yaml` skills
   list, `README.md` catalog row, `tags.yaml` only for genuinely new tags,
   `docs/layout/skill-packages.md` row.
3. Quality gate: `run-planner`'s `references/quality-checklist.md` — pass before PR.
4. PR targets `develop`; the plan becomes executable by the runner once merged and
   installed.
