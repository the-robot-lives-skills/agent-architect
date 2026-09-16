# s10 — Package Working-Tree Fixes as a PR (or Record the Skip)

`confirmation: user` — this step reaches outside the working tree (branch push + PR
open). Get explicit user approval before executing; a refusal or no-repo situation is
recorded, never retried around. This step is `idempotent: false`: a re-run could open a
duplicate PR.

## With fixes and a repo

1. In `{inputs.repo_path}`: `git status --porcelain` — confirm the diff is exactly the
   fix-plan's `fix` rows (unexpected files: stop and ask).
2. Branch per the repo's fleet convention (e.g. `feature/seo-audit-<run_id>` from
   `develop`), commit the working-tree edits with finding ids in the message.
3. Push and open the PR **targeting `develop`** (never `main`; release promotion is
   nrp-release-promote's business, via manual merge).
4. Record in `{runs_dir}/pr-handoff.md`:

   ```markdown
   pr: <PR URL>
   findings-fixed: C-01, S-02, S-03, A-01
   ```

## Record the skip instead when

- no repo was provided (audit-only run) →
  `skipped: audit-only run — no repo_path input`
- fixes were all `handoff`/`defer` → `skipped: no fix-dispositioned findings`
- the user declined at the confirmation gate →
  `skipped: user declined — working tree left with edits, listed below` (+ the file
  list; the tree is theirs now, do not revert it)

## Final tail

Whichever branch ran, append the run's tail to `pr-handoff.md`: pointer to
`audit-report.md`, and the follow-up note (tracked citation re-probe over the
documented window is a separate run; live promotion is nrp-release-promote).
