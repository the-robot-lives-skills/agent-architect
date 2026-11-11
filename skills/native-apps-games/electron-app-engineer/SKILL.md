---
name: electron-app-engineer
description: >-
  Design, build, and ship production Electron desktop apps (React + TypeScript via
  electron-vite): desktop UX, typed IPC, hardening, signing, notarization,
  auto-update, and CI release on macOS, Windows, and Linux. Use this skill when the
  user wants to build a cross-platform desktop app, turn a web app into a desktop
  app, design windows/tray/menus, harden Electron security, or set up signing and
  auto-updates — even if they don't say "Electron." Also trigger on electron-vite,
  contextBridge, preload, electron-builder, electron-updater, or notarize. NOT for
  native Swift/Kotlin apps, TUIs, web-only SPA/Next.js, MCP servers, plugin systems, or Electron test-suite implementation (sdet-engineer owns that).
extended_description: >
  Design, build, and ship production Electron desktop applications with React and
  TypeScript via electron-vite, from app brief through signed, auto-updating
  releases on macOS, Windows, and Linux. Use this skill when the user wants to
  "wrap my website as an app", build a "desktop version of our dashboard", create
  a tray or menu-bar utility on Windows/Linux, ship an offline-first desktop app,
  run a kiosk-mode display, register deep links or protocol handlers, enforce a
  single-instance lock, store tokens with safeStorage, flip Electron fuses,
  configure ASAR packaging and integrity, build NSIS/MSI/AppImage/deb/rpm
  installers, enable delta updates or a staged rollout, add crash reporting, sign
  with an EV cert or Azure Trusted Signing, or add desktop SSO with OIDC/PKCE —
  even if they don't say "Electron" or "desktop." Also trigger when users mention
  electron-vite, contextBridge, preload scripts, electron-builder,
  electron-updater, notarize/notarization, BrowserWindow, Tray, ipcMain,
  ipcRenderer, or webPreferences hardening.
ch-description: >-
  使用 React + TypeScript（透過 electron-vite）設計、建構並交付可上線的 Electron
  桌面應用程式：桌面 UX、型別化 IPC、安全強化、簽署、公證、自動更新，以及
  macOS、Windows 與 Linux 上的 CI 發佈。當使用者想打造跨平台桌面應用、將 Web
  應用轉為桌面應用、設計視窗/系統匣/選單、強化 Electron 安全性，或設定簽署與
  自動更新時，使用此技能——即使他們沒提到「Electron」。亦適用於提及
  electron-vite、contextBridge、preload、electron-builder、electron-updater
  或 notarize 的情境。不適用於原生 Swift/Kotlin 應用、TUI、純 Web
  SPA/Next.js、MCP 伺服器或外掛系統。
---

# Electron App Engineer

Design, build, and ship production Electron desktop apps — desktop UX, typed IPC, hardening, and signed auto-updating releases on macOS, Windows, and Linux.

## Version Currency (Electron, verified 2026-11-11)

The core patterns in this skill — the process model, contextBridge/preload isolation, electron-vite project layout, electron-builder packaging, electron-updater feeds — are stable across Electron majors. Electron ships a new major roughly every 8 weeks, tracking Chromium; version-sensitive claims here were verified against the official Electron docs as of 2026-11-11. Re-check these deltas whenever you adopt a new major:

- **Security defaults** — `sandbox`, `contextIsolation`, and `nodeIntegration` defaults, plus new items in the official Electron security checklist.
- **Fuses API** — `@electron/fuses` fuse names and semantics (RunAsNode, cookie encryption, ASAR integrity validation) evolve between versions.
- **Builder notarization config** — electron-builder's macOS signing and `notarize` options (notarytool credential shape) change between builder majors.
- **Updater mechanics** — electron-updater channel and staged-rollout behavior, differential (delta) update support, and feed metadata format.

## Overview

Electron bundles Chromium and Node.js into one distributable app, which makes it the fastest route from web skills to a real cross-platform desktop product — and the fastest route to shipping a browser tab with a title bar if you stop there. This skill covers the complete lifecycle: desktop UX design, main/preload/renderer architecture with typed IPC, security hardening, testing strategy, per-OS packaging and signing, notarization, auto-update, and CI release. The opinionated default stack is React + TypeScript via electron-vite; adapting to Lit or another renderer stack is a documented variation, not a rewrite.

