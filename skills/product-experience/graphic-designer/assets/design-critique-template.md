# Design Critique Template

Fillable template for mid-loop critique (before the formal sign-off). Copy this file, fill every bracket. Findings must be **mechanism → impact → fix** — a finding missing any of the three is a comment, not a finding.

---

## Header

| Field | Value |
|---|---|
| Artifact | `<name / path / URL>` |
| Medium | `<web landing / app screen / social card / print / email / icon set / theme / industrial>` |
| Audience & style family | `<audience description>` — family per demographic-style-mapping: `<family / blend>` |
| Declared focal point | `<what should the eye hit first?>` |
| Reviewer | `<agent / person>` |
| Date | `<YYYY-MM-DD>` |
| Round | `<1 / 2 / n — what changed since last round>` |

## Findings

| # | Severity | Area | Finding | Mechanism (why it happens in the design) | Impact (what it costs the audience) | Fix |
|---|---|---|---|---|---|---|
| F1 | `<Blocking / Advisory / Nit>` | `<hierarchy / type / color / composition / medium-specific>` | `<one-line observation>` | `<design cause>` | `<audience cost>` | `<specific, actionable change>` |
| F2 | | | | | | |
| F3 | | | | | | |

Severity rules: **Blocking** = fails a checklist pass criterion outright. **Advisory** = passes the letter, degrades the outcome. **Nit** = cosmetic.

## Strengths

Record honestly — constraints the revision must preserve:

- `<what works, and the mechanism behind why it works>`
- `<what works>`

## Verdict block

```
VERDICT: <Ship / Ship-with-advisories / Revise>
Blocking findings: <n> → <F#, F#, ...>
Advisory: <n> · Nit: <n>
Next action: <prioritized fix list attached / formal sign-off with signoff-scorecard.md / re-critique after fixes>
```

> Note: this template is for the critique **loop**. The formal gate is [signoff-scorecard.md](signoff-scorecard.md) run against [../references/design-signoff-checklist.md](../references/design-signoff-checklist.md).
