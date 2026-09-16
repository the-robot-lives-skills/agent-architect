# s2 — Draft the Section Plan per the Structure Contract

Milestone m2. Before touching the doc, plan where every piece of schema documentation
lands so the size bounds (`< 500` main, `< 30` per domain section, `< 200` per
schema/*.md) hold by design rather than by luck. The plan is the contract made
concrete for *this* repo.

## 1. Restate the contract as the run's checklist

`## Contract Checklist` — copy the update-schema-doc command's requirements verbatim
as the list m3/m4 will walk:

1. Dual ERDs (Mermaid `erDiagram` + PlantUML `@startuml`) in the main doc; Mermaid-only
   in the summary.
2. Mermaid conventions: ` ```mermaid ` fences, `erDiagram`, underscores replace
   parentheses in types (`VARCHAR_255`), PK/FK after type, `||--o{` / `||--||` /
   `}o--o{` cardinality.
3. PlantUML conventions: ` ```plantuml ` fences, `@startuml`/`@enduml`, `*` NOT NULL
   prefix, `<<PK>>`/`<<FK>>` inline, `--` separator after the PK column,
   `skinparam linetype ortho`, `package "Domain" { }` groupings.
4. Timestamp convention: all timestamps `TIMESTAMP WITHOUT TIME ZONE` + `NOW()`
   defaults; `updated_at`, never `modified_at`.
5. Section template per domain: 1–2 sentence purpose, `### table_name` with the
   Column/Type/Nullable/Default/Description table, **Indexes** and **Constraints**
   lines (call out ivfflat, GIN, partial indexes).
6. Enum types listed with all values.
7. Migration/changeset history summary (changeset reference).
8. Size bounds and extraction rules (below).
9. Summary companion synced (compact tables + simplified Mermaid ERD; no PlantUML).

## 2. Plan the domains

`## Domain Sections` — one row per domain from the drift register's Current Entities:

| Domain | Tables | Placement | Est. lines | Drift classes covered |

Placement rules (from the command):
- Main doc keeps each domain section **< 30 lines**; a domain exceeding ~30 lines,
  containing query examples, or needing extended relationship prose gets extracted to
  `docs/schema/<domain>.md` with a stub + link in the main doc.
- ERDs stay in the main doc (both formats) — extraction moves *table detail*, never
  the diagrams.
- `docs/schema/*.md` files stay **< 200 lines** each; decompose further if not.
- Main doc total target: keep the projected total **≤ 480 lines** so the 500 bound
  holds with headroom for the next schema addition.

Group domains the way the sources group them (package blocks in Liquibase, context
boundaries in Ecto) — not alphabetically.

## 3. Budget the size

`## Size Budget` — the same table with a `| Total |` row: projected main-doc lines
must land under the bound. If it doesn't, extract more domains in §2 — fix the plan,
not the gate. Quote the total in the run log at the m2 gate.

## 4. Scope the run

When `{inputs.scope}` is not "all schemas": mark in-scope domains' drift classes as
the work list and mark out-of-scoped domains `out-of-scope` explicitly (a silent
omission fails the m2 gate). Even a scoped run must leave the doc internally
consistent: any entity whose ERD presence changes gets its section updated in the
same run.

First-generation runs (no existing doc): the plan lays out the full scaffold — header,
ERD section, per-domain sections, migration history, summary companion — from the
command's Structure section.

Write `{runs_dir}/section-plan.md` wholesale.
