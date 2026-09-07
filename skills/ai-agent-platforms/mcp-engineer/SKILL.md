---
name: mcp-engineer
description: >
  Design, specify, scaffold, test, and deploy MCP servers — prototypes, production
  builds, or virtual tool composition. Use for MCP architecture, tool manifests,
  transports, SDKs, Docker/CI, or hardening. Not REST/GraphQL APIs (api-designer),
  general plugin systems (plugin-architect), or wrapping existing MCP tools into
  a Claude skill (skill-engineer).
extended_description: >
  Umbrella skill for the Model Context Protocol lifecycle. Use when the user wants
  to build an MCP server, design a tool surface, write a spec/ADR, choose stdio vs
  Streamable HTTP, pick an SDK, scaffold a project, add tests/Docker/CI, or compose
  a virtual MCP — even if they don't say "MCP engineer." Also trigger on tool servers,
  Claude Desktop integrations, context protocol, MCP auth, or plugins for Cursor,
  Cline, or Windsurf. Route spec/security work to references/architect and
  implementation to references/forge. Not for HTTP API contracts (api-designer),
  generic plugin hosts (plugin-architect), or authoring Claude skills that only
  select existing MCP tools (skill-engineer).
ch-description: >
  設計、規格化、鷹架、測試與部署 MCP 伺服器（原型、正式環境或虛擬工具組合）。適用於 MCP 架構、工具清單、傳輸、SDK、Docker／CI 或強化。
---

# MCP Engineer

Coordinator for three-phase MCP server development: prototype, production, and virtual composition.

## Overview

This skill covers the full MCP lifecycle. Spec and implementation used to be separate skills (`mcp-architect`, `mcp-forge`); they now live here as playbooks.

| Ask | Playbook |
|-----|----------|
| Spec, tool manifest, transport, auth, threat model, ADRs | `references/architect/` |
| Scaffold, implement, test, Docker, CI/CD, virtual MCP agent | `references/forge/` |
| What is MCP / which SDK / which transport / discovery | this file + `references/` (ecosystem, SDKs, transport) |
| "Build an MCP server" with no spec yet | Phase routing below → prototype via forge, then full architect checklist |

> For monetizing MCP servers as digital products, see **ai-templates** (`references/templates-reference.md`).

## Core Philosophy

1. **Prototype first.** Ship a working stdio server in under 2 hours. Validate the tool interface with a real client before production infrastructure.
2. **Checklist-driven.** Every phase has an explicit checklist. Skip nothing silently — mark deferred items with rationale.
3. **SDK-native.** Use official SDKs (`@modelcontextprotocol/sdk` for TypeScript, `fastmcp` for Python) rather than hand-rolling JSON-RPC.
4. **Security by default.** Input validation, secrets, rate limiting, and audit logging ship with the first production deploy.
5. **Versioned contracts.** Tool interfaces are contracts. Breaking changes get a major bump and a deprecation window.

## Decision tree

```
Need MCP work?
├─ What is MCP / SDK / transport / discovery? → this file + references/{mcp-ecosystem-overview,sdk-reference-*,transport-guide,discovery-mechanisms}.md
├─ Spec / tool surface / auth / threat model / ADR / audit a design → architect/
├─ Scaffold / implement / tests / Docker / CI / virtual MCP agent → forge/
│     (run architect/ first if there is no spec)
└─ "Build an MCP server" → phase routing below
```

## When to Use This Skill

| User Intent | Route To |
|---|---|
| "I want to build an MCP server" | Phase routing |
| "Design the interface / spec / threat model" | `references/architect/` |
| "Scaffold / implement / test / Docker / CI" | `references/forge/` |
| "What SDK should I use?" | `references/sdk-reference-nodejs.md`, `references/sdk-reference-python.md` |
| "How do MCP transports work?" | `references/transport-guide.md` |
| "How do clients discover MCP servers?" | `references/discovery-mechanisms.md` |
| "Build a virtual MCP from existing tools" | Phase 3: `references/virtual-mcp-architecture.md` + `references/forge/virtual-mcp-implementation.md` |
| "Security review my MCP server" | `references/security-checklist.md` + `references/architect/` (Section 5) |
| "What is MCP?" | `references/mcp-ecosystem-overview.md` |
| "Walk me through a full example" | `references/worked-example-github-status.md` |

## MCP Ecosystem Quick Reference

| Aspect | Options | Recommendation |
|---|---|---|
| **Transport** | stdio, Streamable HTTP, SSE (deprecated) | stdio for local/dev; Streamable HTTP for production remote |
| **TypeScript SDK** | `@modelcontextprotocol/sdk` v1.30.0 | Official. Use `McpServer` high-level API |
| **Python SDK** | `fastmcp` v3.4.7 (builds on official `mcp` Python SDK v2.x) | FastMCP for most projects; raw SDK for edge cases |
| **Discovery** | Manual config, registries (Smithery, mcp.run), DNS-SD (draft) | Manual config today; registries for distribution |
| **Protocol version** | 2025-06-18 | Pinned as of 2026-08-31; latest published spec is 2026-07-28 — check modelcontextprotocol.io before relying on newer features |
| **Clients** | Claude Desktop, VS Code (Copilot), Cursor, Continue, Cline, Windsurf | Claude Desktop for testing; target multiple for distribution |

