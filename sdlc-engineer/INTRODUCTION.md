---
skill: sdlc-engineer
version: "1.0"
compatible_with:
  - claude-code
  - claude-teams
  - codex
  - grok
last_updated: 2026-08-31
---

# SDLC Engineer — Introduction

Orchestrates a software product's full development lifecycle as a continuous improvement loop: personas and user stories become loop-ready tickets, tickets ship through a gated build-verify-release path, releases feed monitoring and user-feedback systems, and every signal — telemetry, feedback, experiments, marketing — is triaged back into the next cycle's backlog. For teams (or agents) that own a product end-to-end and want the flywheel, not just one stage.

## Input Contract

```yaml
inputs:
  arguments:
    - name: focus
      type: freeform
      required: false
      description: "Loop stage or task to drive (e.g. 'triage feedback', 'run a cycle', 'stand up monitoring', 'plan the launch')"
      example: "run one improvement cycle on checkout activation"

  file_conventions:
    - pattern: "project-management/personas/*.md"
      format: markdown
      description: "One persona per file (identity, goals, pains, success signal)"
      schema: "See references/discovery-personas-and-backlog.md §Persona format"
    - pattern: "project-management/user-stories/*.md"
      format: markdown
      description: "User stories with persona cross-references"
      schema: "See references/discovery-personas-and-backlog.md §Story format"
    - pattern: "**/feedback/*.md or *.csv"
      format: markdown | csv
      description: "Raw feedback exports to triage (surveys, reviews, support)"
      schema: "Freeform; triage pipeline tags and routes it"

  context_expectations:
    - "A product repo (or product concept brief if greenfield)"
    - "Existing backlog location, if any (issues dir, tracker, or ticket system)"
    - "Telemetry/analytics destination, if one exists (else the loop stands one up)"
```

## Output Contract

```yaml
outputs:
  artifacts:
    - name: "Loop-ready tickets"
      path: "project-management/tickets/ or the project's tracker"
      format: yaml | markdown
      description: "Tickets with acceptance criteria + telemetry plan + rollout plan + kill criteria, provenance-tagged"
    - name: "Stage artifacts"
      path: "varies by stage"
      format: markdown | yaml
      description: "Personas/stories (Discover), release checklists (Release), SLO yaml (Operate), survey configs + triage tables (Learn), experiment specs + decision records (Experiment), launch briefs (Grow)"
    - name: "Cycle retro"
      path: "project-management/retros/cycle-YYYY-MM.md"
      format: markdown
      description: "Signals → actions → loop improvements for the completed cycle"

  side_effects:
    - "May create project-management/ directory tree if absent"
    - "Advises (does not execute) git ops, deploys, and tracker writes — those follow the host repo's own release path"

  handoff:
    - skill: story-to-release
      artifact: "Groomed loop-ready ticket"
      description: "Single-story implementation through rollout"
    - skill: devops-engineer
      artifact: "Build/verify requirements"
      description: "Pipeline mechanics to satisfy the loop's gates"
    - skill: signoz-terraform-provider
      artifact: "SLO/dashboard/alert definitions"
      description: "Codified as Terraform when the fleet uses SigNoz"
    - skill: marketing
      artifact: "Launch brief"
      description: "Positioning and channel execution for Grow"
```

## Conventions

```yaml
conventions:
  naming:
    - "Artifacts kebab-case; retros cycle-YYYY-MM.md; experiment specs exp-YYYY-MMDD-<slug>.yaml"
  structure:
    - "Every shipped-behavior ticket has 4 sections: acceptance criteria, telemetry plan, rollout plan, kill criteria"
    - "Every routed signal carries a provenance tag: feedback | telemetry | incident | experiment | marketing | tech-debt"
  anti_patterns:
    - "Do not ship behavior without a telemetry plan — half-delivered features create blind spots"
    - "Do not let signals accumulate untriaged — untriaged feedback older than 2 weeks is a loop failure"
    - "Do not run experiments without pre-registered stop rules and guardrail metrics"
    - "Do not treat releases as done — the watch window and Learn stage are part of release"
  prerequisites:
    - "Greenfield is fine: the loop can start from a concept brief and author its own inputs"
```

## Reading Order

| Priority | File | When to Read |
|----------|------|-------------|
| 1 (always) | `INTRODUCTION.md` | Before any interaction (you're reading it now) |
| 2 (before executing) | `SKILL.md` | Loop model, stage gates, quick starts |
| 3 (during execution) | `references/agent-playbook.claude-code.md` | Running a specific workflow |
| 4 (as needed) | `references/<stage>.md` | Depth for the stage you're driving |

## Quick Examples

### Run one cycle
`/sdlc-engineer run one improvement cycle for therobotplans — activation is soft`

### Triage feedback
Drop survey/review exports in the repo, then `/sdlc-engineer triage the feedback queue`

### Stand up the loop (greenfield)
`/sdlc-engineer stand up the full loop for this product — no telemetry or backlog exists yet`
