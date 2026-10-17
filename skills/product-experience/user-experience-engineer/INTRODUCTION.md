---
skill: user-experience-engineer
version: "1.0"
compatible_with:
  - claude-code
  - claude-teams
  - codex
  - grok
last_updated: 2026-09-05
---

# INTRODUCTION — user-experience-engineer

## Summary

Designs and ships usable, accessible interfaces across three surfaces: **web applications** (the screens people work in), **marketing and brand** (landing pages, style guides, logos, theme systems), and **specifications** (personas, user stories, screen inventories, developer handoff). It carries a design methodology, six style systems, an 80-font reference, pattern libraries, evaluation rubrics, and format-specific implementation guides — plus a mechanical design linter and a render-and-critique loop so output is measured rather than asserted. Intended for an agent or engineer taking a brief from ambiguity through production-ready UI, or auditing an existing interface against objective criteria.

## Input Contract

```yaml
inputs:
  arguments:
    - name: brief
      type: freeform
      required: false
      description: "What to design, for whom, with constraints. Ambiguity is handled by the discovery process."
      example: "an admin console for managing 40 services across 3 environments"
    - name: target_url
      type: string
      required: false
      description: "A running page to lint, critique, or audit."
      example: "http://localhost:3000/deployments"
    - name: style
      type: choice
      required: false
      description: "minimal-tech | corporate-enterprise | consumer-playful | editorial | bold-expressive | nocturne, optionally mixed 80/20"
      example: "minimal-tech 80 / editorial 20"

  file_conventions:
    - pattern: "project-management/{personas,user-stories,screens,components}/*.md"
      format: markdown
      description: "Product-management artifacts consumed as design input, or produced by this skill."
      schema: "references/outputs/product-management-artifacts.md"
    - pattern: "**/style-guide.*.yaml"
      format: yaml
      description: "Styleguide-engine theme YAML (vars, color-modes, typography, spacing, layouts)."
      schema: "assets/theme-template/"
    - pattern: "**/*.media.prompt"
      format: yaml
      description: "Media generation spec for brand/OG/hero/screen art."
      schema: "references/outputs/media-prompts.md"

  context_expectations:
    - "For implementation output: a project with a known stack (Next.js, HTML/CSS, Hologram, or a scaffold to create)."
    - "For the render-and-critique loop: a locally servable page (http://localhost, not file://) and either a Chrome MCP session or playwright."
    - "For style guide work: the styleguide-engine package, or npx access to it."
```

## Output Contract

```yaml
outputs:
  artifacts:
    - name: "Wireframes"
      path: "as requested; ASCII/PlantUML Salt/Mermaid inline, or files"
      format: markdown
      description: "Low-fidelity structure before any visual decision."
    - name: "Application UI design"
      path: "project source tree"
      format: custom
      description: "Screens, components, tokens — per references/app/ and the chosen output format."
    - name: "Style guide"
      path: "style-guide.*.yaml + rendered viewer"
      format: yaml
      description: "Theme system consumable by styleguide-engine and theme-designer."
    - name: "Design lint report"
      path: "stdout or --json <file>"
      format: json
      description: "Mechanical pass/fail against the elegance playbook: spacing regularity, contrast, type scale, chrome ratio, motion, target size, accessible names."
      example: |
        { "summary": { "passed": 13, "failed": 2, "verdict": "ship-worthy" },
          "failures": [ { "rule": "spacing-regularity", "section": "§3",
                          "message": "11 distinct spacing values (max 7)" } ] }
    - name: "Rubric score"
      path: "inline or a report file"
      format: markdown
      description: "Weighted score against eval/rubrics/rubrics.md or eval/rubrics/app-ui-rubric.md, with evidence per criterion."
    - name: "PM artifacts"
      path: "project-management/"
      format: directory-tree
      description: "Personas, user stories, screen inventory, component inventory."

  side_effects:
    - "May run a local dev server and a headless browser during the render-and-critique loop."
    - "design-lint-cli.mjs exits with the number of failing checks, so it can gate CI."
    - "Media generation invokes generate-media-prompt, which calls external image APIs."

  handoff:
    - skill: theme-designer
      artifact: "theme treatise + style-guide YAML"
      description: "Fine-tunes theme YAML, fixes WCAG contrast and inheritance drift."
    - skill: web-accessibility
      artifact: "implemented UI"
      description: "Deeper WCAG 2.2 remediation than the built-in audit."
    - skill: dataviz
      artifact: "dashboard spec"
      description: "Chart implementation and palette validation."
    - skill: media-generator
      artifact: ".media.prompt files"
      description: "Renders brand, OG, hero, and direction art."
    - skill: react-engineer / hologram-engineer
      artifact: "component + screen specs"
      description: "Production implementation in the target stack."
```

## Conventions

```yaml
conventions:
  naming:
    - "Reference files are kebab-case markdown; one topic per file."
    - "Design tokens follow the primitive → semantic → component layering in references/design-tokens.md."
  structure:
    - "Application work routes through references/app/; marketing work through references/outputs/ and references/styles/."
    - "Grayscale before color: validate structure before applying aesthetics."
    - "For application screens, write the state matrix BEFORE the layout — it changes the layout."
    - "One primary action per view; all view state (filters, sort, tab, panel) encoded in the URL."
  anti_patterns:
    - "Do not apply marketing instincts to application screens (centered content, oversized type, cards around everything, uniform spacing, only the happy path)."
    - "Do not review a design from source code once it can be rendered — render it and look at it."
    - "Do not claim a design is accessible without running the audit; do not claim it is elegant without running the linter."
    - "Do not invent a navigation model to signal innovation; convention is an asset in application UI."
    - "Do not ship an empty, loading, error, or permission state that was never designed."
  prerequisites:
    - "A brief, or enough context to infer one. Ambiguity triggers discovery, not guessing."
    - "For lint/critique: the page must be renderable and served same-origin."
```

## Reading Order

| Priority | Read | When |
|----------|------|------|
| 1 | `SKILL.md` | Always — routing, workflows, quality baselines |
| 2 | `references/app/cheatsheet.md` | Any application UI task — one page, covers 80% |
| 2 | `references/core-philosophy.md` | Any marketing/brand task |
| 3 | `references/app/index.md` | Application work — sequence, screen archetypes, non-negotiables |
| 3 | `references/app/elegance-playbook.md` | Whenever output must look designed, or looks generic |
| 4 | The archetype file for the screen at hand | `app/{data-display,forms,dashboards,states,overlays,…}.md` |
| 4 | `references/styles/<chosen>.md` | Visual direction for marketing work |
| 5 | `references/app/render-and-critique.md` | Before declaring any design done |
| 5 | `eval/rubrics/app-ui-rubric.md` or `eval/rubrics/rubrics.md` | Scoring and gates |
| 6 | `references/outputs/<format>.md` | Implementation in a specific target |

**Fast paths.** "This UI looks generic" → `app/elegance-playbook.md` §2 then §3. "Design an admin console" → `app/index.md`. "Audit this page" → `scripts/design-lint-cli.mjs` then `eval/rubrics/app-ui-rubric.md`.

---
*Version: 1.0*
