# s2 — Run the automated scan

Automated tools catch roughly 30% of WCAG issues — missing labels, contrast violations,
ARIA misuse, heading order, missing `lang`. This step makes that 30% mechanical and
countable. It does **not** make the audit done; the keyboard, screen-reader, and manual
passes exist precisely for what scans miss.

## Tool: axe-core via npx (primary)

Run one scan per page in the frozen scope:

```bash
npx --yes @axe-core/cli --tags wcag2a,wcag2aa,wcag21a,wcag21aa,wcag22aa --reporter json \
  --exit '<page-url>' > "{runs_dir}/scan-<page-slug>.json" 2> "{runs_dir}/scan-<page-slug>.err"
```

Check the exact flags with `npx --yes @axe-core/cli --help` first — flag names move
between CLI versions; what the gate grades is `scan-report.md`, not the invocation.

The tag set must cover the {inputs.conformance} level: for WCAG 2.2 AA that is
`wcag2a,wcag2aa,wcag21a,wcag21aa,wcag22aa`. Keep `best-practice` rules out of the count
or in a clearly separated section — they are advisory, not criteria.

## Fallback: Lighthouse a11y (when axe will not run)

If axe fails twice (browser download problems, sandbox blocks headless Chrome), fall back
to Lighthouse — it is also axe-core underneath:

```bash
npx --yes lighthouse '<page-url>' --only-categories=accessibility \
  --output json --output-path "{runs_dir}/scan-<page-slug>.json" --chrome-flags="--headless"
```

Record the tool switch in scan-report.md (`tool:` line) — the triage step's mapping
differs slightly (Lighthouse audits → WCAG criteria are stated per audit detail).

## Write `{runs_dir}/scan-report.md`

Aggregate from the raw JSON. The gate greps `^scan_total: <number>` — keep the shape:

```markdown
# Automated Scan

target: <base URL>
tool: axe-core (@axe-core/cli) — wcag2a,wcag2aa,wcag21a,wcag21aa,wcag22aa
pages_scanned: <N>
scan_total: <N>            # total violations across all pages
raw: scan-home.json, scan-signup.json, …

## Rule breakdown
| rule id | WCAG | impact | count |
|---|---|---|---|
| color-contrast | 1.4.3 | serious | 7 |
| image-alt | 1.1.1 | critical | 2 |
…

## Per-page totals
- home: 4 violations (3 serious, 1 moderate)
- …
```

Impact values axe emits: `critical, serious, moderate, minor` — triage (s3) maps them to
the fix-list priorities. Save every raw JSON next to the report; the triage step and any
re-audit after fixes will re-read them.
