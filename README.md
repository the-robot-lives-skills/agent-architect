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
| [monetization-strategy](skills/business-growth/monetization-strategy/) | Decision framework for choosing and sequencing passive income streams based on skills, constraints, and risk tolerance |
| [market-intelligence](skills/business-growth/market-intelligence/) | Identify, validate, and score underserved niches and audiences across any monetization stream |
| [conversion-engineer](skills/business-growth/conversion-engineer/) | Coordinate a multi-stream portfolio across AI Templates, Content Publishing, and Print on Demand |
| [ai-templates](skills/business-growth/ai-templates/) | Build, launch, and scale AI-powered digital products — prompt libraries, automation workflows, GPT configs, MCP packages |
| [content-publishing](skills/business-growth/content-publishing/) | Build authority and recurring revenue through newsletters, technical articles, tutorials, and courses |
| [print-on-demand](skills/business-growth/print-on-demand/) | Design and sell niche merchandise through fulfillment partners with zero inventory risk |
| [marketing](skills/business-growth/marketing/) | Product marketing and launch execution — positioning, announcements, social campaigns, press outreach, launch metrics |

**Flow:** `monetization-strategy` (pick a path) → `market-intelligence` (validate the niche) → execute with `ai-templates`, `content-publishing`, or `print-on-demand` → `conversion-engineer` (orchestrate the portfolio)

### Knowledge Management & Learning

| Skill | Description |
|-------|-------------|
| [knowledge-base](knowledge-base/) | Umbrella — learner-calibrated reading lists, curricula, and digests (research / curriculum / digest playbooks) |

**Flow:** `knowledge-base` routes `references/research/` → `references/curriculum/` → `references/digest/`

### MCP Server Development

| Skill | Description |
|-------|-------------|
| [mcp-engineer](skills/ai-agent-platforms/mcp-engineer/) | Umbrella — spec (architect playbook), scaffold/deploy (forge playbook), ecosystem/SDK/transport |

**Flow:** `mcp-engineer` routes `references/architect/` → `references/forge/`

### AI & Agent Engineering

| Skill | Description |
|-------|-------------|
| [agent-architect](skills/ai-agent-platforms/agent-architect/) | Design, build, and validate AI agents with research-backed patterns — subagents, multi-agent systems, persona definitions, prompt/context engineering, tool design, memory, guardrails |
| [agentic-harness-engineer](skills/ai-agent-platforms/agentic-harness-engineer/) | Design, implement, evaluate, and security-harden LLM agentic systems — from architecture through production deployment |
| [rapid-prototype](skills/ai-agent-platforms/rapid-prototype/) | Rapid prototyping and feasibility validation — from idea to working demo to go/no-go recommendation in a single session |
| [research-and-development](skills/knowledge-learning/research-and-development/) | Design and execute structured R&D workflows: hypothesis formation, experiment design, data collection, analysis, and publication |

### Mobile & Desktop Engineering

| Skill | Description |
|-------|-------------|
| [ios-mobile-engineer](skills/native-apps-games/ios-mobile-engineer/) | Production-ready iOS apps from concept through App Store submission using SwiftUI and Swift |
| [android-mobile](skills/native-apps-games/android-mobile/) | Production-ready Android apps using Kotlin, Jetpack Compose, and Material Design 3 |
| [osx-design-and-develop](skills/native-apps-games/osx-design-and-develop/) | Production-ready macOS desktop apps using SwiftUI — menu bar apps, document-based apps, multi-window, Mac App Store and notarized distribution |

### Design & Frontend

| Skill | Description |
|-------|-------------|
| [user-experience-engineer](skills/product-experience/user-experience-engineer/) | Design and implement UIs from brief through production — web, terminal, SVG mockups, logos |
| [react-engineer](skills/product-experience/react-engineer/) | Production-grade React engineering with Next.js 15-16, Redux Toolkit, React Server Components, View Transitions, and TypeScript |
| [lit-dev](skills/product-experience/lit-dev/) | Design and implement production-ready Lit v3 web components — from single elements through full design systems |
| [seo-guru](skills/product-experience/seo-guru/) | Audit and optimize for search engines and AI answer engines (GEO, AEO, schema markup, llms.txt) |
| [tui-engineer](skills/product-experience/tui-engineer/) | Design and build terminal UIs across Rust, Go, C/C++, TypeScript, Java, and shell — dashboards, forms, wizards, and interactive CLI tools |
| [zellij-engineer](skills/product-experience/zellij-engineer/) | Extend Zellij itself — WASM plugins, KDL layouts and keybinds, core Rust internals, and fork rebases |
| [theme-designer](skills/product-experience/theme-designer/) | Fine-tune styleguide-engine theme YAML from UX treatise documents — seed extraction, facet overrides, variants, contrast verification |
| [sdet-engineer](sdet-engineer/) | Full test-engineering surface — strategy, xUnit patterns, test doubles, fixtures, mutation/property/model-based testing, fuzzing, contract testing, CI orchestration, and UI test architecture (data-cy selectors, Cypress/Playwright, desktop, visual regression) |
| [web-perf](skills/product-experience/web-perf/) | Chrome DevTools Core Web Vitals audits — LCP/INP/CLS, render-blocking, layout shift, caching, accessibility gaps |

