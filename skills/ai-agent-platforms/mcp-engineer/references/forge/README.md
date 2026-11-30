# MCP Forge

Implementation and scaffolding engine for MCP servers. Takes specifications (from the architect playbook or ad-hoc requirements) and produces runnable code.

## Overview

MCP Forge generates complete, runnable project scaffolds across three tiers of maturity:

- **Phase 1 -- Quick Scaffold.** A working MCP server in under 30 minutes. Stdio transport, 2-5 tools, smoke tests, zero infrastructure. Good enough to test with Claude Desktop.
- **Phase 2 -- Production Scaffold.** Hardened server with Streamable HTTP transport, structured logging, rate limiting, Docker packaging, CI/CD pipeline, unit and integration tests. Ready for deployment.
- **Phase 3 -- Virtual MCP.** An agent-based composition layer that presents a unified tool interface over multiple backing MCP servers. Includes version contracts, self-audit, and the NPL three-tier discovery pattern.

> For spec design before scaffolding, see the [architect playbook](../architect/).

## Core Philosophy

1. **Runnable output only.** Every scaffold must work out of the box. No placeholder TODOs in critical paths. If a tool handler needs real API logic, the scaffold includes a working mock that returns realistic data.
2. **SDK conventions.** Use official SDK patterns (`McpServer` in TypeScript, `@mcp.tool()` in FastMCP) rather than raw JSON-RPC. SDKs handle protocol edge cases correctly.
3. **Test from the start.** Phase 1 includes a smoke test. Phase 2 includes unit, integration, and contract tests. Testing is not a follow-up task.
4. **Config over hardcoding.** Server name, version, transport, auth, and feature flags come from environment variables or config files. No magic strings buried in source code.
5. **Virtual MCP is an agent, not a server.** Phase 3 does not generate a traditional server. It produces an agent definition that composes existing tools through LLM-mediated dispatch.

## When to Use

| Situation | Phase | Start Here |
|---|---|---|
| "Scaffold a quick MCP server" | 1 | `./scaffold-nodejs-quick.md` or `./scaffold-python-quick.md` |
| "Implement tools from this spec" | 1 or 2 | Match phase to spec maturity |
| "Add tests to my MCP server" | 2 | `./testing-patterns.md` |
| "Containerize my MCP server" | 2 | `./docker-patterns.md` |
| "Add CI/CD to my MCP server" | 2 | `./ci-cd-patterns.md` |
| "Add monitoring/observability" | 2 | `./monitoring-and-observability.md` |
| "Build a virtual MCP over existing tools" | 3 | `./virtual-mcp-implementation.md` |
| "Version my virtual MCP interface" | 3 | `./virtual-mcp-versioning.md` |
| "Audit my virtual MCP for drift" | 3 | `./virtual-mcp-self-audit.md` |

## Phase 1: Quick Scaffold

**What you get:** A single-command runnable MCP server with stdio transport, 2 example tools, Zod/type-hint validated parameters, a smoke test, and a README.

**Node.js path:** TypeScript project with `@modelcontextprotocol/sdk` v1.29.0. Build with `npm run build`, run with `npm start`, test with `npm test`. Full scaffold in `./scaffold-nodejs-quick.md`.

**Python path:** FastMCP v3.x project (pin the latest release at implementation time). Run with `python server.py`, test with `pytest`. Full scaffold in `./scaffold-python-quick.md`.

Both scaffolds are complete -- copy the files, install dependencies, run.

## Phase 2: Production Scaffold

**What you get:** Multi-file project structure with:

- Separated server initialization, tool registry, and tool implementations
- Rate limiting and structured logging middleware
- Unit and integration test suites
- Docker multi-stage build with non-root user
- Docker Compose for local development
- GitHub Actions CI/CD pipeline (lint, test, build, Docker push)
- Environment-based configuration with sensible defaults

**Node.js:** `./scaffold-nodejs-production.md`
**Python:** `./scaffold-python-production.md`

Supporting patterns: `./testing-patterns.md`, `./docker-patterns.md`, `./ci-cd-patterns.md`, `./monitoring-and-observability.md`.

**Auth implementation note:** Scaffolds ship `auth: none` by default. For `api-key`, add a small header-check middleware (e.g. Node: `app.use((req, res, next) => req.headers["x-api-key"] === process.env.API_KEY ? next() : res.status(401).end())`; Python/FastMCP: check `X-API-Key` in a lifespan-level dependency or ASGI middleware). `oauth2` is design-only in this skill -- for the OAuth 2.1 / MCP authorization-spec flow, follow [`../architect/auth-patterns.md`](../architect/auth-patterns.md).

## Phase 3: Virtual MCP

A Virtual MCP is not a traditional server. It is an **agent** that:

1. Reads a version contract defining its published tool interface
2. Maps each published tool to a sequence of calls against backing MCP servers or CLI tools
3. Exposes meta-tools (ToolSummary, ToolSearch, ToolDefinition, ToolHelp, ToolCall) for discovery
4. Runs self-audit prompts to detect drift between published interface and backing tool behavior

Implementation details: `./virtual-mcp-implementation.md`
Versioning: `./virtual-mcp-versioning.md`
Self-audit: `./virtual-mcp-self-audit.md`
NPL three-tier pattern: `./npl-three-tier-integration.md`

## Language Selection Matrix

