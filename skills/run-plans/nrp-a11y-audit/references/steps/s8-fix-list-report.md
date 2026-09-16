# s8 — Write the prioritized fix list and audit report

Everything before this step found and graded; this step makes it actionable. Both files
are generated from the register — if a finding appears here that the register doesn't
have, fix the register, not just the report.

## Priority model (web-accessibility skill)

| Priority | User impact | Typical examples |
|---|---|---|
| **Critical** | blocks users entirely — cannot complete the task | keyboard trap, unlabeled submit control, focusable hidden content |
| **High** | task possible but very difficult | contrast < 3:1 on body text, custom widget with no role/state, no error text |
| **Medium** | task harder than necessary | contrast 3:1–4.5:1, no skip link, placeholder-as-label, reflow breakage |
| **Low** | polish | missing `autocomplete`, suboptimal `aria-label` wording |

Load **user-experience-engineer** for the impact lens if installed; grade from impact,
not from criterion number.

## `{runs_dir}/fix-list.md`

The validator requires the four sections and that **every register critical is cited**
under `## Critical` — that is the zero-uncorrected-critical bar, mechanically checked.
First line of the file:

```
Summary: 12 violations — 2 Critical, 5 High, 4 Medium, 1 Low
```

(counts must equal the register — the `--report` check below enforces the same line in
the audit report). Then per section, the web-accessibility fix format:

```markdown
### Critical

#### A003 — Keyboard trap in checkout modal (WCAG 2.1.2)
- **Element:** `#checkout-modal` on the checkout page
- **Issue:** Tab focus escapes behind the overlay; Escape does not release the modal
- **Fix:**
  ```html
  <!-- trap focus within the dialog, restore on close -->
  <div role="dialog" aria-modal="true" aria-labelledby="checkout-title" tabindex="-1">…</div>
  ```
- **Verify:** Tab cycles only within the modal; Escape closes it and returns focus to the opener
```

Every entry: Element, Issue, Fix (direction or snippet), Verify. Repeats may theme
("same fix on all 6 pages: …") with the page list.

## `{runs_dir}/audit-report.md`

Structure: scope recap (target, pages, conformance) → method recap (five passes, tools)
→ **the Summary line, exactly** (validator-checked) → findings table by severity with
register ids → coverage table (per-criterion PASS/FAIL/N-A with evidence pointers) →
contrast ledger recap → the handoff note.

The handoff note states what happens next and what this run deliberately did not do:

- implementing the fix list is a follow-up — the **nrp-code-audit** flow fits fix-PR
  review; any push toward a shared branch is a step the **user confirms** — this run
  edited nothing;
- `nrp-release-promote` treats the accepted disposition of this report as an input gate;
- fixes land → re-run this plan (or at minimum s2 + s6) to verify the deltas.

## Validate

```bash
python3 "{plan_root}/bundled/a11y-check.py" "{runs_dir}/findings-register.md" --fixlist "{runs_dir}/fix-list.md"
python3 "{plan_root}/bundled/a11y-check.py" "{runs_dir}/findings-register.md" --report "{runs_dir}/audit-report.md"
```

Zero exit on both = m6 green and the run COMPLETE.
