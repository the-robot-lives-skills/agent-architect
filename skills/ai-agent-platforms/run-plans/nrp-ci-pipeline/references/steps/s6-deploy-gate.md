# s6 — Verify the deploy gate

Goal: prove the pipeline's deploy hop exists and is shaped correctly — **from CI
history or static inspection only**. The runner does NOT merge, does NOT push to
`develop`/`main`, does NOT hand-edit chart tags, and does NOT deploy. Anything live is
`nrp-release-promote`'s job, after the user PRs this work.

## The house shape being verified

```
push to main
  → CI builds sha-<7 of the merge commit> image
  → CI bot commits the helm chart tag bump ("ci: deploy sha-XXX [skip ci]",
    git pull --rebase before push, git diff --cached --quiet no-op guard)
  → ArgoCD auto-sync (Application targetRevision: main) rolls the cluster
```

Humans and agents never helm-upgrade for release; a hand-edited chart tag desyncs the
cluster from the repo.

## Path A — repo has CI history on main

1. `gh run list --branch main --limit 10 --json databaseId,conclusion,workflowName`
2. For the latest successful run: `gh run view <id> --json jobs --jq '.jobs[].name'` —
   the job chain must show the build/push jobs and a chart-bump job
   (`bump-chart` / `deploy` naming varies).
3. `git -C {inputs.repo_path} log origin/main -5 --format='%h %s'` — the tip commits
   should include the bot's `[skip ci]` bump commit pinning `sha-<7>`.
4. Write what you found into `{runs_dir}/deploy-gate-evidence.md`: the run id, the
   quoted job list, the quoted bump commit subject, and the sha tag it pinned.

## Path B — no successful main run yet (typical for symptom `absent`)

Inspect the workflow statically and record:
- which jobs the push job `needs:` (the gate must precede the push),
- the `sha-` tag format used (`sha-$(git rev-parse --short=7 HEAD)` or the GHA
  equivalent),
- the bump-chart step's commit mechanics (`[skip ci]`, rebase-before-push, no-op guard).

Then write the explicit note: **"no historical run — verified statically; live
verification is deferred to nrp-release-promote after the user merges the PR."** The
gate greps for either `bump-chart` evidence or this note — say which path applied.

## Known failure shapes to flag (not fix here)

- ArgoCD missing/unhealthy → record; triage is kubernetes-engineer + release-promote
  territory (per-revision auto-sync guard: manual sync is the only clear).
- `bump-chart` never ran because everything upstream failed (timely precedent: CI red
  ⇒ no images ⇒ ArgoCD serves the old image forever — "I pushed, why isn't it live?").
- Org billing outage ⇒ same silent-undeploy shape; flagged at s2, restated here if
  relevant.
