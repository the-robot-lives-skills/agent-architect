# Skills

A collection of skills for Claude Code, Codex, and Grok — executable knowledge modules for monetization, engineering, design, security, knowledge management, Cloudflare, and AI agent development.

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
| [marketing](marketing/) | Product marketing and launch execution — positioning, announcements, social campaigns, press outreach, launch metrics |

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

### AI & Agent Engineering

| Skill | Description |
|-------|-------------|
| [agent-architect](agent-architect/) | Design, build, and validate AI agents with research-backed patterns — subagents, multi-agent systems, persona definitions, prompt/context engineering, tool design, memory, guardrails |
| [agentic-harness-engineer](agentic-harness-engineer/) | Design, implement, evaluate, and security-harden LLM agentic systems — from architecture through production deployment |
| [rapid-prototype](rapid-prototype/) | Rapid prototyping and feasibility validation — from idea to working demo to go/no-go recommendation in a single session |
| [research-and-development](research-and-development/) | Design and execute structured R&D workflows: hypothesis formation, experiment design, data collection, analysis, and publication |

### Mobile & Desktop Engineering

| Skill | Description |
|-------|-------------|
| [ios-mobile-engineer](ios-mobile-engineer/) | Production-ready iOS apps from concept through App Store submission using SwiftUI and Swift |
| [android-mobile](android-mobile/) | Production-ready Android apps using Kotlin, Jetpack Compose, and Material Design 3 |
| [osx-design-and-develop](osx-design-and-develop/) | Production-ready macOS desktop apps using SwiftUI — menu bar apps, document-based apps, multi-window, Mac App Store and notarized distribution |

### Design & Frontend

| Skill | Description |
|-------|-------------|
| [user-experience-engineer](user-experience-engineer/) | Design and implement UIs from brief through production — web, terminal, SVG mockups, logos |
| [react-engineer](react-engineer/) | Production-grade React engineering with Next.js 15-16, Redux Toolkit, React Server Components, View Transitions, and TypeScript |
| [lit-dev](lit-dev/) | Design and implement production-ready Lit v3 web components — from single elements through full design systems |
| [seo-guru](seo-guru/) | Audit and optimize for search engines and AI answer engines (GEO, AEO, schema markup, llms.txt) |
| [tui-engineer](tui-engineer/) | Design and build terminal UIs across Rust, Go, C/C++, TypeScript, Java, and shell — dashboards, forms, wizards, and interactive CLI tools |
| [zellij-engineer](zellij-engineer/) | Extend Zellij itself — WASM plugins, KDL layouts and keybinds, core Rust internals, and fork rebases |
| [theme-designer](theme-designer/) | Fine-tune styleguide-engine theme YAML from UX treatise documents — seed extraction, facet overrides, variants, contrast verification |
| [ui-test-engineer](ui-test-engineer/) | Non-fragile UI test architecture — data-cy selector schema, fluent Cypress commands, step libraries, fixture seams, jump-to-SUT sessions, agentic test exploration |
| [web-perf](web-perf/) | Chrome DevTools Core Web Vitals audits — LCP/INP/CLS, render-blocking, layout shift, caching, accessibility gaps |

### Cloudflare Platform

| Skill | Description |
|-------|-------------|
| [cloudflare](cloudflare/) | Umbrella platform skill — Workers, Durable Objects, Sandbox, Email Service, Zero Trust / One, Pages, KV/D1/R2, WAF, Terraform/Pulumi |
| [wrangler](wrangler/) | Wrangler CLI for deploy/dev, bindings, secrets, queues, workflows, D1/R2/KV |
| [agents-sdk](agents-sdk/) | Cloudflare Agents SDK — stateful agents, workflows, WebSockets, MCP, voice |
| [turnstile-spin](turnstile-spin/) | End-to-end Turnstile — widget, embed, server siteverify |

