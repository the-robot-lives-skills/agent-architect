<!-- 〚📁:74420deb-92ca-5554-8db0-89469efbc768〛 skills README :: Repo entry point — what this pack is, catalog tables, flows, structure notes. -->
# skills

**Repo:** https://github.com/the-robot-lives/skills

A collection of skills for Claude Code, Codex, and Grok — executable knowledge modules for monetization, engineering, design, security, knowledge management, Cloudflare, and AI agent development.

## What

Each skill is **self-contained**: invoked independently via `/skill-name` in Claude Code. Skills reference each other but don't require each other. This repo is the Noizu portfolio's shared skill pack — symlinked into `~/.claude/skills` and consumed agent-wide across the monorepo.

```
/monetization-strategy    # Start here — choose your income stream
/market-intelligence      # Validate your niche before building
/skill-engineer           # Build new skills or improve existing ones
```

## Skill Catalog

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

**Flow:** `monetization-strategy` → `market-intelligence` → execute with `ai-templates` / `content-publishing` / `print-on-demand` → `conversion-engineer` (orchestrate)

### Knowledge Management & Learning

| Skill | Description |
|-------|-------------|
| [knowledge-base](skills/knowledge-learning/knowledge-base/) | Umbrella — learner-calibrated reading lists, curricula, and digests (research / curriculum / digest playbooks) |

### MCP Server Development

| Skill | Description |
|-------|-------------|
| [mcp-engineer](skills/ai-agent-platforms/mcp-engineer/) | Umbrella — spec (architect playbook), scaffold/deploy (forge playbook), ecosystem/SDK/transport |

### AI & Agent Engineering

| Skill | Description |
|-------|-------------|
| [agent-architect](skills/ai-agent-platforms/agent-architect/) | Design, build, and validate AI agents — subagents, multi-agent systems, personas, prompt/context engineering, tools, memory, guardrails |
| [agentic-harness-engineer](skills/ai-agent-platforms/agentic-harness-engineer/) | Design, implement, evaluate, and security-harden LLM agentic systems through production deployment |
| [rapid-prototype](skills/ai-agent-platforms/rapid-prototype/) | Rapid prototyping and feasibility validation — idea to working demo to go/no-go in a single session |
| [research-and-development](skills/knowledge-learning/research-and-development/) | Structured R&D workflows: hypothesis formation, experiment design, data collection, analysis, publication |
| [run-planner](skills/ai-agent-platforms/run-planner/) | Author nrp-* run plan skills (plan.yaml manifest, milestone gates, bundled utilities) and execute them to verified, resumable completion |
| [run-plans family](skills/ai-agent-platforms/run-plans/) | 33 executable nrp-* run plans (release-promote, landing-page, seo-baseline, sdlc-cycle, …) — see catalog.yaml for the full index |

### Mobile & Desktop Engineering

| Skill | Description |
|-------|-------------|
| [ios-mobile-engineer](skills/native-apps-games/ios-mobile-engineer/) | Production-ready iOS apps from concept through App Store submission using SwiftUI and Swift |
| [android-mobile](skills/native-apps-games/android-mobile/) | Production-ready Android apps using Kotlin, Jetpack Compose, and Material Design 3 |
| [osx-design-and-develop](skills/native-apps-games/osx-design-and-develop/) | Production-ready macOS desktop apps using SwiftUI — menu bar, document-based, multi-window, notarized distribution |
| [metal-graphics-dev](skills/native-apps-games/metal-graphics-dev/) | GPU-accelerated macOS/iOS apps with Apple Metal — shaders, render/compute pipelines, profiling |
| [game-design](skills/native-apps-games/game-design/) | End-to-end game design, production, and monetization from concept through live ops |

### Design & Frontend

| Skill | Description |
|-------|-------------|
| [user-experience-engineer](skills/product-experience/user-experience-engineer/) | Design and implement UIs from brief through production — web, terminal, SVG mockups, logos |
| [react-engineer](skills/product-experience/react-engineer/) | Production-grade React with Next.js 15-16, Redux Toolkit, RSC, View Transitions, TypeScript |
| [lit-dev](skills/product-experience/lit-dev/) | Production-ready Lit v3 web components — single elements through full design systems |
| [seo-guru](skills/product-experience/seo-guru/) | Audit and optimize for search engines and AI answer engines (GEO, AEO, schema, llms.txt) |
| [tui-engineer](skills/product-experience/tui-engineer/) | Terminal UIs across Rust, Go, C/C++, TypeScript, Java, shell — dashboards, forms, wizards |
| [zellij-engineer](skills/product-experience/zellij-engineer/) | Extend Zellij itself — WASM plugins, KDL layouts and keybinds, core Rust internals, fork rebases |
| [theme-designer](skills/product-experience/theme-designer/) | Fine-tune styleguide-engine theme YAML from UX treatise documents |
| [sdet-engineer](skills/ai-agent-platforms/sdet-engineer/) | Full test-engineering surface — xUnit patterns, doubles, mutation/property testing, fuzzing, contract testing, CI, UI test architecture |
| [web-perf](skills/product-experience/web-perf/) | Chrome DevTools Core Web Vitals audits — LCP/INP/CLS, render-blocking, layout shift, caching |

