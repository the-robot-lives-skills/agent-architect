# nrp-schema-refresh — Introduction

An executable run plan that turns "is PROJ-SCHEMA.md still true?" from a hopeful
impression into a conformance verdict: schema sources are inventoried, drift is
registered with evidence, the doc is brought back to the update-schema-doc command's
contract, and the checker proves it mechanically before a docs PR proposes the result.

## What a run produces

- **`{runs_dir}/drift-register.md`** — Schema Sources, Current Entities
  (evidence-cited), Documented Entities, and the four-class Drift diff.
- **`{runs_dir}/section-plan.md`** — the contract made concrete: domains, placements,
  size budget under the 500-line bound.
- **`docs/PROJ-SCHEMA.md`** (target repo) — refreshed: dual Mermaid + PlantUML ERDs,
  per-domain sections with column tables and index/constraint notes, `updated_at`
  convention, within size bounds.
- **`docs/PROJ-SCHEMA.summary.md`** — the synced Mermaid-only companion.
- **`docs/schema/*.md`** — overflow breakdowns, only when a domain outgrows its
  bounds (absent is valid for a small schema).
- **`{runs_dir}/refresh-record.md`** — drift resolved, the evidenced contract
  checklist, follow-ups, and the PR:/Committed: line.
- The actual thing: a schema reference a reader can trust, proven against the
  changeset chain — not against its own previous self.

## What a run needs (inputs)

| Input | Required | Purpose |
|---|---|---|
| `repo_path` | yes | absolute path to the repo whose `docs/PROJ-SCHEMA.md` is refreshed |
| `depth` | no (default `full`) | `full` = contract conformance sweep; `quick` = drift + targeted patches to an already-conformant doc (bar never loosens) |
| `scope` | no (default `all schemas`) | restrict the refresh to named domains/tables; doc stays internally consistent regardless |
| `pr_base` | no (default `develop`) | PR base for submodule targets; monorepo root commits on `main` |

## Preconditions

- At least one schema source is locatable in the repo — Liquibase changelogs, a
  migrations path, or Ecto schema modules (m1 gate; without sources the run blocks).
- A missing `docs/PROJ-SCHEMA.md` is fine: first-generation runs scaffold from the
  command's Structure section; the gates are unchanged.

## Milestones

| # | Gate | Milestone |
|---|---|---|
| m1 | repo exists; ≥1 schema source; drift register with four sections, evidence-cited rows | Drift scan |
| m2 | section plan with Contract Checklist / Domain Sections / Size Budget; budget under bound; scope honored | Outline |
| m3 | dual ERDs; bundled checker exit 0; summary updated and Mermaid-only; column detail complete | Entity/section updates |
| m4 | links resolve; schema/*.md in bounds; nine-box maintenance checklist walked with quoted evidence | Conformance validation |
| m5 | refresh record with PR:/Committed: line; branch policy stated and correct | Record + PR (confirmation: user) |

## Failure & escalation

- Gates default to two repair attempts then escalate; nothing is masked — a FAIL
  line from the bundled checker is a defect to fix in s3, never annotated around.
- A `quick` run whose m3 gate reveals the doc was not already conformant escalates
  with the recommendation to re-run at depth `full`.

## Handoffs

- **nrp-release-promote** — when the refresh rides a release train (the run itself
  merges nothing).
- **nrp-arch-refresh** / **nrp-layout-refresh** — sibling doc-refresh plans; schema
  drift that renames domains usually leaves the architecture and layout docs stale too.

> For the structure contract this plan gates on, see the update-schema-doc command
> (x-sources in `plan.yaml`).
> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).
