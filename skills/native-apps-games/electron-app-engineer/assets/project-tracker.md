# Electron App Engineer — Project Tracker

Skill-build tracker for `electron-app-engineer` (contract shape per skill-engineer `scaffold-specification.md`). For tracking an actual Electron app project, use `app-brief-worksheet.md` + `release-readiness-checklist.md` instead.

## Skill Metadata

- **Name**: electron-app-engineer
- **Domain**: native-apps-games
- **Target Date**: 2026-11-11
- **Status**: Validation (complete — gate passed 2026-11-11)

## Phase Checklist

| Phase | Status | Completed |
|-------|--------|-----------|
| Discovery | ☑ Done | 2026-11-11 — scope: full Electron lifecycle, cross-platform; sibling boundary map (osx/react/sdet/tui/mcp) |
| Architecture | ☑ Done | 2026-11-11 — one unified skill; references split foundations/architecture/ux/security/platform/lifecycle |
| Scaffold | ☑ Done | 2026-11-11 — SKILL.md + INTRODUCTION + playbook + 12 domain docs + worked example |
| Content | ☑ Done | 2026-11-11 — assets (worksheet, readiness checklist, tracker) + eval suite (3 files) |
| Validation | ☑ Done | 2026-11-11 — full quality gate: checklist 65/65, rubric 8.80/10, trigger exam 10/10 |

## File Tracker

22 files. Line counts measured 2026-11-11.

| File | Status | Notes |
|------|--------|-------|
| SKILL.md | ☑ | 286 lines; 11 required sections in order; 2 ASCII diagrams + typed IPC skeleton |
| references/INTRODUCTION.md | ☑ | 148 lines (<150 contract); I/O contract, conventions, reading order |
| references/agent-playbook.claude-code.md | ☑ | 563 lines; 7-field role; 5 workflows × Trigger/Steps/Output Template |
| references/foundations/electron-mental-model.md | ☑ | 154 lines; process model, web→desktop map, honest Electron-vs-alternatives table |
| references/foundations/electron-vite-project.md | ☑ | 295 lines; scaffold, config, env, dev loop, Lit adaptation |
| references/architecture/app-architecture.md | ☑ | 213 lines; service layer, window topology, persistence, perf budgets |
| references/architecture/ipc-contracts.md | ☑ | 243 lines; typed contracts, envelopes, sender validation, serialization |
| references/ux/desktop-ux-patterns.md | ☑ | 186 lines; chrome, menus, tray, notifications, density |
| references/ux/desktop-accessibility.md | ☑ | 161 lines; AT, focus, scaling, reduced motion, forced colors |
| references/security/hardening-and-auth.md | ☑ | 376 lines; 12-section hardening + RFC 8252 OIDC + Authentik |
| references/platform/platform-quirks.md | ☑ | 212 lines; per-OS paths, prompts, Wayland, trust gates, lifecycle |
| references/lifecycle/testing-strategy.md | ☑ | 127 lines; pyramid, risk placement, gates, sdet handoff template |
| references/lifecycle/packaging-and-signing.md | ☑ | 197 lines; builder v26 targets, notarization, Windows signing, store-vs-direct |
| references/lifecycle/auto-update.md | ☑ | 154 lines; electron-updater feeds, channels, staging, rollback |
| references/lifecycle/ci-release.md | ☑ | 184 lines; 3-OS matrix, secret names, feed gates, promotion |
| references/worked-example-session-console.md | ☑ | 451 lines; Session Console brief → signed release, end to end |
| assets/app-brief-worksheet.md | ☑ | 206 lines; 13-section intake; distribution ASK gate; public-client sign-off gate |
| assets/release-readiness-checklist.md | ☑ | 111 lines; 10 per-OS go/no-go gates with evidence + verdict table |
| assets/project-tracker.md | ☑ | 115 lines; this file — skill-build contract shape |
| eval/eval.yaml | ☑ | 18 lines; 4 dimensions + thresholds (osx format) |
| eval/scenarios/basic-invocation.yaml | ☑ | 55 lines; work-session dashboard invocation, 4-action flow |
| eval/exams/multiple-choice/trigger-precision.yaml | ☑ | 252 lines; 10 questions (5 should-match + 5 should-not-match), 4 options each |

