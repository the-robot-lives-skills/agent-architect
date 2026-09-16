---
name: knowledge-base
description: >
  Build learner-calibrated reading lists, curricula, and research digests from
  verified sources. Use for self-study, syllabi, literature reviews, study plans,
  ELI5-to-thesis explainers, ISBN/bibliography lookup, or topic synthesis — even
  if they don't say "knowledge base." Not experimental R&D (research-and-development),
  publishing courses/articles (content-publishing), or software docs (technical-writer).
extended_description: >
  Gather, organize, and structure knowledge into learning paths, annotated bibliographies,
  and research digests at any complexity level. Use this skill when the user wants to
  learn a new subject, build a reading list, create a curriculum, research a topic in depth,
  find books and articles on a subject, generate a study plan, produce a knowledge
  digest, look up ISBNs, or explain a topic from ELI5 through doctoral depth — even if
  they don't say "knowledge base." Also trigger on self-study, autodidact, learning path,
  syllabus, reading list, literature review, research compilation, study guide, annotated
  bibliography, or "explain like I'm five." Route research/curriculum/digest work to
  references/research, references/curriculum, and references/digest. Not for hypothesis
  experiments (research-and-development), niche validation (market-intelligence), or
  SEO corpora under other skills' kb/ folders.
ch-description: >
  從可信資料建立依學習者程度調整的學習路徑、閱讀清單、課程與研究摘要。適用於自學、教學大綱、文獻回顧、讀書計畫、ISBN 查詢，或 ELI5 至博士深度的主題說明。
---

# Knowledge Base

Gather, organize, and structure knowledge into learning paths, annotated bibliographies, and research digests calibrated to any audience — from ELI5 to doctoral depth.

## Overview

Given a subject and whatever is known about the learner, this skill discovers resources, sequences them pedagogically, and synthesizes findings. It provides:

- **Adaptive learner profiling** — Accepts a sentence or a detailed brief and infers the rest
- **Parallel resource discovery** — Search articles, open-access PDFs, books (ISBNs and synopses), and reference materials concurrently — `references/research/`
- **Pedagogical sequencing** — Bloom's Taxonomy, prerequisite mapping, and related frameworks — `references/curriculum/`
- **Variable-complexity synthesis** — Digests from ELI5 through thesis depth — `references/digest/`
- **Publishable output** — Learning plans, annotated bibliographies, progress trackers, and general-audience write-ups
- **Structured for reuse** — Formats meant for downstream tutors, flashcards, and content pipelines

## Core Philosophy

1. **Meet the learner where they are** — Never assume a starting point. Probe, infer, or accept a self-assessment.
2. **Teach the teacher** — Pedagogical awareness is the engine, not an add-on.
3. **Real resources, real ISBNs** — Never fabricate citations. When uncertain, say so and mark `[Unverified]`.
4. **Adaptive depth** — A 5-item reading list or a 200-entry bibliography; match the ask.
5. **Structured for reuse** — Outputs are for downstream tools as well as human reading.

## When to Use This Skill

- **Learning a new subject** — "I want to learn X" at any scope
- **Building a reading list** — Curated, annotated, sequenced bibliography
- **Creating a curriculum** — Path with prerequisites, milestones, and assessments
- **Researching a topic** — Find and synthesize what's known, with cross-references
- **Generating a digest** — Summary at a named complexity (ELI5, beginner, expert, thesis)
- **Preparing to teach** — Lesson plans and resource guides
- **Scouting a new domain** — "What do I need to know about X? Where do I start?"

> Sibling skills (not local files): **content-publishing** (`references/content-strategy.md`) to publish curated knowledge; **market-intelligence** (`references/niche-discovery.md`) to validate audience demand; **seo-guru** (`kb/01-ai-seo-complete-guide.md`) for discoverability of published paths. **research-and-development** is for hypothesis experiments, not literature synthesis.

## Playbooks

Research, curriculum, and digest used to be separate skills. They now live in this pack — always load the matching playbook instead of looking for `kb-research` / `kb-curriculum` / `kb-digest`.

