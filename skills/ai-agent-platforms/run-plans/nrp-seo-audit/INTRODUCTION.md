# INTRODUCTION — nrp-seo-audit

## Purpose

Promote the seo-guru skill's four modes (AUDIT / OPTIMIZE / GENERATE / MEASURE) into an
executable per-site cycle: audit the live site with evidence at every check, disposition
every finding, fix the code-level ones in the repo working tree, re-run the checks to
record before/after deltas, and report in a fixed, stakeholder-readable format.

## Inputs a run needs

| Input | Ask | Required |
|---|---|---|
| `site_url` | Production URL including scheme (e.g. `https://therobotplans.com`) | yes |
| `repo_path` | Site repo path for fix application; empty = audit-only, fixes recorded as handoff/deferred | no |
| `focus` | `full` (default: technical + schema + content + citations) or a comma-separated subset | no (default) |
| `window_days` | Measurement window in days documented for the delta comparison (default 14) | no (default) |

## Artifacts out

In the run directory (`runs/nrp-seo-audit/<run_id>/`):

- `findings-register.md` — every finding: id, dimension, evidence, P0–P3 priority, disposition
- `fix-plan.md` — triage of every finding id (fix / handoff / defer + reason); repo + code-fixes status
- `delta-register.md` — before/after rows, measurement window, advisory live-search note
- `audit-report.md` — seo-guru-format recommendations (Pillar / Platforms / Impact / Priority)
- evidence files — `snapshots/` (live crawl surface), `crawlcheck-before/after.txt`,
  `jsonld-home.txt`, `jsonld-pages.txt`, `content-audit.md`, `citation-probe.md`

In the site repo (when `repo_path` provided): working-tree fixes for meta, schema, and
internal-link findings — packaged as a PR to `develop` by the final (user-confirmed) step.

## Milestones

1. **Crawl & Indexability Audit** — snapshot the live crawl surface; robots AI-crawler
   allowlist, sitemap, canonicals, noindex
2. **Schema & Rich Results** — extract + jq-validate JSON-LD per page; @type coverage
3. **Content & Citations Audit** — titles/meta/headings per page; AI answer-engine
   citation probe (judged, quoted)
4. **Optimize — Triage & Apply Fixes** — P0–P3 triage; code fixes to the working tree,
   live-facing items handed off
5. **Measure Deltas** — re-run the checks (post-fix build/preview or re-recorded);
   before/after register + measurement window
6. **Report & PR Handoff** — fixed-format audit report; user-confirmed PR step

## Dependencies

- `curl` + `jq` (declared, required)
- Skills (advisory): **seo-guru** (method owner; inline fallbacks in the step guides),
  **content-generator** (fix copy; inline fallback)
- Prerequisite plan: **nrp-seo-baseline** — the site should be at fleet baseline first
