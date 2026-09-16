# s3 — Rewrite PROJ-ARCH.md per outline — small, summary-plus-pointer

**(No-op in drift-check-only mode.)**

Rewrite `docs/PROJ-ARCH.md` to the outline from s2. The main doc is an entry
point, not an encyclopedia: concise and scannable, everything structural, nothing
procedural.

**This step is `idempotent: false` on purpose** — it merges preserved manual
content into regenerated structure. If a crash interrupts the merge, resume
re-verifies via `done_when` instead of re-executing, because a second merge pass
could double-apply preserved annotations. Do not re-run it blind.

## The section template (every section, no exceptions)

```markdown
## [Section Name]

[2-4 sentence summary of this architectural concern]

→ *See [arch/section-name.md](arch/section-name.md) for details*
```

The summary must capture the *essence* — a reader should understand the concern
without clicking through. If the reader needs the detail file to answer "what is
this?", the summary failed.

## Content rules (the update-arch-doc contract)

- Overview: 2-3 paragraphs max. System Diagram: one high-level Mermaid
  (`graph TB` / `flowchart`) reflecting the CURRENT architecture — every node
  from the drift scan's Current/New rows, none from Missing/Stale ones.
- Core Components: a table, one line per component.
- **What, not how.** No implementation details, no code examples, no config
  snippets in the main doc — those are exactly what extraction moves out.
- Every section ≤ 15 lines; whole doc < 300 lines; both mechanically checked.
- Diagram syntax: Mermaid only in the main doc (`flowchart`, `sequenceDiagram`,
  `erDiagram` as appropriate) — never ASCII art.

## Preserve manual intent

For every preserve row flagged in s1: the human-added content (decision
rationale, incident notes, custom sections) is merged into the rewritten
structure — reworded around, never deleted. If a preserved note contradicts a
drift finding, keep the note and flag the conflict in the register's Discoveries
section for the user; do not resolve it silently in either direction.

## Gate

The step checks the size half of conformance: `wc -l < 300`. The full mechanical
sweep (sections, fences, links) runs at the m3 gate after s4 lands the arch
files — if the main doc alone is over budget or a section exceeds 15 lines,
fix it here before moving on.
