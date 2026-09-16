# s4 — Update arch/ section files — depth, dual diagrams, current data

**(No-op in drift-check-only mode.)**

Create or update every `docs/arch/*.md` row from the s2 section plan. This is
where the depth the main doc shed actually lives: implementation detail, code
examples, per-component walkthroughs, full diagrams.

Each file:

- **Prose non-empty and current.** Apply the drift register's rows to the file:
  Stale/Missing claims rewritten to Current reality; New discoveries documented
  in the right file (a new service lands in the infrastructure/service file, a
  new pattern in the patterns file, per the plan's mapping). Fix every drift row
  its file owns and note the row id as you go — s5 marks those rows `Fixed`.
- **Size:** under 200 lines (mechanically checked). A file that needs more gets
  split — update the section plan if you do.
- **Diagrams are mandatory:** at least one ```mermaid fence per file. When
  `{inputs.diagram_pairing}` = `dual`, also at least one ```plantuml fence —
  the pairing, not a duplicate: for data-model sections, Mermaid `erDiagram` +
  PlantUML entity diagram; for request flows, `sequenceDiagram` + PlantUML
  sequence; for structure, `flowchart` + PlantUML component diagram. Regenerate
  stale diagrams to match the current reality the way s3 did for the main doc.
- **Valid relative links only** — the checker tests every one. Reference
  sibling sections and back to the main doc by relative path
  (`../PROJ-ARCH.md`), never absolute filesystem paths.
- **Front-load a summary:** open each file with 2-3 sentences restating the
  main doc's pointer summary, then the depth. The two must agree — s5 checks
  summary sync against exactly this.

**This step is `idempotent: true`** — files are written whole, so a re-run
overwrites cleanly rather than appending.

Preserve-row content in existing arch files follows the same merge rule as s3:
human annotations survive the refresh.

## Gate

`{plan_root}/bundled/arch-check.sh "{inputs.repo_path}"` (add
`--require-plantuml` when `diagram_pairing=dual`) must exit 0 — it enforces the
size bounds, the fence requirements, and link liveness across the whole family.
