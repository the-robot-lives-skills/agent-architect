---
name: nrp-schema-refresh
description: Executable run plan that refreshes a repo's docs/PROJ-SCHEMA.md back to conformance with the update-schema-doc maintenance command's contract — inventories schema sources (Liquibase changelogs, migrations, Ecto schemas), registers drift, lands dual Mermaid + PlantUML ERDs, per-domain sections within size bounds, a synced Mermaid-only summary companion, validates mechanically, and opens the docs PR. Use when the schema doc has drifted from the data layer.
---

# nrp-schema-refresh

Brings `docs/PROJ-SCHEMA.md` back to conformance with the current data layer — not by
hand-editing diagrams and calling it maintained, but by scanning the schema sources,
registering the drift, and executing the update-schema-doc command's contract
gate-by-gate. The manifest (`plan.yaml`, `noizu.run-plan/v1`) is normative — this file
orients; the runner executes from the manifest.

The plan **promotes the update-schema-doc maintenance command** (NoizuPromptLingo,
`commands/update-schema-doc.md`) from a guide into an executable run: the command's
structure contract becomes m2's section plan, its ERD conventions become m3's gates,
its size bounds and summary-sync rules become the bundled checker's checks, and its
maintenance checklist becomes m4's judgment walk.

> For the structure contract this plan gates on, see the update-schema-doc command
> (x-sources in `plan.yaml`); s2/s3 guides restate it verbatim.
> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).

## The run shape (30 seconds)

1. **Drift scan** — locate the schema sources in precedence order (Liquibase
   changelogs authoritative, then migrations, then Ecto schema modules), replay the
   changeset chain to the current column state, extract the documented entity set
   from the existing doc, and diff → `drift-register.md` with four drift classes
   (new / renamed / dropped / undocumented-detail), every row citing evidence paths.
2. **Outline** — plan domains, placements (main doc vs `docs/schema/<domain>.md`
   overflow), and a size budget that keeps the main doc under the 500-line bound by
   design.
3. **Entity/section updates** — land both ERD formats (Mermaid `erDiagram` +
   PlantUML `@startuml`), per-domain sections from the command's template, extract
   overflow per the bounds, and regenerate the Mermaid-only summary companion in the
   same pass.
4. **Conformance validation** — the bundled `check_schema_doc.sh` must exit 0 (dual
   ERDs, zero `modified_at`, ERD-entity vs section equality, links resolve, size
   bounds, summary present and Mermaid-only), plus the command's nine-box maintenance
   checklist walked with quoted evidence.
5. **Record + PR** (confirmation: user) — write the refresh record, then follow the
   branch policy: monorepo root commits on `main`; submodules get a worktree branch
   off `develop` and a PR. The run merges nothing.

## Standing rules this plan encodes

- **Liquibase is authoritative.** Where changelogs exist they outrank Ecto inference —
  a contradicting Ecto field is a registered conflict, not a documentation source.
- **Never invent entities.** Every current-entity row cites `file:line` evidence.
- **Gates do not loosen for depth.** `quick` shrinks the expected drift surface, not
  the conformance bar.
- **The summary syncs in the same pass** — never "later".
- **Propose, never force-land**: the run opens PRs; merging belongs to the user and
  promotion to **nrp-release-promote**.

## Family

Third of the doc-refresh family: **nrp-arch-refresh** (PROJ-ARCH.md) and
**nrp-layout-refresh** (PROJ-LAYOUT.md) share the drift-scan cadence and record+PR
shape — run alongside when a repo's whole doc set has drifted.

> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).