| Ask | Playbook |
|-----|----------|
| Find books, papers, ISBNs, open-access, bibliographies | `references/research/` |
| Sequence topics, prerequisites, milestones, pacing | `references/curriculum/` |
| Explain / synthesize at a named complexity, gap analysis | `references/digest/` |
| Full "learn X" pipeline | this file → profile → research → curriculum → digest |

If web search is unavailable, continue from model knowledge but mark every resource `[Unverified]` and say so in the output header.

### Decision tree

```
Need knowledge work?
├─ Find sources / ISBNs / reading list / literature review → research/
├─ Sequence a path / syllabus / study schedule / prerequisites → curriculum/
│     (run research/ first if there is no bibliography yet)
├─ Explain / ELI5 / digest / research brief / gap analysis → digest/
│     (run research/ first if sources are missing)
└─ "I want to learn X" / study guide / autodidact plan → all three
```

### Orchestration flow

```mermaid
graph TD
    A[User Request] --> B[knowledge-base]
    B --> B1[Profile Learner]
    B1 --> B2[Classify Request]
    B2 --> B3[Load playbooks]
    B3 --> R[research/<br/>Find resources]
    B3 --> C[curriculum/<br/>Sequence path]
    B3 --> D[digest/<br/>Synthesize]
    R --> O[Combined Output]
    C --> O
    D --> O
    O --> O1[Learning Plan]
    O --> O2[Bibliography]
    O --> O3[Digest]
    O --> O4[Progress Tracker]
```

### Request classification

| Request Type | Playbooks | Example |
|---|---|---|
| "I want to learn X" | All three | "I want to learn calculus from scratch" |
| "Find resources on X" | research | "Find me the best books on distributed systems" |
| "Create a learning path for X" | research → curriculum | "Design a 6-month ML curriculum" |
| "Explain X at level Y" | digest (+ research if sources needed) | "Explain quantum entanglement at a graduate level" |
| "What should I read about X?" | research | "What are the essential papers on transformer architectures?" |
| "Prepare a study guide on X" | All three | "Build a study guide for the AWS Solutions Architect exam" |

## Learner Profiling

Never force a questionnaire. Adapt to whatever the user provides.

| Level | Signals Available | Inference Strategy |
|---|---|---|
| **Minimal** | Just the subject ("I want to learn math") | Assume beginner, broad scope, general adult. Ask 1-2 clarifying questions. |
| **Light** | Subject + goal | Infer level from the goal. Scope to the goal. |
| **Medium** | Subject + goal + background | Use adjacent expertise to skip known fundamentals. |
| **Rich** | Constraints (time, format, deadline) | Full personalization. |

When information is missing, infer current level, mixed learning style, flexible time, and depth from how specific the ask is.

> Full methodology: [references/learner-profiling.md](references/learner-profiling.md).

## Output Artifacts

| Artifact | When Produced | Format |
|---|---|---|
| **Learning Plan** | Any "learn X" request | Phased roadmap with milestones, time estimates, prerequisites |
| **Annotated Bibliography** | Any research/resource request | Books (ISBN, synopsis, difficulty), articles, papers |
| **Research Digest** | Digest/explain requests | Synthesis at target complexity with cross-references |
| **Publishable Article** | When the user wants shareable output | General-audience version of the path or digest |
| **Progress Tracker** | With learning plans | Checklist with phases, resources, completion markers |
| **Difficulty Map** | With curricula | Tabular difficulty progression with time estimates |

### Resource entry format

```markdown
### [Resource Title]
- **Type**: Book | Article | Paper | Video Course | PDF
- **Author(s)**: Name(s)
- **ISBN/URL**: ISBN-13 or direct link
- **Difficulty**: Beginner | Intermediate | Advanced | Expert
- **Time Estimate**: Approximate hours to complete
- **Synopsis**: 2-3 sentences on what it covers and why it matters for this path
- **Prerequisites**: What the learner should know first
- **Sourcing**: Where to find it (purchase, library, open access)
```

