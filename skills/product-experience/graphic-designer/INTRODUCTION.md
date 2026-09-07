# INTRODUCTION — graphic-designer

Read this before `SKILL.md`. It is the contract for what this skill consumes, produces, and expects.

## Purpose

Explicit visual-design expertise for agents: theory (gestalt, composition, typography, color), critique, sign-off gating, demographic style mapping, exemplar analysis, and media-generation brief translation.

## Inputs Accepted

| Input | Expected form | Notes |
|---|---|---|
| Mockup / design file reference | Path, URL, or verbal description | Described layouts work; state what is visible |
| Screenshot or rendered page | Image or live URL | Name the medium so the right checklist loads |
| Design brief / audience | Target demographic, brand constraints, medium | Drives style-family selection |
| Existing brand assets | Palette hexes, type stack, logo | Sign-off checks brand consistency against these |
| "Is this good?" question | Any visual artifact | Answer = mechanism-named verdict, not taste |

## Outputs Produced

| Output | Format | Template |
|---|---|---|
| Design critique | Findings list, each: mechanism → impact → fix | `assets/design-critique-template.md` |
| Sign-off verdict | Ship / No-ship + Blocking / Advisory / Nit tiers + scorecard | `assets/signoff-scorecard.md` |
| Visual direction spec | Style family + grid + type scale + palette roles | inline (markdown) |
| Exemplar analysis | Work → canonizing context → mechanism → transferable lesson | `references/award-exemplars.md` |
| Media design brief | Intent text for `media-generator` (palette, composition, mood, constraints) | `references/media-tool-integration.md` |

## Conventions

- **Every finding names a mechanism** (gestalt law, spacing rule, type-scale violation, contrast ratio, grid break). Bare adjectives are a defect in this skill's own output.
- **Checklists gate shipping.** Blocking items fail the design regardless of strengths.
- **Accessibility minimums are non-negotiable** (WCAG 2.2 text contrast 4.5:1, large text 3:1, non-text UI 3:1).
- **Links are stable anchors** (archives, books, canonical PDFs). Dated living links live only in the appendix of `references/design-magazines-and-resources.md`.
- **Not the owner of:** UX flows/IA (`user-experience-engineer`), theme YAML mechanics (`theme-designer`), generation execution (`media-generator`).

## Reading Order

1. This file.
2. `SKILL.md` — entry point, workflow table.
3. First review: `references/design-signoff-checklist.md` (medium section) — everything else is support.
4. Direction-setting work: `references/demographic-style-mapping.md`, then `references/typography.md` + `references/color-theory.md`.
5. Deep study: theory refs, then exemplars.