**Flow:** `cloudflare` (platform map + product playbooks) → `wrangler` (CLI) → `agents-sdk` or `turnstile-spin` when those surfaces are the task

### Backend & Infrastructure

| Skill | Description |
|-------|-------------|
| [kubernetes-engineer](kubernetes-engineer/) | Production K8s and Helm engineering — chart authoring, CRD design, security hardening, autoscaling (Karpenter, KEDA), GitOps, and operational cookbook |
| [terraform-engineer](terraform-engineer/) | Production-grade Terraform infrastructure across AWS, GCP, Azure, Kubernetes, and Cloudflare — modules, state, CI/CD, testing, policy-as-code |
| [dba-db-designer-and-tuning](dba-db-designer-and-tuning/) | Database schema design, query optimization, migration planning, and PostgreSQL tuning |
| [threat-modeler](threat-modeler/) | Defensive security analysis using STRIDE, PASTA, and OWASP — threat modeling, compliance, hardening |
| [metal-graphics-dev](metal-graphics-dev/) | GPU-accelerated macOS/iOS apps with Apple Metal — shaders, render/compute pipelines, profiling |
| [media-solution-architect](media-solution-architect/) | Design, build, and optimize self-hosted CDN and media streaming systems from ingest to playback |
| [plugin-architect](plugin-architect/) | Design plugin architectures for extensible software — extension points, registries, lifecycle management, SDK generation |
| [api-designer](api-designer/) | API contract design and evolution — REST/GraphQL/gRPC modeling, OpenAPI workflows, versioning, auth, error taxonomy |
| [story-to-release](story-to-release/) | Implement user stories from backlog to shipped release, constrained by style guides and persona expectations |
| [sdlc-engineer](sdlc-engineer/) | Orchestrate the full SDLC as a continuous improvement loop — personas, stories, build, release, monitoring, feedback, and experiments feeding back into new tickets |
| [refactoring-engineer](refactoring-engineer/) | Safe parallel refactors — freeze interfaces, ship shims, split non-overlapping agent tracks, and cut over strangler-style |

### Elixir Framework Reference

| Skill | Description |
|-------|-------------|
| [noizu-frameworks](noizu-frameworks/) | Comprehensive reference for the Noizu Elixir ecosystem — 13 libraries covering GenAI/LLM providers, entity persistence, distributed worker pools, cache invalidation, vector databases, and utilities |

### Documentation, Professional Services & Meta

| Skill | Description |
|-------|-------------|
| [technical-writer](technical-writer/) | Author, proof-edit, and review technical docs — READMEs, API references, onboarding guides, runbooks |
| [proposal-writer](proposal-writer/) | Draft, structure, and refine professional proposals and statements of work for consulting and freelance engagements |
| [content-generator](content-generator/) | Research-driven content ideation, trend validation, and platform-optimized abstract creation for technical publishing pipelines |
| [skill-engineer](skill-engineer/) | Design, build, and validate new skills from requirements through production-ready scaffolds |
| [game-design](game-design/) | End-to-end game design, production, and monetization across mobile, PC, console, and cross-platform — from concept through live ops |

## Metadata (llm-toolkit skill)

YAML metadata for listing, tagging, work-type profiles, and enable-sets:

| File | Purpose |
|------|---------|
| [`catalog.yaml`](catalog.yaml) | llm-toolkit skill catalog — per-skill tags, work_types, providers; work-type bundles; editor profiles |
| [`categories.yaml`](categories.yaml) | README-aligned category index + recommended flows |
| [`tags.yaml`](tags.yaml) | Controlled tag vocabulary |

```bash
export SKILL_REPO=/path/to/Noizu/skills
# In ~/.config/skill-manage/config.yaml:
#   catalog: /path/to/Noizu/skills/catalog.yaml

llm-toolkit skill list skills --tag infra
llm-toolkit skill enable-set --work-type agents --provider claude
llm-toolkit skill profiles -i
```

Keys in `catalog.yaml` match **directory names**.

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
