# s3 — Triage scan findings into the register

Load the **web-accessibility** skill for criterion context (fallback: this plan's
`references/wcag-2.2-aa-checklist.md` carries every criterion inline).

## 1. Create the register with all five section headers

```markdown
# Findings Register — <scope>

## Violations
## Keyboard
## Screen Reader
## Manual Sweep
## Criterion Coverage
```

The validator (`{plan_root}/bundled/a11y-check.py`) requires all five from now on — later
passes append into their own sections rather than restructuring.

## 2. One row per scan violation

Triage every violation in `scan-report.md` into `## Violations` using the grammar in
`references/register-format.md`:

```
- A001 | 1.4.3 | critical | pricing h2.price | text contrast below 4.5:1 (ledger to follow in s6) | fix: darken fg
```

Field rules:

- **Criterion** — map the axe rule to its WCAG id (axe output carries the WCAG tag; when
  ambiguous, the web-accessibility quick reference settles it).
- **Severity** — map axe impact to the priority model: `critical→critical`,
  `serious→high`, `moderate→medium`, `minor→low`. Adjust with judgment, one line of
  reason in the issue field when you do (a `serious` on a page outside the primary flow
  may honestly be `medium`; a `moderate` on the money path may be `high`).
- **Dedupe honestly** — the same rule firing on the same component across pages is one
  row with the page list in the selector field (`nav a (all 6 pages)`). Distinct
  selectors stay distinct rows.

## 3. Seed the criterion coverage you already have evidence for

Coverage completes at s7, but the scan already settles some criteria: a clean
`image-alt` rule on every scanned page is evidence toward `1.1.1 | PASS`. Add those lines
now under `## Criterion Coverage` with the scan as evidence pointer. Criteria the scan
cannot speak to simply stay unwritten until the manual pass.

## 4. Validate

```bash
python3 "{plan_root}/bundled/a11y-check.py" "{runs_dir}/findings-register.md"
```

Zero exit = grammar gate green. Then close the loop on completeness (the judge-checked
half of the m2 gate): quote `scan_total` from scan-report.md and the count of
`## Violations` rows, and state the match — every scan violation has a row, or a dedupe
reason naming the rows it collapsed into.
