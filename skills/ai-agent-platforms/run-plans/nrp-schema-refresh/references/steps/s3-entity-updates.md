# s3 — Update Entity Sections, Dual ERDs, and the Summary

Milestone m3. Execute the section plan against `docs/PROJ-SCHEMA.md`, the overflow
tree, and the summary. Every write traces to a drift-register row; nothing is authored
from memory. If the **technical-writer** skill is unavailable, this guide is the
authority — its templates are the command's, verbatim.

## 1. ERDs — both formats, every current table and relationship

Update the Mermaid ERD and the PlantUML ERD to the same entity set (the bundled
checker enforces equality between mermaid entities and `###` sections — keep the
PlantUML in lockstep by hand; it checks presence, so drift there is on you).

Mermaid (command conventions):

````
```mermaid
erDiagram
    parent ||--o{ child : "has many"

    parent {
        UUID id PK
        VARCHAR_255 name
    }

    child {
        UUID id PK
        UUID parent_id FK
    }
```
````

- Underscores replace parentheses in types (`VARCHAR_255`, `DECIMAL_10_2`); PK/FK
  after type; cardinality `||--o{` (one-to-many), `||--||` (one-to-one), `}o--o{`
  (many-to-many).

PlantUML (command conventions):

````
```plantuml
@startuml
!define TABLE(name) entity name <<(T,#FFAAAA)>>
skinparam linetype ortho

package "Domain Name" {
  TABLE(parent) {
    * id : UUID <<PK>>
    --
    * name : VARCHAR(255)
  }

  TABLE(child) {
    * id : UUID <<PK>>
    --
    * parent_id : UUID <<FK>>
  }
}

parent ||--o{ child : "has many"
@enduml
```
````

- `*` prefix = NOT NULL; `<<PK>>`/`<<FK>>` inline; `--` after the PK section;
  `package` blocks group domains.

## 2. Domain sections — the command's template

```markdown
## [Domain Name]

[1-2 sentence description of this table group's purpose]

### table_name

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| id | UUID | No | gen_random_uuid() | Primary key |
| updated_at | TIMESTAMP WITHOUT TIME ZONE | No | NOW() | Modification timestamp |

**Indexes**: idx_name (column) — purpose
**Constraints**: uq_name (columns) — purpose
```

Per-drift-class dispositions:
- **new** — add the `###` section and both ERD entity blocks + relationship lines.
- **renamed** — rename the section header, both ERD entity names, and any
  `schema/<domain>.md` cross-references.
- **dropped** — remove the section, both ERD entities, the summary row, and grep for
  stale references repo-wide in docs (`grep -rn 'dropped_table' docs/`).
- **undocumented-detail** — patch column rows / indexes / constraints / enum values
  against the changeset chain.

Types come from the changesets verbatim (Liquibase types: `uuid`, `varchar(255)`,
`timestamp` → document as the SQL type they produce). Indexes: document the
non-obvious ones explicitly (ivfflat, GIN, partial) with their predicates. Enum types:
list every value.

Timestamp discipline: `updated_at` everywhere; the string `modified_at` must not
appear anywhere in the doc (the bundled checker greps for it).

## 3. Overflow — extract when the bounds say so

Per the section plan's placements: a domain section that would exceed ~30 lines (or
carries query examples / extended relationship prose) moves to
`docs/schema/<domain>.md` (< 200 lines each), leaving a stub + relative link in the
main doc. ERDs never move.

## 4. Summary companion

Regenerate `docs/PROJ-SCHEMA.summary.md` in the same pass — never "later":
- compact table list: table, PK type, column count, one-line description, key
  relationships — **no full column details**;
- simplified Mermaid ERD showing the same relationships as the main file;
- **no PlantUML** (the bundled checker enforces this);
- dropped tables deleted from the summary too.

## 5. Self-check before the gate

Run `{plan_root}/bundled/check_schema_doc.sh` on the main doc. Every FAIL line is
yours to fix in this step — the m3 gate re-runs it. Migration history: add/refresh the
changeset summary section (which changeset ranges this doc state reflects).
