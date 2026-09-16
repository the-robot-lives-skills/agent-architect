# nrp-story-to-release — Introduction

An executable run plan that takes ONE user story from "sitting in the backlog" to
"merged, persona-verified, release-documented" with evidence-backed gates at every
phase, and leaves a durable story-pipeline record inside the target repo.

## What a run produces

Under `{inputs.repo_path}/project-management/story-pipeline/{inputs.story_ref}/`:

- **`grooming.md`** — restatement, criterion classification, ambiguity log, size,
  screens, dependencies, and the R1–R7 readiness verdict (+ waiver log).
- **`constraints.md`** — the frozen constraint checklist; every bullet cites its
  precedence rank 1–6.
- **`plan.md`** — criteria → screens/components/APIs mapping, sequenced tasks citing
  constraint IDs, and the persona checkpoint log from the build.
- **`conformance.md`** — the persona × criteria verification matrix with quoted
  evidence, the style conformance audit, and the edge-case battery.
- **`release-notes.md`** — per-audience notes (end users, operators/admins, developers).
- **`release-record.md`** — verdict summary, merge PR + sha, rollout strategy,
  post-release validation with rollback trigger, and the nrp-release-promote handoff.

Plus the actual change: a feature branch PR squash-merged into `develop` with CI green.

## What a run needs (inputs)

| Input | Required | Purpose |
|---|---|---|
| `story_ref` | yes | story ID, e.g. `US-042` — names the file under `project-management/user-stories/` |
| `repo_path` | yes | absolute path to the product repo checkout (submodule) |
| `personas_in_scope` | no (default: all linked personas) | restrict matrix rows to these persona IDs |
| `style_guide_hint` | no | path hint for constraint binding; otherwise auto-located |

## Preconditions

- `git` and `gh` (authenticated) on PATH — preflight blocks otherwise.
- `{inputs.repo_path}` is a git working tree on `develop` with a clean index.
- `project-management/user-stories/` and `project-management/personas/` exist.
- The story file exists; a missing story file is an R1 fail — route to the story
  generator, do not invent one.

## The two hard consent rules

1. **Waivers are user-gated** (s4 for gate rows, s10 for matrix cells): a FAIL ships
   only under explicit user consent, recorded with who/when/why.
2. **Merges are gated in layers**: the feature PR → `develop` merge is user-gated here
   (s8); the `develop→main` release hop is user-gated in **nrp-release-promote** and
   deliberately out of scope for this plan.

## Related

- Six-phase method: **story-to-release** (`SKILL.md`)
- Manifest schema: **run-planner** (`references/plan-manifest-spec.md`)
- Downstream run: **nrp-release-promote** (handoff)