### Cloudflare Platform

| Skill | Description |
|-------|-------------|
| [cloudflare](skills/infrastructure-systems/cloudflare/) | Umbrella platform skill — Workers, Durable Objects, Sandbox, Email Service, Zero Trust / One, Pages, KV/D1/R2, WAF, Terraform/Pulumi |
| [wrangler](skills/infrastructure-systems/wrangler/) | Wrangler CLI for deploy/dev, bindings, secrets, queues, workflows, D1/R2/KV |
| [agents-sdk](skills/ai-agent-platforms/agents-sdk/) | Cloudflare Agents SDK — stateful agents, workflows, WebSockets, MCP, voice |
| [turnstile-spin](skills/infrastructure-systems/turnstile-spin/) | End-to-end Turnstile — widget, embed, server siteverify |

**Flow:** `cloudflare` (platform map + product playbooks) → `wrangler` (CLI) → `agents-sdk` or `turnstile-spin` when those surfaces are the task

### Backend & Infrastructure

| Skill | Description |
|-------|-------------|
| [kubernetes-engineer](skills/infrastructure-systems/kubernetes-engineer/) | Production K8s and Helm engineering — chart authoring, CRD design, security hardening, autoscaling (Karpenter, KEDA), GitOps, and operational cookbook |
| [terraform-engineer](skills/infrastructure-systems/terraform-engineer/) | Production-grade Terraform infrastructure across AWS, GCP, Azure, Kubernetes, and Cloudflare — modules, state, CI/CD, testing, policy-as-code |
| [dba-db-designer-and-tuning](skills/infrastructure-systems/dba-db-designer-and-tuning/) | Database schema design, query optimization, migration planning, and PostgreSQL tuning |
| [threat-modeler](skills/infrastructure-systems/threat-modeler/) | Defensive security analysis using STRIDE, PASTA, and OWASP — threat modeling, compliance, hardening |
| [metal-graphics-dev](skills/native-apps-games/metal-graphics-dev/) | GPU-accelerated macOS/iOS apps with Apple Metal — shaders, render/compute pipelines, profiling |
| [media-solution-architect](skills/infrastructure-systems/media-solution-architect/) | Design, build, and optimize self-hosted CDN and media streaming systems from ingest to playback |
| [plugin-architect](skills/ai-agent-platforms/plugin-architect/) | Design plugin architectures for extensible software — extension points, registries, lifecycle management, SDK generation |
| [api-designer](skills/infrastructure-systems/api-designer/) | API contract design and evolution — REST/GraphQL/gRPC modeling, OpenAPI workflows, versioning, auth, error taxonomy |
| [story-to-release](skills/ai-agent-platforms/story-to-release/) | Implement user stories from backlog to shipped release, constrained by style guides and persona expectations |
| [sdlc-engineer](skills/ai-agent-platforms/sdlc-engineer/) | Orchestrate the full SDLC as a continuous improvement loop — personas, stories, build, release, monitoring, feedback, and experiments feeding back into new tickets |
| [refactoring-engineer](skills/ai-agent-platforms/refactoring-engineer/) | Safe parallel refactors — freeze interfaces, ship shims, split non-overlapping agent tracks, and cut over strangler-style |

### Elixir Framework Reference

| Skill | Description |
|-------|-------------|
| [noizu-frameworks](skills/infrastructure-systems/noizu-frameworks/) | Comprehensive reference for the Noizu Elixir ecosystem — 13 libraries covering GenAI/LLM providers, entity persistence, distributed worker pools, cache invalidation, vector databases, and utilities |

### Documentation, Professional Services & Meta

| Skill | Description |
|-------|-------------|
| [technical-writer](skills/content-services/technical-writer/) | Author, proof-edit, and review technical docs — READMEs, API references, onboarding guides, runbooks |
| [proposal-writer](skills/content-services/proposal-writer/) | Draft, structure, and refine professional proposals and statements of work for consulting and freelance engagements |
| [content-generator](skills/content-services/content-generator/) | Research-driven content ideation, trend validation, and platform-optimized abstract creation for technical publishing pipelines |
| [skill-engineer](skills/ai-agent-platforms/skill-engineer/) | Design, build, and validate new skills from requirements through production-ready scaffolds |
| [game-design](skills/native-apps-games/game-design/) | End-to-end game design, production, and monetization across mobile, PC, console, and cross-platform — from concept through live ops |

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