## Three-Phase Workflow

| Phase | Goal | Time | Output | Playbooks |
|---|---|---|---|---|
| **1. Prototype** | Validate tool interface with a real client | 1-2 hours | Working stdio server, 2-5 tools, manual testing | architect (light) + forge |
| **2. Production** | Hardened, deployable, documented server | 1-2 days | Streamable HTTP, Docker, tests, CI/CD | architect (full) + forge |
| **3. Virtual MCP** | Agent-composed tool facade over existing servers | Variable | Published catalog, version contracts, self-audit | architect + `virtual-mcp-architecture.md` + forge |

## Phase Routing Logic

**Start here when a user says "build an MCP server":**

1. Do they have a clear specification? If no → Phase 1 (prototype to discover the interface).
2. Do they have a working prototype? If no → Phase 1.
3. Is the prototype validated and the interface stable? If yes → Phase 2 (production hardening).
4. Are they composing multiple existing MCP servers into a unified interface? → Phase 3 (Virtual MCP).
5. Re-entering after production gaps? → architect for spec revision, then forge.

> Full decision tree: [references/phase-routing-logic.md](references/phase-routing-logic.md).

## Quick Start Guides

### Path A: Idea to Full Workflow

1. Fill out the [MCP Server Brief Worksheet](assets/mcp-server-brief-worksheet.md)
2. Phase 1 prototype via `references/forge/` (stdio, minimal tools)
3. Test with Claude Desktop or the target client
4. If the interface works → full `references/architect/` checklist
5. Phase 2 production build via `references/forge/`
6. Deploy and distribute

### Path B: Specification to Forge

1. Run `references/architect/` specification checklist
2. Run `references/forge/` scaffold generation
3. Implement tool handlers
4. Test, package, deploy

### Path C: Understand MCP First

1. [mcp-ecosystem-overview.md](references/mcp-ecosystem-overview.md)
2. SDK reference: [Node.js](references/sdk-reference-nodejs.md) or [Python](references/sdk-reference-python.md)
3. [transport-guide.md](references/transport-guide.md)
4. [worked-example-github-status.md](references/worked-example-github-status.md)
5. Then Path A

## Reference Guide

| Task | File |
|---|---|
| Coordinate phases | this file + `references/phase-routing-logic.md` |
| Agent workflows | `references/agent-playbook.claude-code.md` |
| Ecosystem / protocol | `references/mcp-ecosystem-overview.md` |
| TypeScript SDK | `references/sdk-reference-nodejs.md` |
| Python SDK | `references/sdk-reference-python.md` |
| Transports | `references/transport-guide.md` |
| Security checklist | `references/security-checklist.md` |
| Discovery | `references/discovery-mechanisms.md` |
| Virtual MCP architecture | `references/virtual-mcp-architecture.md` |
| Spec checklist, manifests, ADRs | `references/architect/` |
| Scaffolds, tests, Docker, CI, virtual MCP impl | `references/forge/` |

## Related Skills

| Skill | When to Invoke |
|---|---|
| **ai-templates** | Packaging an MCP server as a sellable product |
| **user-experience-engineer** | Landing page or docs site |
| **seo-guru** | Registry listing discoverability |
| **skill-engineer** | Claude skill that *selects existing* MCP tools — does not author servers |
| **api-designer** | REST/GraphQL/gRPC contracts — not MCP tool surfaces |
| **plugin-architect** | Generic host/plugin systems — not MCP protocol servers |
| **agent-architect** | Agent design that *consumes* MCP tools |

## Bundled Resources

### Coordinator references

- [agent-playbook.claude-code.md](references/agent-playbook.claude-code.md)
- [phase-routing-logic.md](references/phase-routing-logic.md)
- [mcp-ecosystem-overview.md](references/mcp-ecosystem-overview.md)
- [sdk-reference-nodejs.md](references/sdk-reference-nodejs.md)
- [sdk-reference-python.md](references/sdk-reference-python.md)
- [transport-guide.md](references/transport-guide.md)
- [security-checklist.md](references/security-checklist.md)
- [discovery-mechanisms.md](references/discovery-mechanisms.md)
- [virtual-mcp-architecture.md](references/virtual-mcp-architecture.md)
- [worked-example-github-status.md](references/worked-example-github-status.md)
- [worked-example-virtual-mcp.md](references/worked-example-virtual-mcp.md)
- [architect/](references/architect/) — specification, manifests, auth, threat models
- [forge/](references/forge/) — scaffolds, tests, Docker, CI, virtual MCP implementation

### Assets

- [mcp-server-brief-worksheet.md](assets/mcp-server-brief-worksheet.md)
- [project-tracker.md](assets/project-tracker.md)
- [architect-project-tracker.md](assets/architect-project-tracker.md)
- [spec-document-template.md](assets/spec-document-template.md)
- [tool-manifest-template.md](assets/tool-manifest-template.md)
- [adr-template.md](assets/adr-template.md)
- [security-threat-model-worksheet.md](assets/security-threat-model-worksheet.md)
- [forge-project-tracker.md](assets/forge-project-tracker.md)
- [scaffold-config.yaml](assets/scaffold-config.yaml)
- [self-audit-prompt-template.md](assets/self-audit-prompt-template.md)
- [version-contract-template.md](assets/version-contract-template.md)
