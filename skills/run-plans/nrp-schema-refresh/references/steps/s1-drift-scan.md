# s1 — Inventory Schema Sources and Write the Drift Register

Milestone m1. The drift register is the run's evidence backbone: everything m3 writes
traces back to a row in it, and everything it names cites a real path. Never document
from memory.

## 1. Locate the sources (in precedence order, per the update-schema-doc command)

1. **Liquibase changelogs (primary/authoritative).** Look for
   `<repo>/liquibase/changelogs/` (NPL layout) or any `liquibase/` tree with
   `changeset-*.yaml` files, plus the master changelog that includes them. Where
   changelogs exist, they outrank everything else — an Ecto field that contradicts the
   changeset chain is a drift-register conflict note, not a license to document the
   Ecto version.
2. **Migration dirs.** `priv/repo/migrations/`, `*/migrations/`, Ecto or framework
   migration files — secondary when Liquibase is canonical (per monorepo convention,
   Liquibase owns schema; some apps deploy Ecto-only, in which case migrations are the
   authoritative chain).
3. **Model/schema code (secondary — runtime behavior).** Ecto schema modules:
   `grep -rl --include='*.ex' --exclude-dir=deps --exclude-dir=_build 'use Ecto.Schema'`
   from the repo root. Note `embedded_schemas` (no table — mark them as such in the
   register) and `schema: "table_name"` overrides.
4. **Fixtures (tertiary).** Test fixtures only to understand data patterns — never as
   evidence that a table or column exists.

Record each located source in the register with its path and its role
(primary/secondary). Absence is also a finding: an Ecto-only repo with no Liquibase
tree is recorded as such, not treated as a failure.

## 2. Derive the current entity set

For each schema source, derive the **current** state — not the historical state:

- **Liquibase replay.** Changesets compose cumulatively in load order (master include
  order). Replay: `createTable` seeds columns; `addColumn`/`dropColumn`/
  `renameColumn`/`modifyDataType` mutate; `dropTable`/`renameTable` remove/rename.
  Honor preconditions (`preConditions` with `onFail: MARK_RAN` may no-op) and
  `rollback` blocks (never — rollbacks describe how to undo, not current state).
  The final replayed state per table is the evidence; cite the last relevant
  changeset file:line per column of interest.
- **Ecto cross-check.** For each table found above, read the matching schema module:
  `field :name, :type` pairs, `belongs_to`/`has_many` for relationships (FK columns
  come from the migration side — `references()` in changesets or `add :x, references(...)`),
  `timestamps()` → `inserted_at`/`updated_at` columns. Enum types: `Ecto.Enum` values
  or Postgres enum changesets (`sql: CREATE TYPE ... AS ENUM`).

The output of this phase is `## Current Entities`: one row per table —
`table_name | source evidence path (file:line) | columns count | notes` — plus the
relationship list (`parent ||--o{ child` shapes) implied by FKs.

## 3. Extract the documented entity set

From the existing `docs/PROJ-SCHEMA.md` (and `docs/schema/*.md` overflow files):
- `### table_name` section headers,
- entity names inside the mermaid `erDiagram` blocks,
- entity names inside the plantuml `TABLE(...)`/`entity` blocks.

This becomes `## Documented Entities`, each row citing where it was found. If the doc
does not exist yet, this section states "first-generation run — no documented set" and
every current entity is a drift item of class *new*.

## 4. Diff and write the register

`## Drift` — four classes, one row each:

| Class | Meaning | Disposition in m3 |
|---|---|---|
| new | in sources, not documented | add section + ERD entities |
| renamed | source rename vs stale doc name | update section header, ERDs, cross-refs |
| dropped | documented, gone from sources | remove section + ERD entities + summary row |
| undocumented-detail | table documented, columns/indexes/enums stale | patch the section's table rows |

Every row cites evidence (`source path` and `doc path`). A row citing nothing fails
the m1 gate.

**Register format** (`{runs_dir}/drift-register.md`):

```markdown
# Drift Register — <repo>
Run: {run_id} · Date: <date> · Depth: {inputs.depth} · Scope: {inputs.scope}

## Schema Sources
| Source | Path | Role |
|---|---|---|
| Liquibase changelogs | liquibase/changelogs/ | primary |
...

## Current Entities
| Table | Evidence | Columns | Notes |
...

## Documented Entities
| Table | Found in | |
...

## Drift
| Class | Item | Source evidence | Doc evidence | Disposition |
...
```

Write it wholesale — the file belongs to this run and is always regenerated from the
scan, never appended to.
