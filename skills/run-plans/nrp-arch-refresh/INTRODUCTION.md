# nrp-arch-refresh — Introduction

An executable run plan that drags a repo's architecture documentation back to
conformance with the code it describes — drift found with evidence, the main doc
kept small by contract, depth pushed into `docs/arch/` section files with dual
diagrams, and every mechanical check green before a user-gated PR lands it.

## What a run produces

- **Conformed architecture docs** in the target repo: `docs/PROJ-ARCH.md` under
  300 lines (every `##` section ≤ 15 lines, summary + pointer only) and a
  `docs/arch/*.md` family each under 200 lines with Mermaid diagrams (PlantUML
  paired when `diagram_pairing=dual`), links live, summary file in sync.
- **`{runs_dir}/drift-register.md`** — the Layers / Services / Patterns / Stack /
  Discoveries report; every row cites an evidence path that exists, and every row
  ends dispositioned Fixed / Current / Waived-with-reason.
- **`{runs_dir}/outline.md`** (full mode) — the updated main-doc outline and the
  arch/ section plan, with projected line counts that fit the 300-line bound.
- **`{runs_dir}/conformance-report.md`** (full mode) — mechanical check output,
  diagram validation results, summary-sync evidence, drift dispositions.
- **`{runs_dir}/refresh-record.md`** — the four-section record citing the PR URL
  or commit sha and naming the release handoff.
- In `drift-check-only` mode: the register and record only — the repo's `docs/`
  is untouched (verified by `git status --porcelain -- docs`).

## What a run needs (inputs)

| Input | Required | Purpose |
|---|---|---|
| `repo_path` | yes | absolute path to the target checkout (its `docs/PROJ-ARCH.md` must already exist — this is a refresh, not an init) |
| `mode` | no (default `full`) | `full` = scan, rewrite, validate, PR; `drift-check-only` = scan and report, edit nothing |
| `diagram_pairing` | no (default `dual`) | `dual` = Mermaid + PlantUML per arch section (fleet ERD convention); `mermaid` = base contract, Mermaid only |

## Preconditions

- `git` on PATH (required); `mmdc` (mermaid-cli) optional — diagrams render when
  present, validate-by-inspection when not. The bundled `arch-check.sh` needs
  nothing beyond POSIX `/bin/sh`.
- The run edits files in the target repo. Confirm which repo owns `docs/` before
  the PR step: a Portfolio submodule works on a worktree off `develop` (PR →
  `develop`); the monorepo root works directly on `main` and is never branched.
- Manual annotations in existing docs are preserved and flagged, not regenerated.

## The consent rules

Everything through conformance validation runs unattended. Exactly one step waits
for a human: **s6**, the PR landing (`confirmation: user`). The run never
releases — a landed docs PR in a submodule repo hands to
**nrp-release-promote**.

## Related

- Manifest schema: **run-planner** (`references/plan-manifest-spec.md`)
- Upstream source: **update-arch-doc** command
  (`Portfolio/Apps/AI/NoizuPromptLingo/commands/update-arch-doc.md` — the
  structure contract this plan promotes into gates)
- Sibling: **nrp-layout-refresh** (PROJ-LAYOUT refresh — declared forward
  reference) · Handoff: **nrp-release-promote**
