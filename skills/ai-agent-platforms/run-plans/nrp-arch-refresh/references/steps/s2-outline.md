# s2 — Draft the updated main-doc outline and arch/ section plan

**(No-op in drift-check-only mode: the gate's verify form passes trivially —
record that you skipped and move to s7's record.)**

Write `{runs_dir}/outline.md` with exactly two parts. This is the blueprint s3
and s4 execute; the size budget is decided HERE, on paper, before any prose
moves — a projected total over 300 lines means the extraction plan is wrong,
not that the limit is negotiable.

## Part 1 — `## Main-doc outline`

The planned `##` heading list of the new `docs/PROJ-ARCH.md`, each entry with its
projected line count. The contract shape (from the update-arch-doc command):

- **Overview** — 2-3 paragraphs max: what the system is and its architectural
  style.
- **System Diagram** — one Mermaid diagram (`graph TB`/`flowchart`), high level
  only. The fence adds ~8-12 lines; budget it.
- **Core Components** — a table (Component | Purpose, one line each).
- One short section per architectural concern (Data Flow, Infrastructure,
  Authentication, …) — each **≤ 15 lines**: a 2-4 sentence summary plus
  `→ *See [arch/<section>.md](arch/<section>.md) for details*`.
- **Key Decisions** — brief rationale bullets, pointer to `arch/decisions.md`.

Sums under 300. If the current main doc is already under budget but stale, the
outline is about correctness, not extraction — say so and keep the shape.

## Part 2 — `## Section plan`

| Main section | arch/ file | New/Update | Projected lines | Diagrams |
|---|---|---|---|---|

- One row per `arch/*.md` file: existing files being updated (`Update`, citing
  what drift row drives the change) and new files extracted or created from
  Discoveries (`New`).
- Projected lines per file: **< 200**, enforced mechanically later by
  `arch-check.sh`. A section projected over 200 needs splitting into two rows
  now, not a gate failure later.
- Diagrams column: what each file carries — every file gets ≥ 1 Mermaid fence;
  when `{inputs.diagram_pairing}` = `dual`, also its PlantUML counterpart
  (for data-model sections that means Mermaid `erDiagram` + PlantUML entity
  diagram; for flows, `sequenceDiagram` + PlantUML sequence).
- Files that are fine as-is still get a row (`Update`, "Current — no changes
  pending") or an explicit keep note, so the plan covers the whole family.

## Extraction triggers (when a section must move out of the main doc)

1. Over ~15 lines; 2. drift from *what* into *how*; 3. extensive code examples;
4. subsections emerging. The monorepo's own `docs/PROJ-ARCH.md` +
`docs/arch/` family is the reference shape.

## Gate

Both headings present, no blank table cells, and the judge-checked item: sum the
Projected-lines column, state the total and the largest section in the run log.
