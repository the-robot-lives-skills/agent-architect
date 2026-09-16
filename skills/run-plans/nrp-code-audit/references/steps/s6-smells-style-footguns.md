# s6 — Smells, style conformance, and future-footguns sweep

One step, three lenses, all capable of real findings but none incident-shaped on their
own. Severity ceiling for style is P2 (code-auditor calibration rule 5); footguns may
reach P1 when the trap is realistic, not hypothetical.

## Code smells

Sweep the frozen scope with the smell taxonomy (code-auditor
`references/code-smell-taxonomy.md`): long functions, feature envy, primitive obsession,
copy-paste blocks, god objects. For a diff scope, smell only changed code — do not
re-litigate the surrounding module. Single-instance smells are P3; structural smells
with a maintenance tax are P2. Append under `## Code Smells`.

## Style conformance

Diff the code against the style basis frozen in `{runs_dir}/scope.md` (`style_basis:`
line). Code-auditor `references/style-guide-conformance.md` sets the discovery order and
the classification: **violation** (explicit rule in CLAUDE.md/CONTRIBUTING/linter
config) vs **drift** (de facto convention) vs **nit** (taste). Violations of an explicit
rule are P2; drift and nits are P3. House rules outrank personal preference — the audit
conforms, it does not re-litigate. Append under `## Style Conformance`. If a linter
covers the dimension, one line noting linter-clean is a valid `(no findings)`.

## Future footguns

The longevity pass (code-auditor `references/footguns-future-headaches.md`): hidden
coupling, migration traps, error swallowing, deprecated deps, traps for the next
maintainer. Realistic paths only — "could break if" without a plausible trigger stays
P3. With the sdet-engineer lens: check whether critical and changed modules are
exercised by any test file; untested critical paths are Future Headaches findings
(P2, `likely`). Append under `## Future Headaches`.

## Theme the P3s

If a P3 pattern repeats (say, `rescue nil` in a dozen modules), write ONE register line
with the count and keep the instance list in the run log — see
`references/register-format.md`. Never itemize twenty lines of the same smell.

## Fallbacks

Both skills are advisory. Without **code-auditor**: sweep with the inline dimension
descriptions from `plan.yaml` (`skills[].fallback`) and the plain-language definitions
above. Without **sdet-engineer**: judge test gaps as described in its fallback —
changed/critical module vs existence of an exercising test file, nothing fancier. Log
either degradation in the run log.
