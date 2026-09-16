---
name: nrp-arch-refresh
description: Executable run plan refreshing a repo's architecture docs to code conformance — evidence-cited drift scan (layers, services, patterns, stack), an outline that keeps PROJ-ARCH.md under the 300-line contract, arch/ section files with dual Mermaid+PlantUML diagrams, mechanical conformance checks (sizes, diagram pairs, link liveness, summary sync), and a user-gated docs PR. Drift-check-only mode scans and reports without editing. Use when PROJ-ARCH.md has fallen behind the code it describes.
---

# nrp-arch-refresh

Brings a repo's `docs/PROJ-ARCH.md` family back to conformance with the current
code — executing the **update-arch-doc** structure contract as a gated,
evidence-backed run. The manifest (`plan.yaml`, `noizu.run-plan/v1`) is normative —
this file orients; the runner executes from the manifest.

## The refresh shape (30 seconds)

1. **Drift scan** — five validation lanes compare documented claims against code
   reality: Layers (claimed components/paths exist), Services (configs and schemas
   at stated paths; new services undocumented), Patterns (claimed implementations
   still present; deprecated ones still listed), Stack (versions vs manifests),
   plus New Discoveries. Every register row cites an evidence path that is
   `test -e`-verified. `drift-check-only` mode stops here and edits nothing.
2. **Outline & size budget** — the updated main-doc outline (`##` list with
   projected line counts, each ≤ 15) plus the arch/ section plan; the projected
   total must fit the 300-line bound before any prose is written.
3. **Section updates** — the main doc is rewritten small (2-4 sentence summary +
   `arch/` pointer per section, no implementation detail, manual annotations
   preserved); depth lives in `docs/arch/*.md`, each under 200 lines with
   diagrams — Mermaid always, PlantUML paired when `diagram_pairing=dual`.
4. **Conformance validation** — the bundled `arch-check.sh` runs the mechanical
   contract (sizes, fences, links); diagrams render via mermaid-cli or are
   validated by inspection; `PROJ-ARCH.summary.md` is verified in sync; every
   drift row ends dispositioned Fixed / Current / Waived-with-reason.
5. **Record & PR** — the docs PR lands behind a `confirmation: user` gate per the
   owning repo's branch convention; the refresh record cites the PR and hands to
   **nrp-release-promote**.

## Milestones

| # | Gate | Evidence |
|---|------|----------|
| m1 | Drift scan | register complete, five sections, no blank cells, every evidence path exists |
| m2 | Outline & budget | both outline parts, no blank cells, projected total < 300 lines |
| m3 | Section updates | main doc + docs/arch present; `arch-check.sh` green (sizes, fences, pairing) |
| m4 | Conformance | report with four sections; diagrams validated; summary in sync; drift dispositioned |
| m5 | Record & PR | record cites PR/commit and names the handoff; PR was user-gated |

## Standing rules this plan encodes

- **Main doc stays small — that is the product.** Under 300 lines, every section
  ≤ 15 lines of summary-plus-pointer; anything bigger is extraction debt and the
  run's whole point is paying it down, not relabeling it.
- **Drift claims cite evidence.** A row without an existing evidence path is a
  rewrite, never a wave-through.
- **Preserve human intent.** Sections carrying manual annotations (decision
  rationale, incident notes) merge; they are never silently regenerated.
- **Diagrams are contract, not decoration.** Mermaid everywhere; PlantUML paired
  per arch section when `diagram_pairing=dual` (fleet ERD convention).
- **The PR is user-gated; the release is not this plan's job.** Landing hands to
  **nrp-release-promote** when the repo is a portfolio submodule.

> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).
> This plan promotes the **update-arch-doc** command
> (`Portfolio/Apps/AI/NoizuPromptLingo/commands/update-arch-doc.md`) — its structure
> contract is the source of every M2-M4 gate; `update-arch-v2.md` contributed the
> drift-report format and preserve-manual-edits rule; the monorepo's own
> `docs/PROJ-ARCH.md` + `docs/arch/` family is the living example of the target shape.
