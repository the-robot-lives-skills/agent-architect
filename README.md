# Skills

A collection of 22 Claude Code skills — executable knowledge modules for monetization, engineering, design, security, knowledge management, and AI agent development.

Skills are **self-contained**: each can be invoked independently via `/skill-name` in Claude Code. They reference each other but don't require each other.

## Quick Start

```
/monetization-strategy    # Start here — choose your income stream
/market-intelligence      # Validate your niche before building
/skill-engineer           # Build new skills or improve existing ones
```

## Skills by Category

### Passive Income & Strategy

| Skill | Description |
|-------|-------------|
| [monetization-strategy](monetization-strategy/) | Decision framework for choosing and sequencing passive income streams based on skills, constraints, and risk tolerance |
| [market-intelligence](market-intelligence/) | Identify, validate, and score underserved niches and audiences across any monetization stream |
| [conversion-engineer](conversion-engineer/) | Coordinate a multi-stream portfolio across AI Templates, Content Publishing, and Print on Demand |
| [ai-templates](ai-templates/) | Build, launch, and scale AI-powered digital products — prompt libraries, automation workflows, GPT configs, MCP packages |
| [content-publishing](content-publishing/) | Build authority and recurring revenue through newsletters, technical articles, tutorials, and courses |
| [print-on-demand](print-on-demand/) | Design and sell niche merchandise through fulfillment partners with zero inventory risk |

**Flow:** `monetization-strategy` (pick a path) → `market-intelligence` (validate the niche) → execute with `ai-templates`, `content-publishing`, or `print-on-demand` → `conversion-engineer` (orchestrate the portfolio)

### Knowledge Management & Learning

| Skill | Description |
|-------|-------------|
| [kb](kb/) | Gather, organize, and structure knowledge into learning paths, bibliographies, and research digests |
| [kb-research](kb-research/) | Find and evaluate books, articles, papers, and open-access materials using parallel searches |
| [kb-curriculum](kb-curriculum/) | Design structured learning paths with prerequisite mapping, difficulty calibration, and milestones |
| [kb-digest](kb-digest/) | Synthesize research into knowledge digests calibrated from ELI5 through doctoral depth |

**Flow:** `kb-research` (find resources) → `kb-curriculum` (sequence them) → `kb-digest` (synthesize at target level)

### MCP Server Development

| Skill | Description |
|-------|-------------|
| [mcp-builder](mcp-builder/) | Parent coordinator for the full MCP lifecycle — routes between architect and forge phases |
| [mcp-architect](mcp-architect/) | Checklist-driven specification and design: tool surface, transport, auth, security |
| [mcp-forge](mcp-forge/) | Implementation engineer: scaffold, build, test, containerize, and deploy MCP servers |

**Flow:** `mcp-builder` (coordinate) → `mcp-architect` (design) → `mcp-forge` (build)

### Mobile Engineering

| Skill | Description |
|-------|-------------|
| [ios-mobile-engineer](ios-mobile-engineer/) | Production-ready iOS apps from concept through App Store submission using SwiftUI and Swift |
| [android-mobile](android-mobile/) | Production-ready Android apps using Kotlin, Jetpack Compose, and Material Design 3 |

### Design & Frontend

| Skill | Description |
|-------|-------------|
| [user-experience-engineer](user-experience-engineer/) | Design and implement UIs from brief through production — web, terminal, SVG mockups, logos |
| [seo-guru](seo-guru/) | Audit and optimize for search engines and AI answer engines (GEO, AEO, schema markup, llms.txt) |

### Backend & Infrastructure

| Skill | Description |
|-------|-------------|
| [dba-db-designer-and-tuning](dba-db-designer-and-tuning/) | Database schema design, query optimization, migration planning, and PostgreSQL tuning |
| [threat-modeler](threat-modeler/) | Defensive security analysis using STRIDE, PASTA, and OWASP — threat modeling, compliance, hardening |
| [metal-graphics-dev](metal-graphics-dev/) | GPU-accelerated macOS/iOS apps with Apple Metal — shaders, render/compute pipelines, profiling |

### Documentation & Meta

| Skill | Description |
|-------|-------------|
| [technical-writer](technical-writer/) | Author, proof-edit, and review technical docs — READMEs, API references, onboarding guides, runbooks |
| [skill-engineer](skill-engineer/) | Design, build, and validate new skills from requirements through production-ready scaffolds |

## Skill Structure

Each skill follows a consistent layout:

```
skill-name/
├── SKILL.md              # Entry point — persona, instructions, workflows
├── references/           # Detailed playbooks, guides, and frameworks
└── assets/               # Templates, trackers, and reusable artifacts
```

## Adding a New Skill

Use the `skill-engineer` skill to scaffold and validate new skills:

```
/skill-engineer
```

It walks through interactive discovery, generates the file tree, and evaluates against quality rubrics.