### Cloudflare Platform

| Skill | Description |
|-------|-------------|
| [cloudflare](skills/infrastructure-systems/cloudflare/) | Umbrella platform skill — Workers, Durable Objects, Sandbox, Email, Zero Trust, Pages, KV/D1/R2, WAF |
| [wrangler](skills/infrastructure-systems/wrangler/) | Wrangler CLI for deploy/dev, bindings, secrets, queues, workflows, D1/R2/KV |
| [agents-sdk](skills/ai-agent-platforms/agents-sdk/) | Cloudflare Agents SDK — stateful agents, workflows, WebSockets, MCP, voice |
| [turnstile-spin](skills/infrastructure-systems/turnstile-spin/) | End-to-end Turnstile — widget, embed, server siteverify |

**Flow:** `cloudflare` (platform map) → `wrangler` (CLI) → `agents-sdk` / `turnstile-spin` when those surfaces are the task

### Backend & Infrastructure

| Skill | Description |
|-------|-------------|
| [kubernetes-engineer](skills/infrastructure-systems/kubernetes-engineer/) | Production K8s and Helm — chart authoring, CRD design, security hardening, autoscaling (Karpenter, KEDA), GitOps |
| [terraform-engineer](skills/infrastructure-systems/terraform-engineer/) | Production Terraform across AWS, GCP, Azure, Kubernetes, Cloudflare — modules, state, CI/CD, testing, policy-as-code |
| [dba-db-designer-and-tuning](skills/infrastructure-systems/dba-db-designer-and-tuning/) | Database schema design, query optimization, migration planning, PostgreSQL tuning |
| [threat-modeler](skills/infrastructure-systems/threat-modeler/) | Defensive security analysis using STRIDE, PASTA, OWASP — threat modeling, compliance, hardening |
| [media-solution-architect](skills/infrastructure-systems/media-solution-architect/) | Self-hosted CDN and media streaming systems from ingest to playback |
| [plugin-architect](skills/ai-agent-platforms/plugin-architect/) | Plugin architectures for extensible software — extension points, registries, lifecycle, SDK generation |
| [claude-plugin-engineer](skills/ai-agent-platforms/claude-plugin-engineer/) | Build, validate and publish Claude Code plugins — skills, commands, agents, hooks, MCP, marketplaces, and mods/TUI function hooks |
| [api-designer](skills/infrastructure-systems/api-designer/) | API contract design and evolution — REST/GraphQL/gRPC modeling, OpenAPI, versioning, auth, error taxonomy |
| [story-to-release](skills/ai-agent-platforms/story-to-release/) | Implement user stories from backlog to shipped release, constrained by style guides and persona expectations |
| [sdlc-engineer](skills/ai-agent-platforms/sdlc-engineer/) | Orchestrate the full SDLC as a continuous improvement loop — personas, stories, build, release, monitoring, feedback |
| [refactoring-engineer](skills/ai-agent-platforms/refactoring-engineer/) | Safe parallel refactors — freeze interfaces, ship shims, split non-overlapping agent tracks, strangle-cut over |

### Elixir Framework Reference

| Skill | Description |
|-------|-------------|
| [noizu-frameworks](skills/infrastructure-systems/noizu-frameworks/) | Reference for the Noizu Elixir ecosystem — 13 libraries: GenAI/LLM providers, entity persistence, worker pools, cache invalidation, vector DBs |

### Documentation, Professional Services & Meta

| Skill | Description |
|-------|-------------|
| [technical-writer](skills/content-services/technical-writer/) | Author, proof-edit, and review technical docs — READMEs, API references, onboarding guides, runbooks |
| [proposal-writer](skills/content-services/proposal-writer/) | Draft, structure, and refine professional proposals and statements of work |
| [content-generator](skills/content-services/content-generator/) | Research-driven content ideation, trend validation, and platform-optimized abstract creation |
| [skill-engineer](skills/ai-agent-platforms/skill-engineer/) | Design, build, and validate new skills from requirements through production-ready scaffolds |

## Metadata (llm-toolkit skill)

YAML metadata for listing, tagging, work-type profiles, and enable-sets:

| File | Purpose |
|------|---------|
| [`catalog.yaml`](catalog.yaml) | Authoritative Toolkit skill paths, categories, tags, work_types, providers; work-type bundles; editor profiles |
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

Keys in `catalog.yaml` are stable skill names; each entry has an explicit `path`
relative to this repository, including nested run plans. Toolkit treats the
catalog as authoritative and uses those directories for provider symlinks.
Update the catalog when adding or moving a skill, then run
`python3 scripts/check-catalog.py` to verify paths and complete coverage.

## Skill Structure

```
skill-name/
├── SKILL.md              # Entry point — persona, instructions, workflows
├── references/           # Detailed playbooks, guides, and frameworks
└── assets/               # Templates, trackers, and reusable artifacts
```

## Adding a New Skill

Use the `skill-engineer` skill (`/skill-engineer`) — it walks through interactive discovery, generates the file tree, and evaluates against quality rubrics.
