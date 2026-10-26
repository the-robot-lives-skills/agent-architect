# Skill packages inventory

Canonical packages under `Portfolio/skills/skills/<category-dir>/<name>/`.
Grouped like `categories.yaml` / `README.md`. Every listed dir has a
`SKILL.md` unless noted.

**Enable keys** = directory names. Evals live in each package's `eval/` subtree under the same slug.

## Passive income & strategy

| Package | Notes |
|---------|--------|
| `monetization-strategy` | Stream choice / sequencing |
| `market-intelligence` | Niche validation |
| `conversion-engineer` | Multi-stream portfolio |
| `ai-templates` | Digital product templates |
| `content-publishing` | Newsletters / courses |
| `print-on-demand` | Merch + `assets/wave-1/` campaign art |
| `marketing` | Launch / GTM |

## Knowledge management

| Package | Notes |
|---------|--------|
| `knowledge-base` | Umbrella — research, curriculum, and digest playbooks under `references/` |

## MCP server development

| Package | Notes |
|---------|--------|
| `mcp-engineer` | Umbrella — architect and forge playbooks under `references/` |

## AI & agent engineering

| Package | Notes |
|---------|--------|
| `agent-architect` | Agent design patterns |
| `agentic-harness-engineer` | Production agent harnesses |
| `agentic-project-manager` | Agent-driven PM |
| `code-auditor` | Staff-level review — severity-ranked findings across correctness, security, perf, types, style |
| `rapid-prototype` | Single-session feasibility |
| `research-and-development` | Structured R&D |
| `persona-session` | In-session persona adoption |
| `prompt-engineer` | Full-lifecycle prompt engineering — author (NPL + plain), compress/restyle with measured loss |
| `run-planner` | Author + execute nrp-* run plans — manifest-driven gates, resumable runs |
| `skills/ai-agent-platforms/run-plans/` | nrp-* run-plan family (33 plans) — executable gated runbooks authored/execute via run-planner |

## Agent team operations (foreman fleet)

| Package | Notes |
|---------|--------|
| `foreman` | Topmost team-lead — orchestrates autonomous multi-agent SDLC team over ticket boards |
| `team-member` | Foreman-spawned fleet member — member cycle (recall, join room, claim tickets, submit) |
| `pubsub-monitor` | Inbound pubsub watcher for agents on the tobor npl-mcp platform |

## Mobile & desktop

| Package | Notes |
|---------|--------|
| `ios-mobile-engineer` | SwiftUI iOS |
| `android-mobile` | Kotlin / Compose |
| `osx-design-and-develop` | macOS SwiftUI |
| `unity-developer` | Unity |
| `metal-graphics-dev` | Apple Metal |

## Design & frontend

| Package | Notes |
|---------|--------|
| `user-experience-engineer` | Large UX corpus + theme starter |
| `graphic-designer` | Visual/graphic design — theory, critique + sign-off gates, brand/identity judgment; feeds media-generator intent |
| `react-engineer` | React / Next.js |
| `lit-dev` | Lit web components |
| `seo-guru` | SEO/GEO/AEO via `kb/` |
| `tui-engineer` | Terminal UIs |
| `zellij-engineer` | Zellij plugins / layouts |
| `hologram-engineer` | Hologram (Elixir UI) |
| `theme-designer` | Styleguide-engine themes |
| `sdet-engineer` | Full test surface — strategy, xUnit patterns, doubles, fixtures, mutation/property/model-based testing, fuzzing, contract testing, CI orchestration, and UI (Cypress/Playwright, desktop, visual regression); also owns the foreman fleet's QA gate (approve/reject verdict vs acceptance criteria, Workflow 7 `qa-gate`) |
| `web-perf` | Core Web Vitals / DevTools audits |
| `web-accessibility` | WCAG 2.2 / WAI-ARIA a11y audits and fixes |

## Cloudflare platform

| Package | Notes |
|---------|--------|
| `cloudflare` | Umbrella platform pack — product `references/` plus One, One-migrations, workers-best-practices, email-service, sandbox/DO playbooks |
| `wrangler` | Workers CLI |
| `agents-sdk` | Cloudflare Agents SDK |
| `turnstile-spin` | Turnstile widget + siteverify |

## Backend & infrastructure

| Package | Notes |
|---------|--------|
| `kubernetes-engineer` | K8s / Helm |
| `terraform-engineer` | TF modules + asset template |
| `devops-engineer` | CI/CD pipeline speed — parallel builds, layer caching, test scoping |
| `dba-db-designer-and-tuning` | Schema / Postgres |
| `elixir-engineer` | Production Elixir/OTP engineering — idiomatic patterns, supervision, Ecto |
| `principal-engineer` | Senior-IC judgment — perf regressions, architecture calls across the system lifecycle |
| `threat-modeler` | STRIDE / PASTA / OWASP |
| `media-solution-architect` | CDN / streaming |
| `plugin-architect` | Plugin systems |
| `claude-plugin-engineer` | Claude Code plugins + mods/TUI hooks |
| `signoz-terraform-provider` | SigNoz TF provider |
| `api-designer` | REST/GraphQL/gRPC contracts |
| `story-to-release` | Story → ship pipeline |
| `sdlc-engineer` | Full-SDLC continuous improvement loop orchestrator |
| `refactoring-engineer` | Interface-first parallel refactors / strangler |
| `app-hydrator` | Scaffold hydrate + Authentik OIDC |

## Media & creative

| Package | Notes |
|---------|--------|
| `media-generator` | Authors `.media.prompt` files + runs `generate-media-prompt` (image/music/voice/video) |
| `audio-engineer` | Sound design/synthesis/music DSP — synth patches, VST/CLAP/AU plugins, mixing; not media generation |

## Elixir frameworks

| Package | Notes |
|---------|--------|
| `noizu-frameworks` | Ecosystem ref via `kb/` |

## Docs, services & meta

| Package | Notes |
|---------|--------|
| `technical-writer` | Docs authoring |
| `proposal-writer` | Proposals / SOWs |
| `content-generator` | Content + large `references/fim/` |
| `skill-engineer` | Meta: scaffold skills |
| `skill-evaluator` | Meta: score skills |
| `game-design` | Game design / live ops |
| `site-walkthrough` | Site QA / personas / YAML assets |

## Non-packages

| Path | Status |
|------|--------|
| `shared/` | Schemas only — not invocable |
| `merge-notes.md` | Scratch working notes — not a package |

## Evals coverage

Eval subtrees (`skills/<category>/<slug>/eval/`) currently cover a **subset** —
36 of 68 packages. The foreman-fleet suite (foreman, team-member, sdet-engineer,
pubsub-monitor) and other newer skills (hologram, zellij, theme-designer,
prompt-engineer, app-hydrator, marketing, story-to-release, devops-engineer,
sdlc-engineer, web-accessibility, media-generator) have no eval trees yet.