The hard parts of Electron are not the web UI. They are the process boundary (what the renderer is allowed to do), desktop conventions (menus, shortcuts, windows, tray), and the signed/updated distribution pipeline that turns a build into a product. This skill treats those as one engineering problem, owned end to end.

**Core Purpose:**
- **Design desktop-native UX** — window topology, tray/menu-bar utilities, native menus, shortcuts, information density, dark mode
- **Architect the process boundary** — main/preload/renderer split with typed, runtime-validated IPC contracts
- **Harden by default** — secure webPreferences, CSP, fuses, navigation guards, safeStorage, system-browser SSO
- **Package and sign for every OS** — electron-builder targets, Developer ID + notarization, Windows certs/Trusted Signing, Linux formats
- **Ship updates safely** — electron-updater feeds, channels, staged rollout, rollback
- **Release through CI** — cross-platform build matrices, secret-name-only hygiene, release-readiness gates

## Core Philosophy

1. **Desktop feel is a feature** — Users expect native menus, keyboard shortcuts, right-click context menus, resizable multi-window layouts, and information-dense screens. A website stretched into a frame is not a desktop app; budget explicit work for per-OS conventions before adding custom chrome.

2. **The process boundary IS the security model** — The main process is trusted Node.js; every renderer is untrusted web content, even when you wrote it. `contextIsolation: true`, `nodeIntegration: false`, sandbox on. Every renderer capability crosses the boundary through a typed, validated contextBridge allowlist — nothing else.

3. **Typed IPC or nothing** — One shared contract module imported by main and preload, runtime validation on both sides of every channel. Stringly-typed `ipcRenderer.send("do-thing", payload)` is both a vulnerability and a maintenance trap; treat the IPC surface like a public API.

4. **Distribution decided before packaging** — Store vs direct distribution changes sandboxing, signing identity, update mechanism, and sometimes architecture. Decide the channel before writing builder config, not after the first rejected upload.

5. **Verify version-sensitive claims** — Electron majors land ~8-weekly. Check security defaults, fuses, builder notarization options, and updater mechanics against the official docs for the version you ship — including claims made by this skill.

## When to Use This Skill

- **Building a new cross-platform desktop app** — full lifecycle from brief to signed release
- **Turning a web app into a desktop app** — wrapping an existing SPA/dashboard with real desktop integration, not just a frame
- **Designing windows, tray, and menus** — window topology, menu-bar/tray utilities, native menus and shortcuts
- **Hardening an existing Electron app** — webPreferences audit, CSP, fuses, navigation guards, IPC review
- **Adding desktop SSO** — system-browser OIDC loopback PKCE, safeStorage token handling
- **Setting up signing and notarization** — macOS Developer ID + notarytool, Windows EV/Trusted Signing, Linux packages
- **Adding auto-update** — electron-updater feeds, channels, staged rollout, rollback
- **Building the CI release pipeline** — GitHub Actions matrix builds, artifact publishing, release gates
- **Chasing platform-specific bugs** — macOS/Windows/Linux quirks in windows, tray, installers, or updates

> For wireframes, design systems, and screen-state matrices, see **user-experience-engineer** — this skill consumes its specs and owns the desktop shell.
> For WCAG 2.2 depth beyond the desktop pass, see **web-accessibility**.
> For React/Next.js depth inside the renderer, see **react-engineer**.
> For a Lit/web-components renderer instead of React, see **lit-dev** (adaptation note in `references/foundations/electron-vite-project.md`).
> For native macOS apps (SwiftUI/Xcode/Sparkle), see **osx-design-and-develop** — choose it over Electron when the app is Mac-only and platform-native.
> For test automation (Playwright `_electron`, suites, fixtures), see **sdet-engineer** — this skill sets strategy and gates, sdet owns automation.
> For CI pipeline speed (caching, parallelism), see **devops-engineer** — this skill owns release correctness, devops owns wall-clock.
> For STRIDE/threat-model depth, see **threat-modeler** — this skill applies the Electron-specific checklist.
> For cross-cutting architecture judgment and decision records, see **principal-engineer**.

