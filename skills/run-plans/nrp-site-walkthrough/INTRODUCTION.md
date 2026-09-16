# nrp-site-walkthrough — Introduction

An executable run plan that turns "can users actually do the important things on this
site?" from a hand-driven impression into an evidence-backed verdict: named goals are
registered as YAML, walkthroughs are generated from the registry, and each is executed
against the live site to a PASS / FALLBACK-USED verdict with proof.

## What a run produces

- **`{runs_dir}/site-fingerprint.md`** — the target's stack, routes, and auth shape,
  each section carrying the observations behind its claims.
- **`.npl/sites/<domain>/site.yaml` + `pages/*.yaml` + `goals/*.yaml`** — the durable
  site registry (reused by later runs and by the site-walkthrough skill's
  retest/diff/heatmap tooling).
- **`.npl/sites/<domain>/walkthroughs/*.md`** — one generated walkthrough script per
  goal, each citing its registry ids.
- **`{runs_dir}/executions/<goal>/`** — per-goal `verdict.txt`
  (`VERDICT: PASS|FALLBACK-USED`), `evidence.md` (terminal observations, screenshots
  or declared textual-evidence mode), and captured assets.
- **`{runs_dir}/walkthrough-report.md`** — Goals Summary, Per-Goal Results, Issues
  Found, Next Moves, ending in `Verdict: ALL-PASS | PASS-WITH-FALLBACKS | ESCALATED …`.
- The actual thing: a defensible answer to "which user goals work on this site, which
  only work via fallback paths, and which are broken — with proof."

## What a run needs (inputs)

| Input | Required | Purpose |
|---|---|---|
| `target_url` | yes | base URL of the site under test, no trailing slash |
| `site_domain` | yes | registry key (the hostname); registry lands under `.npl/sites/<this>/` |
| `goals_list` | yes | comma-separated named goals the run must prove — **the plan blocks without them** |
| `app_repo` | no (default empty) | app repo checkout, to cross-check routes/selectors against source |
| `browser_tooling` | no (default harness browser automation) | what executes the walkthroughs; `none` ⇒ textual-evidence mode |

## Preconditions

- The target answers HTTP 200 (m1 gate).
- At least one concrete goal is named (intake blocks otherwise — goals are the data
  source; the run never invents them).
- For login-gated goals: credentials supplied by the user mid-run, or the
  nrp-sso-smoke recipe for OIDC portfolio apps.

## Milestones

| # | Gate | Milestone |
|---|---|---|
| m1 | target 200; fingerprint has `## Stack` / `## Routes` / `## Auth` | Fingerprint |
| m2 | site.yaml + ≥1 page; bundled validator exit 0 on goals/ (preconditions, ≥2 steps, fallback edge, success criteria, terminal success); two-way goal traceability | Registry authoring |
| m3 | walkthrough count == goal count; every script carries its `**Registry:**` line | Script generation |
| m4 | one `executions/<goal>/` per goal — verdict PASS/FALLBACK-USED, evidence.md quotes the terminal observation | Execution |
| m5 | report has 4 sections + a `Verdict:` line matching the recorded verdicts | Report |

## Failure & escalation

- m4 repair ladder: one bounded repair per failing goal (selector re-checked against
  the live DOM, single retry) — a second failure escalates with the failing step
  quoted verbatim from the walkthrough.
- Auth-gate failures escalate toward **nrp-sso-smoke**; goals that must keep passing
  permanently graduate toward **nrp-test-hardening** as cypress specs.

> For the registry schema and goal-flow patterns this plan gates on, see
> **site-walkthrough** (`references/goal-flow-patterns.md`).
> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).
