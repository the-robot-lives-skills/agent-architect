# Register Format — nrp-a11y-audit findings register

The register (`{runs_dir}/findings-register.md`) is the run's single source of truth for
findings and for criterion coverage. Every phase appends to it; the bundled validator
(`{plan_root}/bundled/a11y-check.py`) parses it; the fix list and audit report are
generated from it. The grammar is line-oriented so gates stay grep-able one-liners.

## Shape

```markdown
# Findings Register — <scope>

## Violations
- A001 | 1.4.3 | critical | pricing page h2.price | text contrast 4.10:1 below the 4.5:1 threshold (ledger L01) | fix: darken fg to #595959
- A002 | 1.1.1 | high | home page img.hero | decorative hero image missing alt | fix: alt="" or descriptive alt

## Keyboard
- A003 | 2.1.2 | critical | checkout modal | Tab does not cycle within the modal; focus escapes behind the overlay | fix: focus trap + Escape release + focus restore

## Screen Reader
- A004 | 4.1.2 | high | nav custom dropdown | announces as plain text — no role/state | fix: role="listbox"/"option" + aria-expanded

## Manual Sweep
- A005 | 1.4.10 | medium | all pages | 400% zoom forces horizontal scroll on the pricing table wrapper | fix: allow table 2D scroll region per WCAG exception

## Criterion Coverage
- 1.4.3 | FAIL | A001 | evidence: contrast ledger L01–L03, ratios tool-computed
- 1.1.1 | PASS | — | evidence: axe clean for image-alt + spot-check of 4 images quoted in run log
- 1.2.2 | N/A | — | evidence: site hosts no prerecorded video (verified against page list)
```

## Violation line grammar

```
- A<n> | <criterion> | <severity> | <page/selector> | <one-line issue> | fix: <direction>
```

| Field | Rule |
|---|---|
| `A<n>` | unique, zero-padded 3 digits by convention |
| `<criterion>` | WCAG id (`1.4.3`) — the criterion the issue fails |
| `<severity>` | `critical` / `high` / `medium` / `low` (the web-accessibility priority model: critical blocks task completion; high makes it very difficult; medium degrades; low is polish) |
| `<page/selector>` | page (path or URL fragment) plus a CSS selector or element name — no `|` characters in the field |
| issue | one line; the fewest words that name the issue |
| `fix:` | direction, not a patch — "add :focus-visible style", not a diff |

Sections `Violations`, `Keyboard`, `Screen Reader`, and `Manual Sweep` all hold violation
lines — the section records which pass found it. An empty section is valid and expected:
write `(no findings)` under it. Repeats of the same issue across many pages collapse into
one row with the page list in the issue or selector field — never itemize twenty rows of
the same smell.

## Criterion Coverage grammar

```
- <criterion> | PASS|FAIL|N/A | <A-ids or -> | evidence: <pointer>
```

- Every id in `{runs_dir}/criteria.txt` MUST have exactly the coverage it deserves — one
  line per id. This is the audit's completeness bar.
- `FAIL` MUST cite at least one existing `A<n>` id.
- `PASS` cites the evidence that justifies it: a clean automated rule, a quoted manual
  observation in the run log, or a ledger row.
- `N/A` states in evidence why the criterion cannot apply (e.g. no media on the site).

## Contrast ledger (separate file, tied in by evidence)

`{runs_dir}/contrast-ledger.md` — one row per contrast claim:

```
- L01 | 1.4.3 | pricing h2.price | #949494 on #ffffff | 3.03 | 4.50 | FAIL
```

Grammar: `- L<n> | <criterion> | <selector> | <fg> on <bg> | <ratio> | <required> | PASS|FAIL`.
The ratio MUST be the printed output of `{plan_root}/bundled/contrast.py` — the ledger is
where computed (never eyeballed) contrast lives, and the validator recomputes every row.

## Mechanical consistency

`a11y-check.py` enforces: register grammar and unique ids; FAIL coverage traces to
existing findings; ledger ratios reproduce from their colors; fix-list Critical section
cites every register critical; report Summary counts equal register counts. What it
cannot enforce — that the human-visible observations were actually made — the
judge-checked gates in m3/m4 cover by demanding quoted evidence in the run log.
