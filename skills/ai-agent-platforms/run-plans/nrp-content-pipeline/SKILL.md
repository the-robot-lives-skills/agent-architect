---
name: nrp-content-pipeline
description: >
  Executable run plan (noizu.run-plan/v1) that produces a validated editorial content
  plan for a site: sourced research corpus, demand-scored topic backlog, publish-ready
  abstracts, a horizon-complete editorial calendar, and handoff notes (draft
  assignments + cross-post map). Gated by bundled checkers, crash-safe resumable.
  Nothing is published. Run it with the run-planner runner; do not execute milestones
  ad hoc.
---

# nrp-content-pipeline — Content Pipeline: Research to Editorial Calendar

A gated, resumable run plan for the repeated pattern behind "we keep planning content ad
hoc and every backlog fills with unvalidated topics that never ship": research without
citations, topics without demand evidence, calendars with TBD slots, and handoffs that
nobody owns. This plan makes the artifact chain repeatable and evidence-backed, and it
stops deliberately at the handoff line — no publishing happens inside a run.

The pipeline phases mirror the **content-generator** skill's five-phase workflow
(research → validate → ideate → abstract → calendar) as milestones, plus a handoff
milestone. The normative contract is `plan.yaml` (schema `noizu.run-plan/v1`); the
runner validates it, collects inputs, executes steps in order, enforces milestone gates,
and supports crash-safe resume.

## When to use

- A site needs a repeatable editorial pipeline: evidence in, validated topics out, a
  dated calendar, and assignments a drafting pass can pick up.
- A backlog keeps filling with topics that have no demand evidence — m2 exists to kill
  or flag those before any calendar slot is spent.
- Do NOT use for: SEO configuration of the site (nrp-seo-baseline — prerequisite, not
  substitute), release scheduling of a finished product (nrp-launch — handoff), or
  writing the articles themselves (this plan ends at handoff by design).

## What a successful run produces

- `content/research-corpus.md` — trend + keyword evidence, every entry source-cited
- `content/topic-backlog.md` — candidates with demand scores and explicit
  proceed/refine/skip decisions
- `content/abstracts.md` — one publish-ready abstract per accepted topic
- `content/editorial-calendar.md` — the full horizon dated and channel-assigned
- `content/handoff-notes.md` — owner + due date per topic, cross-post map, and a Scope
  line recording that nothing was published

## Inputs

- `site` (required) — the site/domain; the run's working directory should be its repo
  or content workspace
- `niche` (required) — topic area to research and publish in
- `cadence` (optional, default 2) — posts per week (integer)
- `horizon` (optional, default 4) — calendar horizon in weeks (integer)

## The gates

- **m2** `{plan_root}/bundled/backlog-check.sh` — every backlog row needs a numeric
  Score and a proceed/refine/skip Decision, with at least (cadence x horizon) eligible
  (non-skip) rows
- **m4** `{plan_root}/bundled/calendar-check.sh` — at least (cadence x horizon) slots,
  each valid-dated, topic-assigned, channel-assigned, in date order
- **m5** `{plan_root}/bundled/pipeline-check.sh` — every calendar topic must have a
  matching abstract and a matching handoff assignment

All three are stdlib sh + awk (declared as a required CLI utility with an install hint;
the runner blocks and waits — it never installs unasked).

## How to run

Hand `plan.yaml` to the run-planner runner (or execute it step-by-step honoring every
gate's `verify:` evidence). Steps carry their own guides under `references/steps/`.
No step carries `confirmation: user` — nothing here publishes, sends, or destroys.

## Related plans

- **nrp-seo-baseline** — prerequisite: the site should be discoverable (robots,
  sitemap, baseline SEO) before investing in a content pipeline
- **nrp-launch** — handoff: the completed calendar is the launch feed; schedule
  releases against it (forward reference — authored in the same wave; re-verify at merge)

> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).
> For the research/validation/ideation frameworks this plan's milestones operationalize,
> see **content-generator** (`research-prompts.md`, `article-templates.md`,
> `content-calendar.md`).
