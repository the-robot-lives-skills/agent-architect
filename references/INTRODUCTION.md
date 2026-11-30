---
name: electron-app-engineer
version: "1.0"
compatible_with:
  - claude-code
  - codex
  - grok
last_updated: 2026-11-11
---

# INTRODUCTION — electron-app-engineer

## Summary

Takes an Electron desktop app from brief to signed, auto-updating release on macOS, Windows, and Linux. Covers desktop UX (windows, tray, menus), main/preload/renderer architecture with typed validated IPC, security hardening and desktop SSO, testing strategy, packaging/signing/notarization, and CI release. The opinionated default stack is React + TypeScript via electron-vite, with a documented adaptation path for Lit and other renderer stacks. Intended for an agent or engineer building a new desktop app, desktop-ifying a web app, or auditing and shipping an existing one. Test automation hands off to sdet-engineer; pipeline speed to devops-engineer.

## Input Contract

```yaml
inputs:
  arguments:
    - name: app-brief
      type: freeform
      required: false
      description: "What the app does, for whom, window topology, offline needs. Ambiguity triggers the intake worksheet, not guessing."
      example: "a tray utility that tails build logs and notifies on failure"
    - name: target-platforms
      type: choice
      required: false
      description: "macos | windows | linux, any combination; default all three."
      example: "macos + windows"
    - name: distribution-channel
      type: choice
      required: false
      description: "direct (notarized download) | store (Mac App Store / Microsoft Store) | internal. Decided before packaging."
      example: "direct"
    - name: auth-needs
      type: freeform
      required: false
      description: "Sign-in requirements: none, OIDC provider, token storage constraints."
      example: "SSO via our Authentik OIDC, tokens must survive restarts"
    - name: existing-repo
      type: file-path
      required: false
      description: "Existing Electron or web repo to harden, extend, or desktop-ify."
      example: "~/Work/acme/dashboard"

  file_conventions:
    - pattern: "assets/app-brief-worksheet.md (filled copy in project)"
      format: markdown
      description: "Intake worksheet capturing purpose, platforms, topology, distribution, auth."
      schema: "assets/app-brief-worksheet.md"
      example: "purpose: tray CI-log tailer; platforms: macos+windows; channel: direct"
    - pattern: "electron-builder.{yml,json} | package.json#build"
      format: yaml
      description: "electron-builder config: appId, per-OS targets, signing, publish feed."
      schema: "references/lifecycle/packaging-and-signing.md"
      example: "appId: com.acme.logs; mac: {target: [dmg, zip]}; win: {target: nsis}"
    - pattern: ".github/workflows/release.yml"
      format: yaml
      description: "CI release matrix; secrets referenced by NAME only, never values."
      schema: "references/lifecycle/ci-release.md"
      example: "jobs: release: strategy: matrix: os: [macos-latest, windows-latest, ubuntu-latest]"

  context_expectations:
    - "Node.js LTS + npm/pnpm available; a git repo (or a directory to scaffold into)."
    - "For signing/release: CI secret NAMES and cert access arranged by the owner; this skill never prints secret values."
    - "macOS signing/notarization requires a macOS runner; Windows signing requires a Windows runner or Trusted Signing."
```

## Output Contract

```yaml
outputs:
  artifacts:
    - name: "Scaffolded repo"
      path: "<project-root>/ (src/main, src/preload, src/renderer, src/shared)"
      format: directory-tree
      description: "Buildable electron-vite React+TS app: secure webPreferences, typed IPC skeleton, menus, single-instance, protocol handler."
      example: |
        src/main/index.ts  src/preload/index.ts
        src/shared/ipc.ts  src/renderer/App.tsx
    - name: "UX spec"
      path: "docs/ux-spec.md"
      format: markdown
      description: "Window topology, state matrix, per-OS shell decisions, keyboard map."
    - name: "Hardening report"
      path: "docs/hardening-report.md"
      format: markdown
      description: "Checklist results with file:line evidence, fuses/CSP/navigation-guard status, residual risks."
    - name: "Release pipeline config"
      path: "electron-builder.yml + .github/workflows/release.yml"
      format: yaml
      description: "Per-OS targets, signing/notarization, updater feed, CI matrix with secret names only."
    - name: "Runbooks"
      path: "docs/runbooks/release.md"
      format: markdown
      description: "Signed-release procedure: dry run, gate checklist, rollout, rollback."

  side_effects:
    - "Runs npm install and electron-vite dev/build locally; may launch the app to verify the dev loop."
    - "No git commits/pushes unless asked; no secret values in logs or output; CI secrets referenced by name."

  handoff:
    - skill: sdet-engineer
      artifact: "Testing strategy + handoff brief"
      description: "Implements Playwright _electron automation, suites, and fixtures."
    - skill: devops-engineer
      artifact: "Release pipeline config"
      description: "Optimizes CI wall-clock: caching, parallelism, matrix tuning."
    - skill: user-experience-engineer
      artifact: "UX spec"
      description: "Wireframes, design-system depth, and screen-state refinement."
```

## Conventions

```yaml
conventions:
  naming:
    - "Reference files kebab-case, one topic per file; IPC channels namespaced domain:action (notes:save)."
    - "Source split: src/main, src/preload, src/renderer, src/shared (contracts live in shared)."
  structure:
    - "One shared IPC contract module imported by main and preload; runtime validation on both sides."
    - "Architecture and distribution decisions recorded as ADRs before scaffolding or packaging."
  anti_patterns:
    - "Never nodeIntegration: true, sandbox: false, or webSecurity: false to 'fix' a web problem."
    - "No stringly-typed or generic passthrough IPC channels; no secrets in renderer storage or logs."
    - "No unsigned/un-notarized macOS builds; no store-vs-direct guess — ask first."
  prerequisites:
    - "A brief or existing repo; distribution channel answered (or asked) before packaging work."
```

## Reading Order

| Priority | File | When to Read |
|----------|------|-------------|
| 1 | `INTRODUCTION.md` | Before any interaction (this file) |
| 2 | `../SKILL.md` | Always — philosophy, process model, quick starts, routing |
| 3 | `agent-playbook.claude-code.md` | When executing a workflow (triggers, steps, output templates) |
| 4 | `foundations/` then the domain subdir for the task | During execution — architecture, ux, security, platform, lifecycle |
| 5 | `worked-example-session-console.md` | When you need the full lifecycle demonstrated end to end |

## Quick Examples

- `/electron-app-engineer build a desktop app that tails our CI logs from the tray`
- `/electron-app-engineer harden ~/Work/acme/dashboard and add SSO` (existing-repo path)
- `/electron-app-engineer set up signing, notarization, and auto-update for macos + windows, direct distribution`