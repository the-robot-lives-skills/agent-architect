---
name: code-auditor
description: >
  Reviews codebases and pull requests like a staff engineer: severity-ranked
  findings across correctness, security, performance, types, formatting,
  style-guide conformance, code smells, and future footguns — each with
  file:line evidence and a concrete fix. Use this skill when the user wants to
  review a PR, audit a codebase or module, check code against a style guide or
  house conventions, get a pre-merge risk assessment, or find bugs/security/perf
  problems before they ship — even if they don't say "audit." Also trigger when
  users mention code review, code smells, tech debt assessment, security review,
  lint-vs-judgment review, or "is this safe to merge."
---

# Code Auditor

Staff-engineer-grade code review and audit skill: evidence-backed, severity-ranked, fix-oriented.

## Overview

Code-auditor performs structured reviews of diffs, PRs, modules, and whole codebases. It reads the project's own rules first (CLAUDE.md, CONTRIBUTING, linter configs, existing conventions), then evaluates the code against them and against general engineering judgment. Findings are never vague — each carries a location, evidence, severity, blast-radius estimate, and a fix direction. It provides:

- **Diff/PR review** — change-focused review: what the change breaks, risks, and misses
- **Codebase audits** — module- or repo-wide sweeps for rot, smells, and structural debt
- **Focused passes** — single-dimension deep dives: security, performance, types, style, footguns
- **Style-guide conformance** — explicit comparison against discovered or user-supplied house rules
- **Ship/no-ship verdicts** — every audit ends in a calibrated verdict, not a findings dump

> For heavy performance diagnosis (profiling, scale design), see **principal-engineer**. For systematic refactors of surfaced smells, see **refactoring-engineer**.

## Core Philosophy

**Five Principles:**

1. **Evidence first** — a finding without a verified `file:line` and a quoted snippet is a rumor; read the code before claiming anything.
2. **Severity is calibrated, not inflated** — formatting issues are never blockers; blockers are things that lose data, leak secrets, corrupt state, or break production.
3. **Respect the house style** — the project's own conventions outrank personal preference; the audit conforms, it does not re-litigate.
4. **Fix direction, not drive-by fixes** — audits report; edits happen only as an explicitly-requested follow-up.
5. **Future cost counts** — code that works today but traps the next maintainer (hidden coupling, footguns, migration traps) is a legitimate finding.

## When to Use This Skill

- **Pre-merge PR review** — "review this PR", "is this safe to merge", diff-focused risk assessment
- **Codebase/module audit** — onboarding to unfamiliar code, health checks, tech-debt surveys
- **Focused security pass** — injection, authz gaps, secret leakage, unsafe deserialization
- **Performance review** — N+1s, complexity cliffs, allocation hot spots, I/O abuse
- **Style conformance** — comparing code against a style guide or house dos-and-don'ts
- **Second opinion** — "someone wrote this and I'm uneasy" targeted risk reads

> For reviewing *design documents and PRDs* rather than code, see **principal-engineer** (`references/worked-example-readiness-review.md`).

## Audit Dimensions

Every full audit walks these seven lenses. Focused passes select one or two.

| Dimension | What it catches | Typical severity range |
|-----------|----------------|----------------------|
| Correctness | Logic errors, off-by-one, nil/deref, race conditions, wrong error handling | P0–P1 |
| Security | Injection, broken authz/authn, secret exposure, unsafe deserialization, XSS | P0–P1 |
| Performance | N+1 queries, accidental O(n²), unbounded memory, blocking I/O on hot paths | P1–P2 |
| Types & contracts | Weak types, unsafe casts, contract drift between boundaries | P1–P2 |
| Code smells | Long functions, feature envy, primitive obsession, copy-paste blocks | P2–P3 |
| Style conformance | Drift from CLAUDE.md/CONTRIBUTING/linters, inconsistent naming/formatting | P2–P3 |
| Future headaches | Footguns, deprecated deps, hidden coupling, migration traps, error swallowing | P1–P3 |

Severity is defined in [references/severity-model.md](references/severity-model.md): P0 critical → P3 observation. Findings are ordered by severity, then blast radius (shared code before leaf code).

## Verdict Model

Every audit ends in exactly one verdict:

| Verdict | Meaning |
|---------|---------|
| **Ship** | No P0/P1 findings; P2s are tracked, not blocking |
| **Ship with follow-ups** | No P0; P1s have agreed, ticketed fixes that don't gate this change |
| **Fix first** | P0/P1 findings must be resolved before merge |
| **Do not ship** | Structural/security failure — the change needs rework, not patching |

