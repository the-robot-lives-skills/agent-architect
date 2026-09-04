# CLAUDE.md — skills

A collection of skills for Claude Code, Codex, and Grok — executable knowledge modules for monetization, engineering, design, security, knowledge management, Cloudflare, and AI agent development.

Monorepo path: `Portfolio/skills` (trl-infra). Monorepo ops → `../../CLAUDE.md`.

## Universal Rules

- **Trinity Protocol REQUIRED**: each response = Orientation → Friction → Response. Full text: monorepo `protocols/the-trinity-protocol.md`.
- **No shell in main thread** — delegate to taskers; summarize, never dump raw output.
- **Worktrees**: all work on worktrees; `epic.<group>` consolidation branches off `develop` for integration testing; squash-PR provenance into epics.

## Branch & PR Policy

- Submodules sit on **`develop`** — keep your checkout on `develop`.
- All PRs target **`develop`** (feature/bug/task branches fork from `develop`).
- **`main` is CI/CD-only**: CI/CD automation performs all merges into `main` (release path). Never merge to or push `main` by hand.
