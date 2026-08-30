# NPL Prompt Author — Project Tracker

## Skill Metadata
- **Name**: npl-prompt-author
- **Domain**: NPL prompt engineering / MCP preamble loading
- **Target Date**: 2026-08-26
- **Status**: Scaffold / Content / Validation

## Phase Checklist

| Phase | Status | Completed |
|-------|--------|-----------|
| Discovery | ✅ Done | 2026-08-26 |
| Architecture | ✅ Done | 2026-08-26 |
| Scaffold | ✅ Done | 2026-08-26 |
| Content | ✅ Done | 2026-08-26 |
| Validation | ✅ Done | 2026-08-31 |

## File Tracker

| File | Status | Notes |
|------|--------|-------|
| SKILL.md | ✅ | All 11 sections |
| INTRODUCTION.md | ✅ | I/O contract |
| references/npl-syntax-reference.md | ✅ | Distilled from NPL.md @ NPL@1.0 |
| references/npl-mcp-loading.md | ✅ | NPLLoad/NPLSpec from live tool schemas |
| references/prompt-construction-patterns.md | ✅ | |
| references/agent-playbook.claude-code.md | ✅ | 4 workflows |
| references/worked-example-support-triage.md | ✅ | |
| assets/npl-prompt-template.md | ✅ | |
| assets/project-tracker.md | ✅ | This file |

## Quality Audit Log

| Date | Score | Notes |
|------|-------|-------|
| 2026-08-26 | — | Pending checklist run |
| 2026-08-31 | 8.5/10 | Review sweep: fixed Output Contract loader example (`pumps#npl-cot` → `pumps#chain-of-thought`); removed dangling ref to nonexistent `references/npl-compression-integration.md` (points at prompt-optimizer by name); deleted empty `scripts/` stub |

## Maintenance

- **Syntax drift**: when NPL bumps version (NPL@1.x+), re-distill
  `references/npl-syntax-reference.md` from the updated spec source and
  re-verify the eight section-family names against NPLLoad/NPLSpec tool
  schemas.
- **MCP schema drift**: `npl-mcp-loading.md` parameter tables mirror the
  live tool schemas; re-check on MCP service updates.