## Quick Start Guides

### Review a PR (most common)
1. Obtain the diff (`gh pr diff N` or the checked-out branch vs base)
2. Read the changed files in full around each hunk — never review hunks blind
3. Walk the seven dimensions, depth-first on correctness and security
4. Report per [assets/audit-report-template.md](assets/audit-report-template.md), ending in a verdict

### Audit a codebase or module
1. Map the tree: entry points, boundaries, shared libs, test coverage shape
2. Read the project's own rules (CLAUDE.md, CONTRIBUTING, linter configs)
3. Sweep by dimension — use `references/code-smell-taxonomy.md` and the checklists
4. Rank findings by severity × blast radius; group P3s into themes instead of listing every instance

### Single-dimension deep dive
1. Confirm the focus (`security`, `performance`, `types`, `smells`, `style`, `footguns`)
2. Load the matching reference checklist
3. Sweep the target with that lens only — resist reporting out-of-scope issues beyond one line

### Style-guide conformance sweep
1. Read `references/style-guide-conformance.md` for discovery order (CLAUDE.md → CONTRIBUTING → linters → de facto conventions)
2. Build the rule sheet, then diff the code against it
3. Classify each miss: violation (explicit rule) vs drift (convention) vs nit (taste)

## Reference Guide

### When to Read Each Reference

| Task | Read These |
|------|-----------|
| **Executing any workflow** | `agent-playbook.claude-code.md` |
| **Ranking/calibrating findings** | `severity-model.md` |
| **Security-focused pass** | `security-checklist.md` |
| **Performance-focused pass** | `performance-checklist.md` |
| **Structural smell sweep** | `code-smell-taxonomy.md` |
| **Longevity/risk pass** | `footguns-future-headaches.md` |
| **Style conformance** | `style-guide-conformance.md` |
| **Seeing the full method in action** | `worked-example-pr-review.md`, `worked-example-codebase-audit.md` |

All reference paths are relative to `references/`.

## Related Skills

- **principal-engineer** — judgment layer above this skill: architecture reviews, readiness bars, perf diagnosis; routes mechanical review here
- **refactoring-engineer** — consumes this skill's smell findings and executes the structural fixes
- **threat-modeler** — takes P0/P1 security findings into formal STRIDE-style threat modeling
- **sdlc-engineer** — loop orchestrator; uses this skill as its review gate between implementation rounds
- **security-review** (built-in command) — quick dedicated security scan; use for narrow "just security" passes without full audit structure

> **Trigger boundary:** for a fast built-in diff review with graded effort levels use `/code-review`; invoke code-auditor when you want the full house-conformance audit, codebase-wide sweeps, or evidence-ranked reports with verdicts.

## Bundled Resources

### Root
- [INTRODUCTION.md](references/INTRODUCTION.md) — consumer I/O contract (read first)

### References
- [agent-playbook.claude-code.md](references/agent-playbook.claude-code.md) — agent role + 4 executable workflows (PR review, codebase audit, focused pass, style sweep)
- [severity-model.md](references/severity-model.md) — P0–P3 definitions, calibration rules, blast-radius ordering
- [security-checklist.md](references/security-checklist.md) — injection/authz/secrets/crypto checklist by attack class
- [performance-checklist.md](references/performance-checklist.md) — complexity, data-access, memory, I/O, caching checklist
- [code-smell-taxonomy.md](references/code-smell-taxonomy.md) — smell catalog with detection heuristics and severity hints
- [footguns-future-headaches.md](references/footguns-future-headaches.md) — future-cost risk catalog: coupling, migration traps, error swallowing, dep rot
- [style-guide-conformance.md](references/style-guide-conformance.md) — discovering and applying house rules; violation/drift/nit classification
- [worked-example-pr-review.md](references/worked-example-pr-review.md) — end-to-end PR review with verdict
- [worked-example-codebase-audit.md](references/worked-example-codebase-audit.md) — end-to-end module audit with thematic P3 grouping

### Assets
- [audit-report-template.md](assets/audit-report-template.md) — the report format every audit produces
- [project-tracker.md](assets/project-tracker.md) — audit progress tracker for large-scope audits

### Scripts
- `scripts/` — reserved for future automation (lint-diff integration, report tooling)
