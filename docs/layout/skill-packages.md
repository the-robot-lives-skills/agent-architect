# Skill packages inventory

Canonical packages under `Portfolio/skills/`. Grouped like `categories.yaml` /
`README.md`. Every listed dir has a `SKILL.md` unless noted.

**Enable keys** = directory names. Evals under `evals/` use the **unprefixed**
slug (drop leading `trl-`).

## Passive income & strategy

| Package | Notes |
|---------|--------|
| `trl-monetization-strategy` | Stream choice / sequencing |
| `trl-market-intelligence` | Niche validation |
| `trl-conversion-engineer` | Multi-stream portfolio |
| `trl-ai-templates` | Digital product templates |
| `trl-content-publishing` | Newsletters / courses |
| `trl-print-on-demand` | Merch + `assets/wave-1/` campaign art |
| `trl-marketing` | Launch / GTM |

## Knowledge management

| Package | Notes |
|---------|--------|
| `trl-kb` | Knowledge orchestration |
| `trl-kb-research` | Source discovery |
| `trl-kb-curriculum` | Learning paths |
| `trl-kb-digest` | Depth-calibrated digests |

## MCP server development

| Package | Notes |
|---------|--------|
| `trl-mcp-builder` | Lifecycle coordinator |
| `trl-mcp-architect` | Spec / design |
| `trl-mcp-forge` | Implement / deploy |

## AI & agent engineering

| Package | Notes |
|---------|--------|
| `trl-agent-architect` | Agent design patterns |
| `trl-agentic-harness-engineer` | Production agent harnesses |
| `trl-agentic-project-manager` | Agent-driven PM |
| `trl-rapid-prototype` | Single-session feasibility |
| `trl-research-and-development` | Structured R&D |
| `trl-persona-session` | In-session persona adoption |
| `trl-prompt-optimizer` | On disk; **missing from `catalog.yaml`** |

## Mobile & desktop

| Package | Notes |
|---------|--------|
| `trl-ios-mobile-engineer` | SwiftUI iOS |
| `trl-android-mobile` | Kotlin / Compose |
| `trl-osx-design-and-develop` | macOS SwiftUI |
| `trl-unity-developer` | Unity |
| `trl-metal-graphics-dev` | Apple Metal |

## Design & frontend

| Package | Notes |
|---------|--------|
| `trl-user-experience-engineer` | Large UX corpus + theme starter |
| `trl-react-engineer` | React / Next.js |
| `trl-lit-dev` | Lit web components |
| `trl-seo-guru` | SEO/GEO/AEO via `kb/` |
| `trl-tui-engineer` | Terminal UIs |
| `trl-zellij-engineer` | Zellij plugins / layouts |
| `trl-hologram-engineer` | Hologram (Elixir UI) |
| `trl-theme-designer` | Styleguide-engine themes |
| `trl-ui-test-engineer` | Cypress / data-cy tests |
| `web-perf` | Core Web Vitals / DevTools audits (unprefixed) |

## Cloudflare platform

| Package | Notes |
|---------|--------|
| `cloudflare` | Umbrella platform pack (large `references/`) |
| `wrangler` | Workers CLI |
| `workers-best-practices` | Production Workers review |
| `durable-objects` | Stateful DOs |
| `agents-sdk` | Cloudflare Agents SDK |
| `sandbox-sdk` | Isolated code execution |
| `cloudflare-email-service` | Transactional email |
| `cloudflare-one` | Zero Trust / SASE |
| `cloudflare-one-migrations` | Zscaler / PAN / VPN → One |
| `turnstile-spin` | Turnstile widget + siteverify |

## Backend & infrastructure

| Package | Notes |
|---------|--------|
| `trl-kubernetes-engineer` | K8s / Helm |
| `trl-terraform-engineer` | TF modules + asset template |
| `trl-dba-db-designer-and-tuning` | Schema / Postgres |
| `trl-threat-modeler` | STRIDE / PASTA / OWASP |
| `trl-media-solution-architect` | CDN / streaming |
| `trl-plugin-architect` | Plugin systems |
| `trl-signoz-terraform-provider` | SigNoz TF provider |
| `trl-api-designer` | REST/GraphQL/gRPC contracts |
| `trl-story-to-release` | Story → ship pipeline |
| `refactoring-engineer` | Interface-first parallel refactors / strangler |
| `app-hydrator` | Scaffold hydrate + Authentik OIDC (unprefixed) |

## Elixir frameworks

| Package | Notes |
|---------|--------|
| `trl-noizu-frameworks` | Ecosystem ref via `kb/` |

## Docs, services & meta

| Package | Notes |
|---------|--------|
| `trl-technical-writer` | Docs authoring |
| `trl-proposal-writer` | Proposals / SOWs |
| `trl-content-generator` | Content + large `references/fim/` |
| `trl-skill-engineer` | Meta: scaffold skills |
| `trl-skill-evaluator` | Meta: score skills |
| `trl-game-design` | Game design / live ops |
| `trl-site-walkthrough` | Site QA / personas / YAML assets |

## Non-packages (repo noise)

| Path | Status |
|------|--------|
| Empty unprefixed dirs (`agent-architect/`, `react-engineer/`, …) | Rename leftovers; no `SKILL.md` |
| `signoz-terraform-provider/` (empty) | Prefer `trl-signoz-terraform-provider/` |
| `trl-skill-engineer copy/` | Full accidental clone of `trl-skill-engineer/` |
| `shared/` | Schemas only — not invocable |
| `evals/` | Harnesses keyed by unprefixed slug |

## Evals coverage

`evals/` currently covers a **subset** of packages (legacy unprefixed names).
Newer skills (e.g. hologram, zellij, theme-designer, ui-test, prompt-optimizer,
app-hydrator, marketing, story-to-release) may lack eval trees until added.
