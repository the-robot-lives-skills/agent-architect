---
name: graphic-designer
description: Visual/graphic design expertise — design theory (gestalt, negative space, composition, typography, color), critique and sign-off of mockups, landing pages, cards, brand and industrial design exemplars, demographic style mapping, and translating design direction into media-generation prompts. Use for design review, visual critique, design QA sign-off gates, brand/visual identity judgment, choosing type/color/composition, good-vs-bad design analysis with named mechanisms — even if the user doesn't say "design". NOT for UX flows/IA/user research/personas (user-experience-engineer), styleguide theme YAML/token mechanics (theme-designer), or executing image/music/video generation (media-generator — this skill feeds it intent, media-generator runs it).
---

# Graphic Designer

## Overview

- Codifies explicit, mechanism-level visual design knowledge so agents can **evaluate and direct** design work, not just generate it — every verdict names the grid, ratio, gestalt cue, or contrast move responsible.
- Owns the **design sign-off gate**: tiered blocking/advisory checklists per medium (web, UI, card/print, email, icon, theme) with a scorecard verdict format.
- Maps **audience demographics to style families** — palette, type, rhythm, imagery, motion tendencies with pitfalls and exemplar anchors.
- Provides **award-exemplar analysis** (web, brand/print, industrial) — what canonized each work and the transferable mechanism, not adjectives.
- Bridges to **media generation**: converts design decisions into intent briefs that `media-generator` executes.

> **Inputs:** read `marketing-overview.yaml` at the product repo root if present (schema: [../../business-growth/marketing/references/marketing-overview-schema.md](../../business-growth/marketing/references/marketing-overview-schema.md)) — audiences, voice, brand visual refs, and demo feed design direction and demographic style mapping; don't overwrite marketing-owned fields — propose changes.

## Core Philosophy

1. **Mechanism over adjectives.** "Clean" and "modern" are banned without a named cause. If a critique can't point to the spacing rule, type scale, or gestalt law that fires, it isn't a critique.
2. **Negative space is a material.** Composition is arranged absence; whitespace budgets and grids come before decoration decisions.
3. **Constraints produce taste.** Fixed scales (type ratio, 8pt spacing, 60-30-10 color) beat open-ended "make it nicer" — the skill always picks a system before judging within it.
4. **Audience before aesthetics.** Style families are chosen from the target demographic's literacy and expectations, then executed consistently — never the reverse.
5. **Gate, don't vibe.** A design ships when the sign-off checklist passes, not when it "feels done."

## When to Use

- **Design critique** — reviewing a mockup, landing page, poster, card, or UI screen with mechanism-level findings
- **Design sign-off / QA gate** — pass/fail audit before shipping, tiered blocking vs advisory findings
- **Visual direction** — choosing type system, palette, composition grid, and style family for a new product or campaign
- **Demographic styling** — matching visual language to a target audience (Gen-Z, enterprise, luxury, dev-tools, kids, civic…)
- **Exemplar study** — analyzing award-winning or canonical design and extracting transferable mechanisms
- **Good/bad design judgment** — explaining *why* a design fails and what the fix is, in reviewable terms
- **Media brief translation** — turning design decisions into prompts/intent for image or brand-asset generation

## Cross-Reference Blockquotes

> For UX flows, information architecture, wireframes, user research, and personas, see **user-experience-engineer** — this skill judges the visual surface; UXE owns the flow underneath it.

> For styleguide theme YAML, design-token extraction, inheritance facets, and WCAG contrast fixes inside the theme system, see **theme-designer** — this skill supplies the design judgment; theme-designer applies it to theme files.

> To actually generate images/music/video assets from this skill's design briefs, see **media-generator** — read `references/media-tool-integration.md` here first, then hand off.

> For brand voice, positioning, and landing copy, see **marketing** — copy decisions interact with visual hierarchy but are owned there.

## Workflow: Design Review Loop

