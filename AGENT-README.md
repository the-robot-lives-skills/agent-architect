# AGENT-README

> Orientation for AI coding agents working in this repo. Human docs: README.md.

## Type

markdown

## Purpose

The Noizu portfolio's shared skill pack for Claude Code, Codex, and Grok — self-contained executable knowledge modules (monetization, engineering, design, security, knowledge management, Cloudflare, AI agent development), invoked as `/skill-name`.

## Stack

Markdown skill files organized under `skills/<category>/<skill>/`; YAML catalogs (`catalog.yaml`, `categories.yaml`, `tags.yaml`) with a dependency-free Python coverage validator.

## Dev mode

```bash
python3 scripts/check-catalog.py   # validate catalog coverage (dependency-free)
```

No build or runtime — skills are consumed by the agent harnesses directly.

## Ports / URLs

- none (library/CLI)

## Tests

```bash
none configured
```

## Gotchas

- The pack is symlinked into `~/.claude/skills` and consumed agent-wide across the monorepo — catalog changes affect every agent.
- Skills reference each other but never require each other; keep each skill self-contained.