> Specs: [references/output-formats.md](references/output-formats.md). Templates: [assets/learning-plan-template.md](assets/learning-plan-template.md), [assets/bibliography-template.md](assets/bibliography-template.md).

## Pedagogical Frameworks

| Framework | Application | When to Use |
|---|---|---|
| **Bloom's Taxonomy** | remember → understand → apply → analyze → evaluate → create | Default for most paths |
| **Gardner's Multiple Intelligences** | Diversify resource types | When the learner specifies a preference or struggles with one format |
| **Vygotsky's ZPD** | Stay in the zone of proximal development | Progressive curricula |
| **Spaced Repetition** | Review schedules | Retention-critical subjects |
| **Prerequisite Mapping** | Dependency graphs | Hierarchical domains (math, CS) |
| **ADDIE Model** | Analyze → Design → Develop → Implement → Evaluate | Formal course-like outputs |

> Details: [references/pedagogical-frameworks.md](references/pedagogical-frameworks.md).

## Quick Start Guides

### "I Want to Learn X"
1. State the subject (as broad or narrow as you like)
2. Optionally: level, goals, time, preferred formats
3. Profile → research → sequenced plan → artifacts

### "Find Me Resources on X"
1. Name the subject; optionally restrict types (books, papers, free)
2. Load `references/research/` and return an annotated bibliography

### "Explain X at Y Level"
1. Name the topic and target complexity
2. Load `references/digest/` (and `research/` if sources are needed)

### "Build a Curriculum for X"
1. Domain + target outcome ("proficient in X within Y months")
2. `research/` then `curriculum/` → learning plan + bibliography + tracker

## Reference Guide

| Task | Read These |
|------|-----------|
| Orchestration | `references/agent-playbook.claude-code.md` |
| Profiling a learner | `references/learner-profiling.md` |
| Pedagogical frameworks | `references/pedagogical-frameworks.md` |
| Output artifacts | `references/output-formats.md` |
| End-to-end walkthrough | `references/worked-example-calculus.md` |
| Resource discovery | `references/research/` |
| Curriculum design | `references/curriculum/` |
| Complexity-adapted synthesis | `references/digest/` |

## Related Skills

- **content-publishing** — Publish curated knowledge as articles, newsletters, or courses
- **market-intelligence** — Validate audience demand for a curated learning product
- **seo-guru** — Optimize published learning paths for search and AI engines
- **user-experience-engineer** — Interfaces for knowledge products
- **research-and-development** — Hypothesis experiments, not literature synthesis
- **technical-writer** — Software docs, not learner curricula

## Bundled Resources

### References

- [agent-playbook.claude-code.md](references/agent-playbook.claude-code.md) — Orchestration workflows and playbook dispatch
- [pedagogical-frameworks.md](references/pedagogical-frameworks.md) — Bloom's, Gardner's, ZPD, spaced repetition, prerequisite mapping, ADDIE
- [learner-profiling.md](references/learner-profiling.md) — Adaptive profiling, question banks, inference heuristics
- [output-formats.md](references/output-formats.md) — Artifact specifications
- [worked-example-calculus.md](references/worked-example-calculus.md) — "Learn calculus from scratch" walkthrough
- [research/](references/research/) — Search, evaluation, bibliography playbook
- [curriculum/](references/curriculum/) — Sequencing, difficulty, milestones
- [digest/](references/digest/) — Complexity levels, cross-referencing, gap analysis

### Assets

- [learning-plan-template.md](assets/learning-plan-template.md)
- [bibliography-template.md](assets/bibliography-template.md)
- [learner-profile-template.md](assets/learner-profile-template.md)
- [curriculum-template.md](assets/curriculum-template.md)
- [digest-template.md](assets/digest-template.md)
- [project-tracker.md](assets/project-tracker.md) — Full-pipeline tracker
- [research-project-tracker.md](assets/research-project-tracker.md)
- [curriculum-project-tracker.md](assets/curriculum-project-tracker.md)
- [digest-project-tracker.md](assets/digest-project-tracker.md)
