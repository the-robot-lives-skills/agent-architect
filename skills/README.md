<!-- 〚📁:077f1945-29e3-58c0-97f3-3e16225cce83〛 category index README :: Human catalog by category with per-skill descriptions and flows. -->
# Skills

A collection of 63 Claude Code skills — executable knowledge modules for monetization, engineering, design, security, knowledge management, and AI agent development.

Skills are **self-contained**: each can be invoked independently via `/skill-name` in Claude Code. They reference each other but don't require each other.

## Quick Start

```
/monetization-strategy    # Start here — choose your income stream
/market-intelligence      # Validate your niche before building
/skill-engineer           # Build new skills or improve existing ones
```

## Skills by Category Folder

### ai-agent-platforms

| Skill | Description |
|-------|-------------|
| [agent-architect](ai-agent-platforms/agent-architect/) | Design, build, and validate reliable AI agents using research-backed architecture, context, tools, memory, guardrails, and evals. Use for subagents, multi-agent systems, playbooks, personas, or autonomous-agent design. Covers agent design and specification only — for production harness implementation, see agentic-harness-engineer. |
| [agentic-harness-engineer](ai-agent-platforms/agentic-harness-engineer/) | Design, build, evaluate, secure, observe, and deploy production LLM agent harnesses. Use for agent loops, ReAct, tool/function calling, routing, memory, multi-agent orchestration, evals, guardrails, prompt injection, red-teaming, or agentic security. |
| [agentic-project-manager](ai-agent-platforms/agentic-project-manager/) | Plan multi-agent delivery as interface-first DAGs. Use for parallel decomposition, fleet assignment, conflict-safe tracks, cross-harness coordination, or integration gates—not timelines, agent design, or solo implementation. |
| [agents-sdk](ai-agent-platforms/agents-sdk/) | Build AI agents on Cloudflare Workers using the Agents SDK. Use for stateful agents, durable workflows, WebSockets, scheduled tasks, MCP servers, chat, voice, or browser automation. |
| [foreman](ai-agent-platforms/foreman/) | Use for orchestrating an autonomous multi-agent software team as the topmost team-lead: monitoring ticket boards, coordinating QA/dev/triage members, adding and re-scoping tickets, enforcing QA approval gating, and managing member context hygiene via spawn/teardown cycles on the tobor npl-mcp server. Use for agent-team foremanship, ticket-board management, member lifecycle (spawn, idle, teardown), and per-cycle team status reporting; not for running the SDLC improvement loop itself (that is sdlc-engineer's job), writing code, reviewing code, single-agent work, or designing agent architectures (use agent-architect). |
| [mcp-engineer](ai-agent-platforms/mcp-engineer/) | Design, specify, scaffold, test, and deploy MCP servers — prototypes, production builds, or virtual tool composition. Use for MCP architecture, tool manifests, transports, SDKs, Docker/CI, or hardening. Not REST/GraphQL APIs (api-designer), general plugin systems (plugin-architect), or wrapping existing MCP tools into a Claude skill (skill-engineer). |
| [npl-prompt-author](ai-agent-platforms/npl-prompt-author/) | Author, revise, and validate prompts written in Noizu Prompt Lingua (NPL) syntax, and assemble the minimal syntax preamble a target system needs to interpret them via the NPL MCP service. Use this skill when the user wants to write or structure an NPL prompt, define an NPL agent (persona, tool, or service), configure reasoning pumps (npl-intent, npl-cot, npl-ref), use NPL placeholders/in-fill/directives/prefixes, audit an existing prompt containing ⌜NPL@…⌝ or <npl-*> blocks, or fetch just the required NPL instructions using NPLLoad/NPLSpec — even if they don't say "NPL". Also trigger when users mention Noizu Prompt Lingua, prompt lingua, npl-declaration, intuition pumps, syntax preambles, or NPL@ version markers. |
| [persona-session](ai-agent-platforms/persona-session/) | Adopt, switch, or release a persona in the main session while keeping voice and MCP-backed state consistent across turns. Use for persistent or ephemeral in-character work; use isolated subagents for one-shot personas or panels. |
| [plugin-architect](ai-agent-platforms/plugin-architect/) | Design or audit extensible plugin systems: extension points, registries, lifecycle, SDKs, host–guest contracts, security, and hot reload. Use for plugin/add-on architectures, hooks, middleware, event buses, sandboxing, or third-party extensions. |
| [claude-plugin-engineer](ai-agent-platforms/claude-plugin-engineer/) | Build, validate, and publish Claude Code plugins: plugin.json, marketplace.json, hooks.json, bundled skills/commands/agents/MCP/LSP/output styles, classic hooks (PreToolUse, PostToolUse, SessionStart), and the newer mods: function hooks, TUI plugins, panes, bands, status line, toasts, $.ui, register(on), hot reload, claude plugin validate/test/eval, /skill-doctor. Not generic plugin-system architecture (plugin-architect), MCP server authoring (mcp-engineer), standalone skill authoring (skill-engineer), or standalone TUI apps (tui-engineer). |
| [prompt-optimizer](ai-agent-platforms/prompt-optimizer/) | Compress or restyle prompts while preserving required behavior; measure loss and score variants against evals. Use for token budgets, prompt variants, compact formats, or versioned prompt-store specs. |
| [qa-engineer](ai-agent-platforms/qa-engineer/) | Verify foreman-team ticket completions against acceptance criteria: run scoped tests, re-execute the submitter's evidence, and issue an approve (review → done) or reject (review → open) verdict backed by reproducible findings. Use when acting as the QA gate in a foreman-coordinated team, reviewing tickets at status=review, or judging [done] claims; not for writing the tests or fixes themselves (role skills), not for assignment or team lifecycle (foreman), and not for ad-hoc solo review work outside a foreman team. |
| [rapid-prototype](ai-agent-platforms/rapid-prototype/) | Build a minimal software spike to test feasibility, APIs, libraries, integrations, or technology choices, then issue an evidence-backed go/no-go. Use for prototypes, POCs, quick demos, technical spikes, or sanity checks before production investment. |
| [refactoring-engineer](ai-agent-platforms/refactoring-engineer/) | Orchestrate safe, high-parallelization refactors: define target interfaces first, ship shim layers, decompose non-overlapping agent work tracks, gate integration, and cut over strangler-style — backed by the Fowler catalog, PoEAA layering, and judiciously applied GoF patterns. Use this skill when splitting a legacy module for parallel agents, strangler-migrating a hot path, extracting a repository/service layer, taming god-objects or conditional soup, or enforcing size budgets on a PR — even if they don't say 'refactor'. Not for greenfield feature implementation (story-to-release) or general multi-project planning (agentic-project-manager). |
| [sdlc-engineer](ai-agent-platforms/sdlc-engineer/) | Orchestrate a product through the full SDLC as a continuous improvement loop — personas, user stories, build pipeline, release, monitoring, user feedback, experimentation, and marketing feeding back into new tickets. Use for loop orchestration, stage-gate checks, feedback triage, experiment programs, or converting signals into work items; not deep single-domain execution. |
| [skill-engineer](ai-agent-platforms/skill-engineer/) | Design, scaffold, wire, and audit AI-agent skills, playbooks, MCP/CLI tools, prompt variants, and overlays. Use for Claude skill engineering, trigger design, DYNAMIC_SKILLSET_TAILOR, or NPL_MCP_ENABLED_SKILLS; evaluate finished skills separately. |
| [skill-evaluator](ai-agent-platforms/skill-evaluator/) | Evaluates AI-agent skills with scenarios, directed task flows, dialogue, quizzes, benchmarks, and regression suites to expose failures and compare quality. Use for skill eval/test/audit/scoring, model comparisons, or eval-dataset generation. |
| [story-to-release](ai-agent-platforms/story-to-release/) | Ship user stories through grooming, persona- and style-aligned implementation, acceptance checks, rollout, and release notes. Use for story readiness, implementation, definition-of-done checks, or shipping; not PRDs or launch marketing. |
| [team-member](ai-agent-platforms/team-member/) | Operate as a foreman-spawned fleet member on a tobor npl-mcp SDLC team: run the member cycle (recall memory, join the team room, claim assigned tickets, work them with your role skill, post evidence, answer QA verdicts, go idle or terminate cleanly). Use when spawned by a foreman or joining a foreman-<project> chat room; not for acting as the foreman itself, working solo without a foreman, or driving the tobor MCP outside a team engagement. |

**Flow:** `agent-architect` / `skill-engineer` (design) → `agentic-harness-engineer` (build) → `skill-evaluator` (evaluate)

### business-growth

| Skill | Description |
|-------|-------------|
| [ai-templates](business-growth/ai-templates/) | Build and sell AI templates—prompt libraries, automations, GPT/Claude bundles, and MCP packages. Use for Gumroad products, listing optimization, digital-product launches, or monetizing technical expertise. |
| [content-publishing](business-growth/content-publishing/) | Create and monetize technical articles, newsletters, tutorials, and strategies for authority and recurring revenue. Use for Substack, Dev.to, Medium, SEO, content calendars, audience growth, subscriptions, sponsorships, or free-to-paid conversion. |
| [conversion-engineer](business-growth/conversion-engineer/) | Coordinates passive-income portfolios across AI templates, content publishing, and print-on-demand. Use it to prioritize streams, sequence launches, exploit cross-promotion, set cadence, or review multi-stream strategy and performance. |
| [market-intelligence](business-growth/market-intelligence/) | Research, validate, and score niches, audiences, demand, and competitors to choose viable markets and ideas. Use for niche research, market validation, audience discovery, target-market selection, competitor analysis, or “will it sell?” decisions. |
| [marketing](business-growth/marketing/) | Plan and execute positioning, messaging, GTM launches, announcements, social campaigns, demo scripts, landing copy, and landing-page conversion experiments (A/B and multi-armed bandit). Use for launch, publicity, press kits, Product Hunt, Hacker News, changelog marketing, or conversion testing of landing pages; excludes SEO, pricing strategy, and page design. |
| [monetization-strategy](business-growth/monetization-strategy/) | Choose and sequence passive-income models by matching skills, goals, time, and risk. Use for comparing business models or income streams, prioritizing side hustles or products, revenue planning, and deciding what to build first. |
| [print-on-demand](business-growth/print-on-demand/) | Design, launch, and optimize inventory-free print-on-demand merchandise and listings. Use for niche merch, T-shirts, AI-assisted art, Redbubble, Printful, Printify, TeePublic, store setup, branding, or monetizing designs. |

**Flow:** `monetization-strategy` (pick a path) → `market-intelligence` (validate the niche) → execute with `ai-templates`, `content-publishing`, or `print-on-demand` → `conversion-engineer` (orchestrate the portfolio)

### content-services

| Skill | Description |
|-------|-------------|
| [content-generator](content-services/content-generator/) | Research trends, validate demand, and create platform-ready ideas, abstracts, outlines, calendars, funnels, or article visuals. Use for keyword mining, topic validation, editorial planning, cross-posting, and content pipelines. |
| [media-generator](content-services/media-generator/) | Author .media.prompt files and run generate-media-prompt for images, music, voice, video, and code assets. Use for brand/OG/hero art, cascading generation, eval criteria, or --refine. |
| [proposal-writer](content-services/proposal-writer/) | Draft and refine client proposals, SOWs, scopes, bids, and RFP responses with clear deliverables, milestones, acceptance criteria, pricing, and change controls. Use for project pitches, engagement letters, work orders, or proposal polishing. |
| [technical-writer](content-services/technical-writer/) | Author, edit, and audit software documentation—READMEs, API docs, guides, runbooks, changelogs, and architecture docs—for clarity, correctness, completeness, and DX. Use for documentation, proofreading, restructuring, onboarding, or release notes. |

### infrastructure-systems

| Skill | Description |
|-------|-------------|
| [api-designer](infrastructure-systems/api-designer/) | Design contract-first REST, GraphQL, gRPC, OpenAPI, and webhook APIs: schemas, auth, pagination, errors, versions, and deprecation. Use for new contracts, endpoint audits, protocol choice, or safe evolution; not implementation or MCP/database design. |
| [app-hydrator](infrastructure-systems/app-hydrator/) | Hydrate new portfolio apps from the components/ starter scaffolds (start-app Elixir+Next.js, hologram-start-app), pull scaffold updates into already-hydrated apps, audit fleet drift, and wire Authentik OIDC SSO end-to-end (Authentik provider, dc/Infisical secrets, Helm env, ingress, verification). |
| [cloudflare](infrastructure-systems/cloudflare/) | Comprehensive Cloudflare platform skill covering Workers, Pages, storage (KV, D1, R2), AI (Workers AI, Vectorize, Agents SDK), Durable Objects, Sandbox, Email Service, Zero Trust / Cloudflare One, feature flags (Flagship), networking (Tunnel, Spectrum), security (WAF, DDoS), and IaC (Terraform, Pulumi). Use for any Cloudflare development task except Wrangler CLI command syntax (wrangler), Agents SDK application code (agents-sdk), and Turnstile widget+siteverify (turnstile-spin). |
| [dba-db-designer-and-tuning](infrastructure-systems/dba-db-designer-and-tuning/) | Design and tune PostgreSQL, MySQL/MariaDB, or TimescaleDB schemas, queries, indexes, migrations, and configuration. Use for modeling, EXPLAIN/slow-query analysis, ORM/N+1 issues, pooling, partitioning, replication, or time-series performance. |
| [devops-engineer](infrastructure-systems/devops-engineer/) | Design, audit, and optimize CI/CD pipelines for speed: parallel container builds alongside tests, Docker layer caching that survives dependency changes, scoped buildx caches, smoke-vs-regression test tiering, and git-driven deploys (image push → CI-bot helm bump → ArgoCD auto-sync). Use for slow pipelines, cache invalidation, GitHub Actions workflow design, Dockerfile layering, deploy gates, and release engineering. Not for k8s runtime ops (kubernetes-engineer) or IaC (terraform-engineer). |
| [kubernetes-engineer](infrastructure-systems/kubernetes-engineer/) | Design, deploy, secure, debug, and optimize production Kubernetes and Helm systems. Use for manifests, charts, CRDs/operators, autoscaling, GitOps, networking, storage, observability, multitenancy, cost, or any kubectl/Helm/Kubernetes task. |
| [media-solution-architect](infrastructure-systems/media-solution-architect/) | Design and troubleshoot self-hosted CDN/streaming systems to improve quality, latency, scale, and cost. Use for ingest, transcoding, codecs/ABR, FFmpeg/GStreamer/NVENC, HLS/DASH/CMAF/WebRTC/SRT, edge caching, hardware sizing, VMAF, or DRM. |
| [noizu-frameworks](infrastructure-systems/noizu-frameworks/) | Navigate Noizu's 13 Elixir libraries and API dependencies. Use to build/debug entities, repos, GenAI/LLM providers or threads, distributed services, cache invalidation, Weaviate RAG, smart tokens, or DB seeding; triggers include def_entity and Noizu.Repo. |
| [principal-engineer](infrastructure-systems/principal-engineer/) | Senior IC judgment across the full system lifecycle: performance regressions, scale and distributed-systems design, production readiness reviews, threat modeling triage, telemetry/SLO design, delivery architecture, code review bars, and the hardware-level reasoning behind latency numbers. Use when a task needs architecture-level decisions, go/no-go judgment, or deep cross-domain debugging — not just code authoring. |
| [pubsub-monitor](infrastructure-systems/pubsub-monitor/) | Per-member inbound pubsub watcher for Claude Code agents on the tobor npl-mcp platform ("tobor.locker"): follow roster channels with PubSub_Follow, arm the scripts/watch.sh Monitor loop plus a background Notifications_Poll long-poll, drain channels with PubSub_FetchAll → seq-deduped action → PubSub_Ack, and answer Notify pings with pong_to. Use when a foreman-spawned team member (or any tobor agent) must not miss channel traffic, pings, DMs, or mentions between cycles; not for the foreman-side member liveness sweep (arm scripts/watchdog.sh from the foreman skill), not for the ticket/room protocol itself (team-member), and not for publishing channel content (publishers write messages; this skill consumes them). |
| [signoz-terraform-provider](infrastructure-systems/signoz-terraform-provider/) | Manage SigNoz alerts and dashboards as Terraform IaC or through its REST API. Use for provider setup, signoz_alert/signoz_dashboard, import/drift/debugging, CI/CD, metrics or traces, alert history, channels, tokens, and JSON quirks. |
| [terraform-engineer](infrastructure-systems/terraform-engineer/) | Design, test, debug, migrate, and secure Terraform/OpenTofu infrastructure, modules, state, providers, and CI/CD. Use for HCL, IaC, Terragrunt/CDKTF, plan/apply failures, imports, backends, policy, testing, cost, or cloud/Kubernetes provisioning. |
| [threat-modeler](infrastructure-systems/threat-modeler/) | Model threats and audit security to expose attack surfaces, rank risk, and prescribe defenses. Use for STRIDE/PASTA/OWASP reviews, trust boundaries, APIs, cloud/Kubernetes, compliance, incident response, or security hardening. |
| [turnstile-spin](infrastructure-systems/turnstile-spin/) | Set up Cloudflare Turnstile end-to-end: widget, embed, and server-side siteverify. Use for CAPTCHA, bot protection on forms/APIs/downloads, or fixing a Turnstile integration. |
| [wrangler](infrastructure-systems/wrangler/) | Cloudflare Workers CLI for deploy/dev of Workers, KV, R2, D1, Vectorize, Hyperdrive, Workers AI, Containers, Queues, Workflows, Pipelines, and Secrets Store. Load before running wrangler commands. |

**Flow:** `devops-engineer` / `terraform-engineer` (provision) → `kubernetes-engineer` (deploy) → `threat-modeler` (secure)

### knowledge-learning

| Skill | Description |
|-------|-------------|
| [knowledge-base](knowledge-learning/knowledge-base/) | Build learner-calibrated reading lists, curricula, and research digests from verified sources. Use for self-study, syllabi, literature reviews, study plans, ELI5-to-thesis explainers, ISBN/bibliography lookup, or topic synthesis — even if they don't say "knowledge base." Not experimental R&D (research-and-development), publishing courses/articles (content-publishing), or software docs (technical-writer). |
| [research-and-development](knowledge-learning/research-and-development/) | Design rigorous R&D: frame hypotheses; run controlled, A/B, or ablation tests; analyze data; publish findings. Use to validate assumptions or guide evidence-based decisions. |

**Flow:** `knowledge-base` (consolidated knowledge management) → `research-and-development` (structured R&D workflows)

### native-apps-games

| Skill | Description |
|-------|-------------|
| [android-mobile](native-apps-games/android-mobile/) | Build, test, optimize, and ship production Android apps with Kotlin, Jetpack Compose, Material 3, Gradle, and modern architecture. Use for Android UI, APK/AAB, Play Store releases, offline sync, testing, performance, or Kotlin Multiplatform. |
| [game-design](native-apps-games/game-design/) | Design and ship games from concept through live ops: GDDs, loops, narrative, economy/monetization, production, engines, launch, and multimedia assets. Use for Unity/Unreal/Godot, mobile/F2P/gacha, retention, balancing, prototypes, or game pipelines. |
| [ios-mobile-engineer](native-apps-games/ios-mobile-engineer/) | Build and ship production-ready iOS apps with Swift/SwiftUI, from architecture and UI through integrations, testing, TestFlight, and App Store release. Use for iOS, SwiftUI/UIKit, Xcode, CloudKit, push, widgets, deep links, accessibility, or ASO. |
| [metal-graphics-dev](native-apps-games/metal-graphics-dev/) | Build and optimize GPU-accelerated Apple apps with Metal: MSL shaders, render/compute pipelines, architecture, and profiling. Use for Metal, MTKView, CAMetalLayer, GPU kernels, real-time rendering, or graphics on macOS/iOS/visionOS. |
| [osx-design-and-develop](native-apps-games/osx-design-and-develop/) | Design and ship production-ready macOS apps with SwiftUI, Swift, and AppKit interop. Use for desktop UI and architecture, windows, documents, menu bars, sandboxing, entitlements, Mac App Store delivery, notarization, Sparkle, or Catalyst. |
| [unity-developer](native-apps-games/unity-developer/) | Design, build, debug, and optimize Unity 6 games, apps, CAD/digital twins, and XR. Use for C#, UI Toolkit, URP/HDRP, shaders, DOTS, Addressables, profiling, migration, or Unity ecosystem choices requiring current, production-ready guidance. |

### product-experience

| Skill | Description |
|-------|-------------|
| [hologram-engineer](product-experience/hologram-engineer/) | Build and debug Hologram UIs in isomorphic Elixir: pages/components, ~HOLO/.holo templates, actions/commands, state, routing, events, forms, realtime, JS interop, UX/accessibility. Use for Hologram, Elixir-to-JS, or “LiveView without round trips.” |
| [lit-dev](product-experience/lit-dev/) | Build and harden Lit 3 web components and design systems: reactive state, Shadow DOM, SSR, testing, packaging, framework integration, and Lit 2 migration. Use for LitElement, lit-html, decorators, directives, signals, contexts, tasks, or custom elements. |
| [react-engineer](product-experience/react-engineer/) | Build, debug, and modernize production React 19/Next.js 15–16 apps: RSC, App Router, routing/history, state, rendering, performance, SEO, and cost. Use for components, hydration, Redux/Zustand, SSR/SSG/ISR/PPR, Core Web Vitals, or migrations. |
| [seo-guru](product-experience/seo-guru/) | Audit and optimize content for search and AI answer engines so it ranks, earns citations, and stays crawlable. Use for SEO/GEO/AEO audits, schema, robots.txt, llms.txt, citation optimization, content generation, or measurement. |
| [site-walkthrough](product-experience/site-walkthrough/) | Inventory sites, map goal-directed task flows, and run persona/accessibility walkthroughs to expose broken paths and usability friction. Use for site QA, journey testing, GDTA, cognitive walkthroughs, task graphs, or journey logs. |
| [theme-designer](product-experience/theme-designer/) | Tunes styleguide-engine theme YAML from a treatise: extracts vars, writes inheritance/delta facets and dark modes, and fixes WCAG contrast or drift. Use for theme YAML, design-token seeds, theme-{slug}, vars.yaml, color-modes, or treatise conformance. |
| [tui-engineer](product-experience/tui-engineer/) | Design and ship accessible, production-grade terminal UIs across Rust, Go, C/C++, TypeScript, Java, and shell. Use for dashboards, forms, REPLs, log viewers, layouts, input, styling, or tooling; trigger on TUI frameworks and terminal primitives. |
| [ui-test-engineer](product-experience/ui-test-engineer/) | Design resilient Cypress UI tests with stable data-cy selectors, layered commands/steps, fixture seams, and anti-flake rules. Use for E2E/component tests, flaky-test fixes, cy.session/cy.intercept, test isolation, seeded data, or selector audits. |
| [user-experience-engineer](product-experience/user-experience-engineer/) | Design and ship usable, accessible UX/UI for web, terminals, and specs. Use for wireframes, mockups, design systems, WCAG audits, personas, user stories, logos, landing pages, responsive components, prototypes, or design-to-code handoffs. |
| [web-accessibility](product-experience/web-accessibility/) | Audit, fix, and build accessible web UIs for WCAG 2.2, WAI-ARIA, keyboard, screen readers, and forms. Use for a11y, ADA/508, contrast, focus management, or accessible components. |
| [web-perf](product-experience/web-perf/) | Audit web performance with Chrome DevTools MCP: Core Web Vitals (LCP, INP, CLS), render-blocking, layout shift, and caching. Use for Lighthouse, page-load, or site-speed work. |
| [zellij-engineer](product-experience/zellij-engineer/) | Engineer Zellij plugins, KDL layouts/config, keybinds, core Actions, pane/rendering fixes, and fork rebases. Use for zellij-tile/WASM, PipeMessage, ZellijWorker, ScreenInstruction, PtyInstruction, or server internals—not tmux or general TUIs. |

