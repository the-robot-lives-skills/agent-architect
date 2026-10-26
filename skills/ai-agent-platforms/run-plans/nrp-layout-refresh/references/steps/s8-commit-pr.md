# s8 — Commit and open the PR (USER CONSENT GATE)

This step writes to the user's repository and possibly opens a PR. It runs only on
explicit user approval (`confirmation: user`), every run, no exceptions.

## Branch policy (follow the target repo's own rules)

- **Product/portfolio submodules:** work happens off `develop`; PRs target `develop`.
  If {inputs.repo_path} is not on a feature branch, create one
  (e.g. `docs/layout-refresh-<date>`) before committing — never commit source changes
  to `develop` or `main` directly. `main` is release-triggered — merging to `main` kicks off CI/CD (build → bump-chart → ArgoCD sync); promotions land via stage→main PRs.
- **Monorepo roots with a work-on-main policy:** some repos (e.g. trl-infra) explicitly
  direct doc commits to `main`. Ask the user which policy applies if the repo carries
  no signal (CLAUDE.md/contributing docs); never guess.
- Repos without the structure-contract doc were rejected at s1; nothing to decide here.

## What to stage

Documentation only: `docs/PROJ-LAYOUT.md`, `docs/PROJ-LAYOUT.summary.md`,
`docs/layout/**`. If `git status` shows anything else changed, STOP — a layout refresh
that edits code is out of scope and the diff needs human eyes.

## The step itself (after consent)

1. `git -C {inputs.repo_path} add docs/` and commit with a message describing the
   refresh (`docs: refresh PROJ-LAYOUT to current tree — <N> drift items adjudicated`).
2. If {inputs.pr_base} is set: push the branch and `gh pr create --base
   {inputs.pr_base}` with a body summarizing the drift disposition and linking the
   refresh record's highlights. Record PR number/URL in the record's
   `## PR disposition` section as `pr opened: #N <url>`.
3. If {inputs.pr_base} is empty: commit nothing to a shared branch unasked — leave the
   working-tree diff in place for the user's own commit, and record
   `pr skipped: diff left uncommitted in {inputs.repo_path} for user review`.

## Never

- No merge to `main` of a product repo, ever — that is nrp-release-promote's
  user-gated lane, not this plan's.
- No `--force` push, no amend of commits the user may have already seen.
- No staging outside `docs/` (see above).