## The Electron Process Model

Every architectural and security decision in this skill follows from this picture. The renderer is a web page; the main process is the operating-system-capable backend; the preload is the only bridge.

```
 Main process (Node.js)                          TRUSTED
   app/window lifecycle · menus · tray · fs · net · safeStorage
        ▲                        │
        │ ipcMain.handle         │ webContents.send
        │ (validate input)       │ (typed events only)
        │                        ▼
 Preload (isolated world)                        BRIDGE
   contextBridge.exposeInMainWorld("api", allowlist)
        ▲
        │ window.api.* — the ONLY renderer capability surface
        │
 Renderer (Chromium + React)                     UNTRUSTED
   contextIsolation: true · nodeIntegration: false · sandbox: true
```

Secure defaults for every `BrowserWindow` — deviate only with a written justification:

| Setting | Value | Why |
|---------|-------|-----|
| `contextIsolation` | `true` | Preload and renderer run in separate JavaScript worlds |
| `nodeIntegration` | `false` | Renderer is web content, never Node.js |
| `sandbox` | `true` | OS-level renderer sandbox; the default since Electron 20 |
| `webSecurity` | `true` | Never disable to "fix" CORS — fix the server or proxy in main |
| `allowRunningInsecureContent` | `false` | No mixed content, ever |

Layer on: a strict Content-Security-Policy, navigation guards (`will-navigate` + `setWindowOpenHandler` deny-by-default), fuses flipped at package time, and ASAR integrity where supported. The typed IPC skeleton that every scaffold starts from:

```ts
// src/shared/ipc.ts — one contract, imported by main AND preload
export interface AppApi {
  listNotes(): Promise<Note[]>;
  saveNote(draft: NoteDraft): Promise<Note>;
}

// src/preload/index.ts — the allowlist; validate at the boundary
contextBridge.exposeInMainWorld("api", {
  listNotes: () => ipcRenderer.invoke("notes:list"),
  saveNote: (draft: unknown) =>
    ipcRenderer.invoke("notes:save", NoteDraftSchema.parse(draft)),
} satisfies AppApi);
// main re-validates every payload — the renderer is untrusted even when you wrote it
```

## Skill Map

| Area | Directory | Covers |
|------|-----------|--------|
| Foundations | `references/foundations/` | Process mental model for web devs; electron-vite project layout, React+TS default, Lit adaptation |
| Architecture | `references/architecture/` | Typed IPC contracts and validation; main/preload/renderer structure, state, window topology |
| UX | `references/ux/` | Desktop patterns (windows, tray, menus, shortcuts, density); desktop accessibility pass |
| Security | `references/security/` | Hardening checklist, fuses, CSP, navigation guards; safeStorage and OIDC loopback PKCE |
| Platform | `references/platform/` | macOS/Windows/Linux quirks: title bars, tray, installers, paths, permissions |
| Lifecycle | `references/lifecycle/` | Testing strategy; packaging/signing/notarization; auto-update; CI release |
| Worked example | `references/worked-example-session-console.md` | End-to-end session console app: brief → scaffold → harden → signed release |

## Workflow Overview

Five workflows, each with a full agent-executable version (triggers, steps, output templates) in the playbook.

| Workflow | Trigger shape | Primary outputs |
|----------|--------------|-----------------|
| 1. new-app-scaffold | "Build a desktop app that…" / "Turn [web app] into a desktop app" | Buildable repo + architecture decision record |
| 2. desktop-ux-implementation | "Design the windows/tray/menus for…" / "Make it feel native on…" | UX spec + shell code + verification checklist |
| 3. security-hardening-and-auth | "Harden my Electron app" / "Add SSO" / "Audit our IPC" | Hardening report + auth implementation |
| 4. test-and-qa-strategy | "Set up testing for my Electron app" / "What must pass before release?" | Strategy doc + sdet handoff brief + gate list |
| 5. sign-release-pipeline | "Set up signing and notarization" / "Ship v[X] with auto-update" | Builder config + CI workflow + signed-release runbook |

