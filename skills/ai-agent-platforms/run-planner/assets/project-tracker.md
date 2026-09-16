# Run Plan Project Tracker — <target project>

Cross-run tracker for plans executed in this project, plus the authoring tracker for
plans being built here. Keep one copy per project (e.g. beside the project's
`project-management/plans/` when plans live project-local).

## Runs

| Plan | Version | Run ID | State | Milestone | Last checkpoint (UTC) | Notes |
|---|---|---|---|---|---|---|
| | | r- | | | | |

State values: COMPLETE · COMPLETE (degraded) · ESCALATED (<state>) · ABORTED · HALTED · RUN_INVALIDATED.
On completion, copy the verdict + acceptance summary from the run's `run-log.md`.

## Plan authoring (author mode)

| Plan slug | Target placement | Status | Gates authored | Quality gate | Version |
|---|---|---|---|---|---|
| | repo: skills/<category>/ or project-local | Discovery / Authoring / Validating / Dogfooding / Published | ☐ m1 ☐ m2 ☐ m3 | ☐ checklist ≥ 7.0 | 0.1.0 |

Statuses: Discovery (end state + artifacts drafted) → Authoring (manifest + guides) →
Validating (error catalog + quality checklist) → Dogfooding (scratch run passed) →
Published (registered per nrp-conventions §7).

## Decisions & trade-offs

| Date | Decision | Why | Revisit when |
|---|---|---|---|

## Quality audit log

| Date | Plan | Checklist score | E/W findings | Resolution |
|---|---|---|---|---|
