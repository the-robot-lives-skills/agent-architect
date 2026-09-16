---
name: nrp-site-walkthrough
description: Executable run plan that fingerprints a site (stack, routes, auth shape), registers its pages and named user goals as YAML under .npl/sites/<domain>/, generates one walkthrough script per goal from that registry, executes each walkthrough against the live site with browser automation, and records a per-goal PASS / FALLBACK-USED verdict with evidence — closing with a report whose verdict is ALL-PASS, PASS-WITH-FALLBACKS, or ESCALATED with the quoted failing step. Blocks without named goals. Use to prove visitors can actually accomplish key tasks on a site.
---

# nrp-site-walkthrough

Proves that users can accomplish the goals that matter on a site — not by hand-driving
a browser and calling it tested, but by registering those goals as data, generating
walkthroughs from the registry, and executing each one to an evidence-backed verdict.
The manifest (`plan.yaml`, `noizu.run-plan/v1`) is normative — this file orients; the
runner executes from the manifest.

The plan **promotes the site-walkthrough skill** from reference material into an
executable run: the skill's registry schema becomes this plan's m2 gate shapes, its
generator workflow becomes m3, and its PASS semantics become m4's verdict rules.

> For the registry schema, goal-flow patterns, and walkthrough format this plan gates
> on, see **site-walkthrough** (`references/goal-flow-patterns.md`,
> `references/page-inventory-guide.md`, assets templates).
> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).

## The run shape (30 seconds)

1. **Fingerprint** — probe the target: HTTP headers and framework markers (## Stack),
   route enumeration via sitemap/nav sampling (## Routes), and the auth shape — login
   page present? OIDC redirect? which pages are gated (## Auth). Cheap failures die here.
2. **Registry authoring** — write `site.yaml`, `pages/*.yaml` (elements with real
   selectors from the live DOM, not guesses), and one `goals/<id>.yaml` per named goal
   (preconditions, branching flow with fallback edges, terminal success with verify,
   success criteria). The bundled `check_goal_registry.sh` enforces shape mechanically:
   every goal needs preconditions, ≥2 flow steps, a fallback edge, success criteria,
   and a terminal success step.
3. **Generation** — one `walkthroughs/<goal>.md` per goal, in the site-walkthrough
   script format, each carrying a `**Registry:**` citation line so scripts trace to
   registry ids rather than free-floating prose.
4. **Execution** — drive each walkthrough (confirmation: user — goal flows may submit
   forms or create records on the live target). Per goal: all success criteria verified
   without a fallback → **PASS**; completed via a fallback edge → **FALLBACK-USED**
   (edge named); a step fails after one bounded repair → **FAIL** and the run
   escalates with the failing step quoted verbatim. Evidence lands under
   `{runs_dir}/executions/<goal>/`.
5. **Report** — Goals Summary, Per-Goal Results, Issues Found (mirrored to the
   registry's `issues.yaml`), Next Moves, and a `Verdict:` line that must match the
   recorded verdicts exactly.

## Standing rules this plan encodes

- **Goals are the data source.** A run without named goals blocks at intake — the plan
  never invents goals on the site's behalf (mirroring nrp-app-dashboard's data-source
  halt).
- **Selectors come from the live DOM** (or the app repo's source), never from
  imagination — a guessed selector fails at execution where it costs the most.
- **Failure paths are first-class**: a goal flow with no fallback edge fails the m2
  gate; a walkthrough that silently skipped a fallback it used is not a PASS.
- **Evidence mode is declared**: screenshots when browser tooling is available,
  textual evidence (DOM excerpts) with an explicit note when not — per the
  site-walkthrough skill's screenshot rules.
- **The registry outlives the run**: everything lands under
  `.npl/sites/{inputs.site_domain}/` so later runs — and the site-walkthrough skill's
  retest/diff/heatmap tooling — build on it instead of starting over.

## Related plans

- **nrp-sso-smoke** — when a login-gated goal fails at the auth gate, escalate into
  its silent test-account resolution + canonical cypress lane for auth evidence.
- **nrp-test-hardening** — persistent goals graduate from walkthrough to cypress spec
  there.

## References

- [plan.yaml](plan.yaml) — the normative manifest.
- [references/steps/](references/steps/) — per-step guides (s1–s5).
- [bundled/check_goal_registry.sh](bundled/check_goal_registry.sh) — the m2 shape gate.
