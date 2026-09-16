# s3 — Land the target on develop

Goal: the release content exists on `origin/develop` with CI green. Two paths depending
on what `{inputs.target}` resolved to in s1.

## Path A — target already is origin/develop HEAD

Nothing to merge. Evidence: `git -C {inputs.repo_path} rev-parse {inputs.target}` equals
`git -C {inputs.repo_path} rev-parse origin/develop`. Skip to the CI check below.

## Path B — target is a branch or a non-HEAD SHA

A squash merge is required (fleet rule: contributions land on develop as squash-merged
PRs, so PR provenance stays visible).

1. **Already covered by an open PR?** `cd {inputs.repo_path} && gh pr list --head
   {inputs.target} --state open`. Reuse it; never open a duplicate.
2. **No PR yet:** `gh pr create --base develop --head {inputs.target} --title/--body`
   from the branch's commit log (one bullet per commit is fine).
3. **Merge it as a squash**: `gh pr merge <n> --squash`. If the auto-mode classifier
   denies the merge ("Merge Without Review"): do NOT retry on your own authority and do
   not treat this plan's run as consent — surface the gate to the user with concrete
   options (retry now with their fresh go-ahead / they approve the PR in the UI / they
   merge it themselves). Fresh post-denial consent in the executing session is what
   clears the classifier; consent relayed through a teammate message does not.
   Note: a squash merge means the branch sha will NOT appear in develop's history —
   evidence of landing is the merged PR state, not `merge-base --is-ancestor`.
4. Fast-forward the local picture: `git -C {inputs.repo_path} fetch origin`.

## Either path — CI must be green on the new develop HEAD

```
cd {inputs.repo_path}
gh run list --branch develop --limit 1 --json conclusion,headSha
git rev-parse origin/develop
```

`conclusion` must be `success` and `headSha` must equal `origin/develop` tip. If the
squash merge just landed, the run may still be in progress — poll (`gh run watch`) or
wait; do not proceed to the release PR with a pending or failed develop run.

## Fallback (devops-engineer absent)

Everything above is self-contained: the PR/gh commands and the CI-green semantics are
restate in `references/release-lane.md`. Log the skill degradation in the run log.

## Failure handling

- CI red after landing: stop, report the failing run URL. Do not "fix forward" through
  main; the fix lands on develop via its own PR first.
- Classifier denial on the squash merge: park the step at the consent gate as above and
  record in the run log that the step is blocked on user action.