## Quality Audit Log

| Date | Checklist (/65) | Rubric weighted (/10) | Decision | Notes |
|------|-----------------|-----------------------|----------|-------|
| 2026-11-11 | 65/65 PASS | 8.80 | **Ship** | Full gate over all 22 files; trigger exam 10/10; structural pass; no criterion <5.0; target 8.5+ met |

### Checklist section scores (2026-11-11)

| Section | Score | Evidence |
|---------|-------|----------|
| 1. Structural Compliance | 23/23 | name==dir; YAML parses (SKILL.md, INTRODUCTION.md); zero org-short-prefix naming-drift grep matches after rename; 11 sections in order (Version Currency extra section matches osx precedent); no scripts/ (omitted per checklist — no scripts yet); no stubs |
| 2. Trigger Language Quality | 11/11 | 5/5 should-match + 5/5 should-not-match vs frontmatter description; full trigger formula; NOT-clauses for native Swift/Kotlin, TUI, web-only SPA/Next.js, MCP, plugin systems; description 8 lines |
| 3. Content Depth | 6/6 | SKILL.md standalone; 12 domain docs each own a distinct layer, version-verified 2026-11-11; tables throughout; ASCII process-model + lifecycle diagrams; worked example realistic end-to-end |
| 4. Cross-Reference Integrity | 5/5 | 125 internal links resolve (mechanical grep); all cross-skill file pointers verified to exist after 3 path corrections; advisory "see" phrasing only; no hard-dependency cycles; Related Skills descriptions accurate |
| 5. Agent Playbook Quality | 12/12 | role/persona/capabilities/operating_principles/constraints/inputs/outputs all present; 5 workflows, each with Trigger + YAML steps + Output Template; constraints enforceable (never-guess distribution, never unsigned mac, secret names only) |
| 6. Self-Containment | 4/4 | Functions with no other skill loaded; cross-refs advisory; house specifics (dc/Infisical, Authentik) contextualized with generic guidance; no session-state assumptions |
| 7. Final Validation | 4/4 | Playbook desk-checked against 3 scenarios (new tray app / harden existing / ship release) — coherent outputs; rubric 8.80 ≥ 7.0; self-bootstrap N/A (not skill-engineer); peer-review item desk-checked by author lane — independent peer pass recommended at merge |

### Rubric per-criterion (2026-11-11)

