# s2 — Run the drift audit

Goal: a mechanical, evidence-backed diff of the actual directory tree against what the
layout doc currently claims, written to `{runs_dir}/drift-report.txt`.

## Run it

```bash
python3 {plan_root}/bundled/layout_audit.py drift \
  {inputs.repo_path} {inputs.repo_path}/docs/PROJ-LAYOUT.md \
  --depth {inputs.depth} > {runs_dir}/drift-report.txt
```

The `drift` subcommand is **report-only** (always exits 0): drift is expected on a stale
doc, not a failure. The gate is that the report exists and carries both sections.

## Reading the report

- **"On disk, not documented"** — candidate new/undocumented directories. Not every line
  is a defect: directories deliberately folded behind a `layout/*.md` extraction link
  surface here too, and pruned noise (build outputs are on the auditor's ignore list,
  but its `.gitignore` handling is an approximation) may leak. Adjudicate each line at
  s3: *document it*, *fold it behind an extraction*, or *record as deliberate*.
- **"Documented, not on disk"** — stale or broken documented directories. Each must be
  fixed in the doc or explained in the refresh record's Residual debt section.

## Caveats to note in the run log

- Scan depth: `{inputs.depth}` (`full` walks everything except the prune list; an
  integer caps the walk — deeper documented dirs are excluded from the diff to avoid
  false positives).
- Symlinked directories are not followed; git submodules are walked like normal dirs.
- The parser reads standard 4-column box-drawing trees and takes the first token per
  entry line — multi-name lines and names with spaces are parser-blind; flag them for
  manual treatment at s4.
