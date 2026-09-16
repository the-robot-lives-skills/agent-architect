# s7 — Write the refresh record with drift summary and handoff

Write `{runs_dir}/refresh-record.md` — the run's closing artifact, exactly four
`## ` sections. Works in BOTH modes: full mode records what changed and where it
landed; drift-check-only mode records what was found and that nothing was
touched.

## `## Drift summary`

Headline counts per lane (Layers / Services / Patterns / Stack / Discoveries:
rows by status), then the disposition roll-up (Fixed / Current / Waived) and a
pointer to the full register. In drift-check-only mode this section IS the
deliverable's summary — lead with the highest-impact rows (Missing components,
New discoveries) since no fix followed.

## `## Sections updated`

The file list from the run: main doc, each arch file touched (New/Update per the
section plan), and the summary file — with one line each on what changed and
which drift rows that closes. Drift-check-only mode: state `none —
drift-check-only run` and note the preserve rows found for a future full run.

## `## Conformance`

The arch-check PASS line quoted, the diagram-validation mode used (rendered /
inspected), and the summary-sync verdict with one paired quote. Drift-check-only
mode: state `not run — no edits`.

## `## Handoff`

Name **nrp-release-promote** and what it picks up: in a portfolio submodule, the
landed docs PR sits on `develop` and still needs the manual develop → main
release to actually serve. Cite the PR URL or commit sha here (full mode) — the
m5 gate greps this file for it. Drift-check-only mode: name the same handoff for
the eventual full refresh.

Keep the record readable in one screen — the register and conformance report
carry the detail; this file carries the verdict.