| # | Criterion | Weight | Score | Weighted | Evidence |
|---|-----------|--------|-------|----------|----------|
| 1 | Trigger Precision | 15% | 9 | 1.35 | 10/10 exam; explicit keywords + implicit triggers + 5 NOT-clauses. Docked 1: test-automation boundary (Playwright `_electron`) is implicit — resolved by sdet-engineer's explicit claim, not a NOT-clause here |
| 2 | Reference Depth | 20% | 9 | 1.80 | Every doc adds non-redundant depth; version baselines verified against official docs; testing-strategy deliberately thin (delegates automation by design) |
| 3 | Worked Example Quality | 20% | 8 | 1.60 | One exceptionally dense end-to-end example (Session Console) with decision points, house-policy gates, pitfalls table. 9–10 band requires multiple examples; only one exists |
| 4 | Structural Compliance | 15% | 9 | 1.35 | All 11 sections in order; canonical naming; playbook + tracker present. scripts/ absent per checklist authority (rubric's "scripts/ exists" line is stale — checklist says omit until there is a script) |
| 5 | Cross-Reference Accuracy | 10% | 9 | 0.90 | All links valid post-fix; advisory only; sibling names verified. 3 cross-skill pointers were wrong pre-fix (THREAT-MODEL.md, react INTRODUCTION.md, lit CONVENTIONS.md) — corrected mechanically |
| 6 | Self-Containment | 10% | 9 | 0.90 | Fully standalone; all handoffs advisory; no hard imports |
| 7 | Agent Playbook Quality | 10% | 9 | 0.90 | 5 workflows, detailed actionable YAML steps, sharp constraints, complete output templates |
| | **Weighted Total** | 100% | | **8.80** | ≥7.0 pass, ≥8.5 target met, no criterion <5.0 → **Ship** |

### Trigger test verdicts (vs frontmatter description, 2026-11-11)

| Scenario | Expected | Verdict |
|----------|----------|---------|
| scaffold an electron-vite React+TS app | match | MATCH (electron-vite keyword) |
| notarize my Electron mac build | match | MATCH (notarize keyword) |
| build a tray app for Windows/Linux | match | MATCH (windows/tray/menus use case, no "Electron" needed) |
| design contextBridge IPC for my desktop app | match | MATCH (contextBridge keyword) |
| set up electron-updater auto-update | match | MATCH (electron-updater keyword) |
| SwiftUI mac app | no-match → osx-design-and-develop | NO-MATCH (NOT native Swift) |
| Next.js dashboard | no-match → react-engineer | NO-MATCH (NOT web-only SPA/Next.js) |
| Playwright _electron test suite | no-match → sdet-engineer | NO-MATCH (capability scope: strategy/gates here, automation sdet; implicit boundary — see rubric note) |
| terminal dashboard | no-match → tui-engineer | NO-MATCH (NOT TUIs) |
| MCP server | no-match → mcp-engineer | NO-MATCH (NOT MCP servers) |

### Mechanical fixes applied this gate (2026-11-11)

1. SKILL.md Bundled Resources: 3 eval descriptions reconciled to the actual eval files (were inferred pre-authoring).
2. SKILL.md: project-tracker description corrected (Bundled Resources + Reference Guide row) — was "Electron project tracker", actual contract is the skill-build tracker.
3. electron-mental-model.md + ipc-contracts.md: threat-modeler pointer `references/THREAT-MODEL.md` → `references/stride-methodology.md` (file does not exist in threat-modeler).
4. electron-vite-project.md: react-engineer pointer `references/INTRODUCTION.md` → `SKILL.md` (no INTRODUCTION in react-engineer); lit-dev pointer `references/CONVENTIONS.md` → `references/noizu/noizu-tobor-kit.md` (no CONVENTIONS.md in lit-dev).
5. app-architecture.md: react-engineer pointer `references/INTRODUCTION.md` → `SKILL.md`.
6. worked-example-session-console.md: example Azure account/profile names carried the org short prefix (naming-drift grep defect) → renamed `therobotlives-signing`/`therobotlives-public` (placeholders; meaning unchanged).

## Decisions & Trade-offs

| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-11-11 | One unified skill (no electron-ux / electron-security / electron-release split) | Process boundary, desktop feel, and signed distribution are one engineering problem; splitting fragments the lifecycle gates and forces cross-skill hard dependencies |
| 2026-11-11 | React + TypeScript via electron-vite as the opinionated default | Team fit (web/TS) + maintained official scaffolder; Lit/other renderer stacks are a documented adaptation, not a rewrite |
| 2026-11-11 | Full lifecycle coverage (brief → signed auto-updating release) | Shipping is the hard part of desktop; a scaffold-only skill leaves the signing/notarization/update gap that kills desktop products |
| 2026-11-11 | Cross-platform (macOS/Windows/Linux) from day one | Per-OS conventions are product surface; single-OS thinking ships broken tray/DPI/Wayland behavior on the other two |
| 2026-11-11 | Session Console as the worked example | Real house app (tobor work-session dashboard) exercises every domain doc incl. the public-client OIDC sign-off gate — realistic, not contrived |
| 2026-11-11 | Landing via regular no-ff merge per the subtree carve-out | Preserves per-commit lane history in the skills repo; feature→epic legs remain squash per house merge matrix |