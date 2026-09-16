# s11 — Release notes, changelog, rollout, record

Goal: the story's release deliverables — release IS a phase, not an afterthought.

## release-notes.md (per audience)

```markdown
# Release notes — {inputs.story_ref}: <title>
## End users
benefit language, segmented by persona where it differs (novice vs power user)
## Operators / admins
config changes, migrations, flags, permissions touched
## Developers
API/schema/behavior changes; links to the PR
```

## Changelog

Keep-a-Changelog entry under Added/Changed/Fixed in `{inputs.repo_path}/CHANGELOG.md`,
referencing `{inputs.story_ref}`. If the repo has no changelog, write
`no repo changelog — entry skipped` in release-record.md instead of creating one
unbidden.

## Rollout strategy

Pick one and give the rationale: direct / feature-flagged / percentage / cohort.
Heuristic: risk = blast radius × reversibility. Persona-visible UX changes with a
rollback path → flagged or cohort; small fixes with cheap rollback → direct. Record the
rollback trigger (metric or symptom + threshold) — "if it breaks, revert" is not a
trigger.

## release-record.md (≥4 sections)

```markdown
## Verdicts          — matrix summary: N rows, PASS/WAIVED counts, waiver refs
## Merge             — PR #, merge sha on develop, CI run link
## Rollout           — chosen strategy, rationale, rollback trigger
## Post-release      — smoke path per persona, metrics to watch, validation checklist
```

## Post-release validation

Smoke path per in-scope persona (the exact clicks/URLs), the metrics to watch, and the
rollback trigger from the rollout section. Executing the rollout/deploy is NOT part of
this run — s12 records the nrp-release-promote handoff for the develop→main hop.

Done when release-notes.md has ≥3 `## ` sections and release-record.md has ≥4.
