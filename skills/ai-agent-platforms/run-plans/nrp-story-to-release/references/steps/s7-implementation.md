# s7 — Persona-conscious implementation

Goal: working software on `feature/{inputs.story_ref}`, built task-by-task from plan.md,
honoring the FROZEN constraints.md, with a persona checkpoint at every acceptance
criterion boundary.

## Branch discipline

From `{inputs.repo_path}` (on develop, clean index — re-verify with
`git -C {inputs.repo_path} status --porcelain` before writing):

```bash
git -C {inputs.repo_path} fetch origin -q
git -C {inputs.repo_path} switch -c feature/{inputs.story_ref} origin/develop
```

Commit incrementally; push the branch before s8 opens the PR.

## Build order (from plan.md)

Data/API → components → screen assembly → states (empty/error/loading/denied) → polish.
If a planned task turns out wrong, amend plan.md with a logged amendment — do not
improvise off-plan.

## The checkpoint (at each acceptance criterion boundary)

Append to plan.md's `## Checkpoint Log`:

```markdown
### AC-2 — after task T-04
- P-003 (novice): walked the flow at novice level — export reachable in 1 click; friction: none
- Constraints: C-03 ✓ (radius token), C-07 ✓ (above fold) — file/line evidence noted
- Style: no unsanctioned colors/spacing/variants introduced
- Non-happy paths: empty + error built; loading deferred to T-06
```

Answer all four questions per checkpoint:

| Question | Evidence required |
|---|---|
| Would EACH linked persona succeed unaided at this step? | Walk the flow at their expertise level; note friction |
| Are this task's constraint IDs satisfied? | Tick them with file/line evidence |
| Anything the style guide doesn't sanction? | New colors/spacing/variants → deviation log entry in constraints.md Amendments |
| Non-happy paths built? | Each state exists or is explicitly deferred with a log entry |

## Deviations

A deviation from a rank-1 or rank-2 constraint is a STOP — surface to the user; it
cannot be self-approved. Rank 3–6 deviations get an Amendment entry and continue.

Done when the branch is pushed (ls-remote finds it) and the checkpoint log has one
entry per criterion.