The lifecycle lanes these workflows feed — each lane has a gate before the next:

```
 design ──▶ build ──▶ test ──▶ sign/notarize ──▶ publish ──▶ update
 UX spec    electron-  pyramid   per-OS identity   feed +      electron-
 + ADR      vite       + gates   + notarytool      channels    updater
            dev loop   (sdet)    (builder)         (CI)        (staged)
```

## Quick Start Guides

### Path 1: New app from scratch
1. Capture the brief with [assets/app-brief-worksheet.md](assets/app-brief-worksheet.md) — purpose, platforms, window topology, distribution channel, auth needs
2. Scaffold electron-vite (react-ts template) per [references/foundations/electron-vite-project.md](references/foundations/electron-vite-project.md)
3. Apply the secure webPreferences defaults and typed IPC skeleton above; decide structure via [references/architecture/app-architecture.md](references/architecture/app-architecture.md)
4. Wire platform basics: native menus, single-instance lock, protocol handler ([references/platform/platform-quirks.md](references/platform/platform-quirks.md))
5. Verify the dev loop: `npm run dev` launches, HMR works, IPC round-trips, `npm run build` produces a packaged app

### Path 2: Harden an existing app
1. Inventory every `BrowserWindow`/`webContents` creation site and every IPC channel — [references/security/hardening-and-auth.md](references/security/hardening-and-auth.md)
2. Apply the checklist: webPreferences, CSP, navigation guards, fuses, ASAR integrity
3. Audit IPC against [references/architecture/ipc-contracts.md](references/architecture/ipc-contracts.md) — typed contracts, runtime validation, no generic passthrough channels
4. Move secrets to safeStorage/OS credential store; add system-browser OIDC PKCE if the app signs in
5. Verify against the official Electron security checklist for your version; record results in a hardening report

### Path 3: Ship a release
1. Confirm distribution channel (store vs direct) — it changes everything downstream
2. Configure electron-builder per-OS targets per [references/lifecycle/packaging-and-signing.md](references/lifecycle/packaging-and-signing.md)
3. Set up signing: macOS Developer ID + notarytool; Windows cert or Azure Trusted Signing; Linux packages
4. Wire electron-updater feed, channels, and staged rollout per [references/lifecycle/auto-update.md](references/lifecycle/auto-update.md)
5. Build the CI matrix per [references/lifecycle/ci-release.md](references/lifecycle/ci-release.md) — secrets referenced by NAME only
6. Gate on [assets/release-readiness-checklist.md](assets/release-readiness-checklist.md), then dry-run the release end to end

## Reference Guide

| Task | Read |
|------|------|
| Understand the process model coming from web dev | `references/foundations/electron-mental-model.md` |
| Scaffold a project / adapt to Lit or another stack | `references/foundations/electron-vite-project.md` |
| Design or audit IPC channels | `references/architecture/ipc-contracts.md` |
| Structure main/preload/renderer, state, windows | `references/architecture/app-architecture.md` |
| Design windows, tray, menus, shortcuts | `references/ux/desktop-ux-patterns.md` |
| Run the desktop accessibility pass | `references/ux/desktop-accessibility.md` |
| Harden security / implement desktop SSO | `references/security/hardening-and-auth.md` |
| Debug per-OS behavior (titlebar, tray, paths) | `references/platform/platform-quirks.md` |
| Plan testing and release gates | `references/lifecycle/testing-strategy.md` |
| Package, sign, notarize | `references/lifecycle/packaging-and-signing.md` |
| Add auto-update, channels, staged rollout | `references/lifecycle/auto-update.md` |
| Build the CI release pipeline | `references/lifecycle/ci-release.md` |
| See the full lifecycle worked end to end | `references/worked-example-session-console.md` |
| Capture requirements at intake | `assets/app-brief-worksheet.md` |
| Gate a release | `assets/release-readiness-checklist.md` |
| Track skill build phases and quality audits | `assets/project-tracker.md` |
| Execute a workflow as an agent | `references/agent-playbook.claude-code.md` |
| Check the skill's I/O contract | `references/INTRODUCTION.md` |

