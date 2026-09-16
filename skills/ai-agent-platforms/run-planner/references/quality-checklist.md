# Run Plan Quality Checklist

The gate a run plan passes before it publishes (repo) or executes (project-local). Scored
per skill-engineer conventions: every item ☐/☑, pass = no section at zero AND weighted
rubric ≥ 7.0/10. A plan failing here does not run — fix the plan, not the bar.

## A. Manifest validity (mechanical — all MUST pass)

- ☐ `plan.yaml` parses; `schema: noizu.run-plan/v1`
- ☐ `name` matches `^nrp-[a-z0-9-]+$` AND equals the plan skill directory
- ☐ `version` is semver; `changelog` current (every MINOR/MAJOR has an entry)
- ☐ Error catalog clean: zero E-class findings (E001–E020) when validated
- ☐ Warnings dispositioned: every W002 (unknown field) is either fixed or an `x-*` key;
  every W004 (never-produced artifact) resolved; every W005 (judge-checked criterion)
  justified in the criterion text

## B. Gate quality (the anti-vibes section)

- ☐ Every `done_when` and `exit_criteria` item names observable evidence
- ☐ Preference order respected: `verify` one-liner > bundled-script check > judge-checked
  with inspection instructions — no adjective-only criteria anywhere
- ☐ Each milestone gate would catch its milestone failing (the "break it" test: mentally
  sabotage the milestone — some gate item must flip)
- ☐ `acceptance_criteria` are outcomes, not activities; they subsume the artifact set
- ☐ `repair_attempts`/`then` left at defaults unless the plan justifies otherwise

## C. Executability

- ☐ Steps sized to one session-context chunk each; order is genuinely linear (v1)
- ☐ Every step has `guide` XOR `instructions`; guides live under `references/steps/`
- ☐ Destructive/expensive/irreversible steps carry `confirmation: user`
- ☐ `inputs[]` minimal — varies-per-run only; every input has `dest`; steps interpolate
  `{inputs.*}` correctly (no unknown placeholders, E014-clean)
- ☐ `idempotent` is honestly set — a step that appends/creates/sends is `false`

## D. Interop & references

- ☐ Every `skills[]` entry has `purpose` AND a real `fallback` (not "proceed")
- ☐ Every `plans[]`/`handoff` ref points at a plan that exists (or is a declared,
  changelog-noted forward reference)
- ☐ Cycle discipline: cyclic references intentional and documented; load-once guard noted (W006 dispositioned, no accidental loops)
- ☐ Cross-reference blockquotes use ecosystem form; every referenced path exists
- ☐ The plan's SKILL.md/INTRODUCTION.md follow canonical format; frontmatter `name` ==
  directory

## E. Bundled utilities

- ☐ Each `utilities.bundled` entry: path relative to plan root, `check:` present,
  `purpose` states what it computes and where output goes
- ☐ Scripts tiny, executable, stdlib-only where possible; binaries have `src/` + build
  note; interpreter needs declared under `utilities.cli` with `install_hint`
- ☐ Required utilities are genuinely required (removing one must break a gate — else set
  `required: false`)

## F. Versioning & placement

- ☐ Version bump class matches the last change (PATCH/MINOR/MAJOR per nrp-conventions §5)
- ☐ MAJOR entries say "invalidates in-flight runs"
- ☐ Placement per nrp-conventions §3 (domain category in-repo, or project-local path)
- ☐ Registration surfaces updated (catalog/categories/README/skill-packages) when
  repo-published

## Scoring rubric

| Dimension | Weight | 0 | 5 | 10 |
|---|---|---|---|---|
| Gate quality (B) | 30% | vibes | mixed | every gate evidence-backed, sabotage-tested |
| Executability (C) | 25% | ambiguous steps | gaps | fresh-agent-executable from step alone |
| Manifest validity (A) | 15% | E-class errors | warnings | clean, warnings dispositioned |
| Interop (D) | 15% | missing fallbacks | partial | advisory+cycle-safe+documented |
| Depth (guides, E) | 10% | stubs | thin | genuine domain depth where steps need it |
| Versioning/placement (F) | 5% | absent | partial | changelog current, placement correct |

**Pass:** no section at zero AND weighted total ≥ 7.0. **Target for published plans: ≥ 8.5.**
