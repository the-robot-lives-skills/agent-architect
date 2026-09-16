# s5 — Conformance validation — contract checklist, diagram renders, summary sync

**(No-op in drift-check-only mode.)**

Prove the refresh, then write it down as `{runs_dir}/conformance-report.md` with
exactly four `## ` sections. Nothing ships to s6 without this file.

## 1. `## Mechanical checks`

Run the bundled checker and paste its full output:

```sh
sh "{plan_root}/bundled/arch-check.sh" "{inputs.repo_path}" \
  $(test "{inputs.diagram_pairing}" = "dual" && echo --require-plantuml)
```

Exit 0 with the PASS line quoted is the bar. Any FAIL is a repair loop
(m2 repair attempts, then escalate) — fix in s3/s4 territory, re-run, re-paste.

## 2. `## Diagram validation`

- `mmdc` present: render each fence (or one representative per file) —
  `mmdc -m <file>` style checks, or extract a fence to a temp `.mmd` and render.
  State per-file results; a fence that fails to render is a defect, fix the
  syntax, re-run.
- `mmdc` absent: validate each fence by inspection and say so per file —
  balanced fences, valid-looking Mermaid/PlantUML declarations, node names
  matching the components the drift scan confirmed. "Looked fine" is not a
  result; name what you inspected.

## 3. `## Summary sync`

`docs/PROJ-ARCH.summary.md` is a companion, not an afterthought: each of its
sections extracts the essence of its main-doc counterpart, minus links and
examples. For every summary section, quote one line from it and one from the
main-doc section showing they describe the same content — in the report, as
paired quotes. Obsolete summary sections (content extracted away or removed this
run) must be deleted. If drift was heavy, regenerating the summary in full is
legitimate — state that you did and why.

## 4. `## Drift dispositions`

Read `{runs_dir}/drift-register.md` row by row in the run log and close each:

| Disposition | Meaning |
|---|---|
| `Fixed` | drift row corrected by this run (s3/s4 touched the docs) |
| `Current` | docs were already right — the scan's confirmation rows |
| `Waived` | user declined the fix — the row MUST carry a named reason, never a bare WAIVED |

No row left open. If s3/s4 missed a row's fix, route back through the repair
loop rather than marking it Fixed.

## Gate

Report exists with the four sections (mechanical). The judge-checked items —
render results, paired summary quotes, row-by-row dispositions — are stated in
the run log and summarized in the report.
