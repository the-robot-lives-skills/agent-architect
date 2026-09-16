# s6 — Author the conformance note

Goal: the run's terminal artifact — `conformance-{inputs.theme_slug}.md` beside the
theme — states, per treatise section, whether the YAML conforms, with every waiver and
surviving warning carrying a rationale. This is the drift-audit record the next tuning
session (or a drift audit) diffs against.

## 1. Fill the skill's template

Author from theme-designer's `assets/theme-conformance-report.md`
(product-experience/theme-designer), at
`{inputs.styleguide_path}/theme-{inputs.theme_slug}/conformance-{inputs.theme_slug}.md`:

- **Per-section verdicts** — for each of the treatise sections in the s1 inventory:
  conforming (the YAML satisfies the commitment, citing the facet/seed that carries
  it), waived (rationale + who waived it), or drifted (the YAML contradicts the
  treatise — fix it before closing, or escalate back to the treatise author).
- **Accessibility ledger** — §9 commitments vs the m5 matrix results, ratio numbers
  included.
- **Punch-list residue** — every surviving ⚠ from serve-notes with its rationale.
- **Inheritance statement** — base-theme declared, base untouched, all deltas in this
  theme's facets.

## 2. Close the loop honestly

A drifted section is not a wording problem — either bring the YAML back in line (small
fix: do it now, re-serve, spot-check the affected matrix rows) or escalate: the treatise
is the contract, and a contradiction means one side is wrong. Never paper over drift
with a "waived" verdict that nobody granted.

## Done when

- conformance-{inputs.theme_slug}.md exists, non-empty, with per-section verdicts and
  the waiver/residue sections filled.