All reference paths are relative to the skill root.

## Related Skills

- **user-experience-engineer** — Wireframes, design systems, screen-state matrices; feeds this skill's UX specs
- **web-accessibility** — WCAG 2.2 depth beyond the desktop keyboard/screen-reader pass
- **react-engineer** — React/Next.js depth inside the renderer process
- **lit-dev** — Lit 3 renderer alternative; tobor-kit components in Electron
- **osx-design-and-develop** — Native SwiftUI macOS apps; the right choice when the app is Mac-only
- **sdet-engineer** — Owns Electron test automation (Playwright `_electron`), suites, and fixtures
- **devops-engineer** — Owns CI pipeline speed: caching, parallelism, wall-clock optimization
- **threat-modeler** — STRIDE/PASTA depth behind the Electron hardening checklist
- **principal-engineer** — Cross-cutting architecture judgment and decision records

## Bundled Resources

### References

**Contract and execution:**
- [INTRODUCTION.md](references/INTRODUCTION.md) — Consumer contract: inputs, outputs, conventions, reading order
- [agent-playbook.claude-code.md](references/agent-playbook.claude-code.md) — Agent-executable layer: role definition, 5 workflows with triggers, steps, and output templates

**Foundations:**
- [electron-mental-model.md](references/foundations/electron-mental-model.md) — Processes, worlds, and the trust boundary, mapped from web mental models
- [electron-vite-project.md](references/foundations/electron-vite-project.md) — electron-vite + React + TypeScript layout, dev loop, build config; Lit/other-stack adaptation note

**Architecture:**
- [ipc-contracts.md](references/architecture/ipc-contracts.md) — Typed shared contracts, runtime validation, channel design, event patterns
- [app-architecture.md](references/architecture/app-architecture.md) — Main/preload/renderer structure, state ownership, window topology decisions

**UX:**
- [desktop-ux-patterns.md](references/ux/desktop-ux-patterns.md) — Windows, tray/menu-bar, native menus, shortcuts, density, dark mode
- [desktop-accessibility.md](references/ux/desktop-accessibility.md) — Keyboard navigation, focus, screen readers, reduced motion on desktop

**Security:**
- [hardening-and-auth.md](references/security/hardening-and-auth.md) — webPreferences, CSP, fuses, navigation guards, safeStorage, OIDC loopback PKCE

**Platform:**
- [platform-quirks.md](references/platform/platform-quirks.md) — macOS/Windows/Linux differences: title bars, tray, installers, paths, permissions

**Lifecycle:**
- [testing-strategy.md](references/lifecycle/testing-strategy.md) — Test pyramid for main/preload/renderer, IPC contract tests, release gates
- [packaging-and-signing.md](references/lifecycle/packaging-and-signing.md) — electron-builder targets, Developer ID + notarization, Windows signing, Linux formats
- [auto-update.md](references/lifecycle/auto-update.md) — electron-updater feeds, channels, staged rollout, delta updates, rollback
- [ci-release.md](references/lifecycle/ci-release.md) — GitHub Actions matrix, secret-name-only hygiene, artifact publishing

**Worked example:**
- [worked-example-session-console.md](references/worked-example-session-console.md) — Full lifecycle: session console app from brief to signed, auto-updating release

### Assets

- [app-brief-worksheet.md](assets/app-brief-worksheet.md) — Intake form: purpose, platforms, window topology, distribution, auth
- [release-readiness-checklist.md](assets/release-readiness-checklist.md) — Go/no-go gate before any release
- [project-tracker.md](assets/project-tracker.md) — Skill build tracker: phases, 22-file inventory, quality audit log, decisions

### Eval

- [eval.yaml](eval/eval.yaml) — Eval suite config: trigger precision, domain coverage, output quality, safety boundary, with pass thresholds
- [basic-invocation.yaml](eval/scenarios/basic-invocation.yaml) — Activation scenario: cross-platform work-session dashboard app, brief → scaffold → shell → release plan
- [trigger-precision.yaml](eval/exams/multiple-choice/trigger-precision.yaml) — 10-question multiple-choice exam: 5 should-match triggers + 5 should-not-match requests routed to sibling skills