| Step | Action | Reference |
|---|---|---|
| 1 | Identify medium + audience; pick style family | `references/demographic-style-mapping.md` |
| 2 | Establish the system: grid, type scale, palette roles | `references/design-principles.md`, `references/typography.md`, `references/color-theory.md` |
| 3 | Critique against gestalt + composition mechanics | `references/design-theory-foundations.md`, `references/negative-space-and-composition.md` |
| 4 | Score with the sign-off checklist; verdict = Blocking / Advisory / Nit | `references/design-signoff-checklist.md`, `assets/signoff-scorecard.md` |
| 5 | Anchor judgment in exemplar precedent | `references/award-exemplars.md`, `references/good-vs-bad-design.md` |
| 6 | If assets are needed: write the design intent brief | `references/media-tool-integration.md` → hand off to media-generator |

## Quick Start Guides

### Critique a mockup or landing page
1. `references/design-signoff-checklist.md` — find the medium section
2. Run checks in order; record mechanism per finding in `assets/design-critique-template.md`
3. Deliver verdict: blocking items first, each with the named failure mechanism + concrete fix

### Choose a visual direction for a new product
1. `references/demographic-style-mapping.md` — pick the family from the audience
2. `references/typography.md` (scale ratio) + `references/color-theory.md` (palette build) — commit the system
3. Sanity-check against `references/award-exemplars.md` anchors in the same family

### Explain why a design is bad
1. `references/good-vs-bad-design.md` — find the matching failure class
2. Name the mechanism, cite the principle, prescribe the fix — no taste assertions

## Reference Guide

| Task | Read |
|---|---|
| Gestalt laws, visual weight, semiotics | `references/design-theory-foundations.md` |
| Whitespace, grids, hierarchy, balance | `references/negative-space-and-composition.md` |
| CRAP + composition principles with checklist questions | `references/design-principles.md` |
| Type classification, pairing, modular scales | `references/typography.md` |
| Color systems, harmony, WCAG contrast, dark mode | `references/color-theory.md` |
| Award-winning web/brand/industrial exemplars + analysis | `references/award-exemplars.md` |
| Paired good/bad examples with failure mechanisms | `references/good-vs-bad-design.md` |
| Magazines, books, PDFs, award archives (stable links) | `references/design-magazines-and-resources.md` |
| Ship/no-ship checklists per medium | `references/design-signoff-checklist.md` |
| Audience → style family mapping | `references/demographic-style-mapping.md` |
| Feeding design intent to media generation | `references/media-tool-integration.md` |
| Full worked critique walkthrough | `references/worked-example-landing-critique.md` |

## Related Skills

- **user-experience-engineer** — UX flows, IA, wireframes, research; the layer under the visual surface
- **theme-designer** — applies design judgment to styleguide theme YAML and tokens
- **media-generator** — executes `.media.prompt` assets from this skill's design briefs
- **marketing** — brand voice and landing copy that visual hierarchy must serve
- **dataviz** — chart-specific color/mark rules when designs include data displays

## Bundled Resources

### Root
- [INTRODUCTION.md](references/INTRODUCTION.md) — consumer I/O contract (read first)

### references/
- [agent-playbook.claude-code.md](references/agent-playbook.claude-code.md) — design-director role + execution workflows
- [design-theory-foundations.md](references/design-theory-foundations.md)
- [negative-space-and-composition.md](references/negative-space-and-composition.md)
- [design-principles.md](references/design-principles.md)
- [typography.md](references/typography.md)
- [color-theory.md](references/color-theory.md)
- [award-exemplars.md](references/award-exemplars.md)
- [good-vs-bad-design.md](references/good-vs-bad-design.md)
- [design-magazines-and-resources.md](references/design-magazines-and-resources.md)
- [design-signoff-checklist.md](references/design-signoff-checklist.md)
- [demographic-style-mapping.md](references/demographic-style-mapping.md)
- [media-tool-integration.md](references/media-tool-integration.md)
- [worked-example-landing-critique.md](references/worked-example-landing-critique.md)

### assets/
- [design-critique-template.md](assets/design-critique-template.md)
- [signoff-scorecard.md](assets/signoff-scorecard.md)
- [project-tracker.md](assets/project-tracker.md)