| Factor | Node.js / TypeScript | Python |
|---|---|---|
| **SDK maturity** | `@modelcontextprotocol/sdk` ^1.29.0 -- comprehensive | `fastmcp` v3.x -- ergonomic, slightly behind on edge features |
| **Best for** | Web APIs, JSON-heavy tools, existing Node ecosystem | Data science, ML tools, scripting, existing Python ecosystem |
| **Type safety** | Zod schemas for tool parameters | Python type hints + Pydantic |
| **Transport support** | stdio + Streamable HTTP | stdio + Streamable HTTP |
| **Docker image size** | ~150MB (node:slim) | ~120MB (python:slim) |
| **Startup time** | Fast (V8) | Fast (CPython) |
| **Recommendation** | Default choice for web-oriented tools | Choose when Python libs are needed or team prefers Python |

## Quick Start Guides

### Path A: Quick Prototype

1. Choose language (TypeScript or Python)
2. Copy scaffold from `./scaffold-{lang}-quick.md`
3. Replace example tools with your tools
4. Test with `npm test` / `pytest`
5. Connect to Claude Desktop and validate

### Path B: Production Build

1. Start from Phase 1 or copy `./scaffold-{lang}-production.md`
2. Implement tool handlers with real logic
3. Configure auth, rate limiting, logging via `config.ts` / `config.py`
4. Run full test suite
5. Build Docker image, deploy

### Path C: Virtual MCP

1. Identify backing MCP servers or CLI tools to compose
2. Define published tool interface (use the architect playbook for spec)
3. Write version contract from `assets/version-contract-template.md`
4. Implement agent definition per `./virtual-mcp-implementation.md`
5. Run self-audit per `./virtual-mcp-self-audit.md`

## Reference Guide

| Task | File |
|---|---|
| Agent workflows | `./agent-playbook.claude-code.md` |
| Phase 1 Node.js scaffold | `./scaffold-nodejs-quick.md` |
| Phase 1 Python scaffold | `./scaffold-python-quick.md` |
| Phase 2 Node.js scaffold | `./scaffold-nodejs-production.md` |
| Phase 2 Python scaffold | `./scaffold-python-production.md` |
| Testing patterns | `./testing-patterns.md` |
| CI/CD patterns | `./ci-cd-patterns.md` |
| Docker patterns | `./docker-patterns.md` |
| Monitoring and observability | `./monitoring-and-observability.md` |
| Virtual MCP implementation | `./virtual-mcp-implementation.md` |
| Virtual MCP self-audit | `./virtual-mcp-self-audit.md` |
| Virtual MCP versioning | `./virtual-mcp-versioning.md` |
| NPL three-tier integration | `./npl-three-tier-integration.md` |
| Worked example: Stripe MCP | `./worked-example-stripe-mcp.md` |
| Worked example: Virtual DevOps | `./worked-example-virtual-devops.md` |

## Related Playbooks

| Playbook / skill | Relationship |
|---|---|
| Parent `mcp-engineer` skill | Routes here |
| [architect/](../architect/) | Spec input consumed by forge |
| **ai-templates** | Package MCP servers as sellable products |
| **skill-engineer** | Skills that invoke existing MCP tools |

## Bundled Resources

### References

- [agent-playbook.claude-code.md](./agent-playbook.claude-code.md) -- Agent role definition and implementation workflows. Read when operating as the forge playbook.
- [scaffold-nodejs-quick.md](./scaffold-nodejs-quick.md) -- Phase 1 TypeScript scaffold with complete runnable files. Read when generating a quick Node.js prototype.
- [scaffold-nodejs-production.md](./scaffold-nodejs-production.md) -- Phase 2 TypeScript scaffold with tests, Docker, CI/CD. Read when generating a production Node.js server.
- [scaffold-python-quick.md](./scaffold-python-quick.md) -- Phase 1 Python/FastMCP scaffold with complete runnable files. Read when generating a quick Python prototype.
- [scaffold-python-production.md](./scaffold-python-production.md) -- Phase 2 Python/FastMCP scaffold with tests, Docker, CI/CD. Read when generating a production Python server.
- [testing-patterns.md](./testing-patterns.md) -- MCP server testing strategies: unit, integration, smoke, contract. Read when adding tests.
- [ci-cd-patterns.md](./ci-cd-patterns.md) -- CI/CD pipeline patterns for MCP servers. Read when setting up GitHub Actions.
- [docker-patterns.md](./docker-patterns.md) -- Docker patterns for MCP servers. Read when containerizing.
- [monitoring-and-observability.md](./monitoring-and-observability.md) -- Structured logging, metrics, tracing, alerting. Read when adding observability.
- [virtual-mcp-implementation.md](./virtual-mcp-implementation.md) -- Phase 3 Virtual MCP implementation guide. Read when building agent-based tool composition.
- [virtual-mcp-self-audit.md](./virtual-mcp-self-audit.md) -- Self-audit system for Virtual MCP drift detection. Read when setting up automated verification.
- [virtual-mcp-versioning.md](./virtual-mcp-versioning.md) -- Semantic versioning and contracts for Virtual MCP interfaces. Read when managing tool interface evolution.
- [npl-three-tier-integration.md](./npl-three-tier-integration.md) -- NPL three-tier tool discovery architecture. Read when implementing tiered tool visibility.
- [worked-example-stripe-mcp.md](./worked-example-stripe-mcp.md) -- End-to-end Stripe payments MCP server from spec to production.
- [worked-example-virtual-devops.md](./worked-example-virtual-devops.md) -- End-to-end Virtual MCP composing kubectl, Docker, and GitHub Actions.

### Assets

- [forge-project-tracker.md](../../assets/forge-project-tracker.md) -- Implementation tracking template
- [scaffold-config.yaml](../../assets/scaffold-config.yaml) -- Configuration file driving scaffold generation
- [self-audit-prompt-template.md](../../assets/self-audit-prompt-template.md) -- Virtual MCP self-audit prompts
- [version-contract-template.md](../../assets/version-contract-template.md) -- Virtual MCP version contracts
