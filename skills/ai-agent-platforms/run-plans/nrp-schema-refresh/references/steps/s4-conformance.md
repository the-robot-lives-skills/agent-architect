# s4 — Validate Conformance

Milestone m4. Validation writes nothing but run-log evidence. Three passes:
mechanical (bundled checker), structural (links and bounds), and judgment (the
command's maintenance checklist, walked box-by-box).

## 1. Mechanical — the bundled checker

```
{plan_root}/bundled/check_schema_doc.sh "{inputs.repo_path}/docs/PROJ-SCHEMA.md"
```

Exit 0 required. It verifies: dual ERDs present (mermaid `erDiagram` + plantuml
`@startuml`), zero `modified_at`, mermaid-entity vs `###`-section equality (one FAIL
line per unmatched name), relative `.md` links resolve, main doc < 500 lines,
`docs/schema/*.md` < 200 lines, summary companion present, non-empty, Mermaid-bearing,
PlantUML-free. Paste the final PASS summary block into the run log verbatim — it is
the mechanical-conformance receipt the final checklist calls for.

A FAIL here is a real defect: return to s3, fix, re-run. Do not loosen the checker,
do not annotate around a FAIL.

## 2. Structural — links and overflow bounds

- Link check (m4 gate one-liner): every relative `.md` link in the main doc resolves
  against `docs/` (anchors stripped, http(s) ignored). A link to an overflow file you
  planned but did not create fails here.
- Overflow bound: no `docs/schema/*.md` over 200 lines (absent overflow dir passes —
  small schemas legitimately don't overflow).
- Domain-section soft bound: spot-check that no main-doc domain section ballooned past
  ~30 lines — if one did, that's a missed extraction; fix in s3 or record it as a
  follow-up with justification.

## 3. Judgment — the maintenance checklist walk

Walk the update-schema-doc command's checklist in the run log. Each box gets its
evidencing observation quoted — an adjective or a bare "done" is a failed walk:

1. **Both ERDs reflect all current tables and relationships** — quote the entity count
   from the checker's equality PASS line and name one relationship added this run.
2. **Summary in sync** — quote the summary's table count next to the main doc's.
3. **Column types match Liquibase changesets** — sample two column rows and cite their
   changeset file:line from the drift register.
4. **`updated_at` not `modified_at`** — the checker's zero-occurrence PASS line.
5. **Indexes and constraints documented** — quote one **Indexes** line added this run.
6. **Enums listed with all values** — name one enum and its value list.
7. **New changesets reflected** — name the changeset range the doc now covers.
8. **No stale references to dropped tables/columns** — quote the empty grep output for
   each dropped-table name from the drift register.
9. **Refreshed on changeset changes** — state which changeset(s) triggered this run
   (or "scheduled refresh" if none did).

## 4. Cross-artifact consistency

The drift register's Current Entities, the section plan's Domain Sections, the doc's
ERD/section entity set, and the summary's table list must all name the same tables.
The checker proves doc-internal equality; this walk proves doc-to-register equality —
diff the name lists and quote any mismatch as a defect to fix back in s3.

Depth `quick` runs walk the same checklist — the gates do not loosen; quick only
means the drift surface was expected to be small.
