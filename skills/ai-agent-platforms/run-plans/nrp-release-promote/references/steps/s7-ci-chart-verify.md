# s7 — Verify CI image build and chart bump

Pure verification step — no writes anywhere. All three gates are mechanical; this guide
explains what each proves and how to repair a failure.

## Gate 1 — origin/main tip is the CI bump commit

```
git -C {inputs.repo_path} fetch origin main -q
git -C {inputs.repo_path} log origin/main -1 --format=%s    # matches 'skip ci' or 'bump'
```

After the merge, CI pushes a commit that sets `helm/<release>/values.yaml` image tags
and skips its own CI (`[skip ci]`). The bump landing on top of the merge commit is the
signal that the image legs ran. If the tip is still the bare merge commit: CI hasn't
finished — wait (minutes, not hours) and re-check; if a push-to-main run failed, m4
fails and the release is stuck: read the run log (`gh run view <id> --log-failed`),
fix on develop, and re-cut the release PR.

## Gate 2 — chart pins the release image tag

```
test "$(git -C {inputs.repo_path} rev-parse --short=7 "$(cat {runs_dir}/merge-sha.txt)")" \
  = "$(git -C {inputs.repo_path} grep -ohE 'sha-[0-9a-f]{7}' origin/main -- helm | head -n1 | sed 's/^sha-//')"
```

Proves the values on `origin/main` reference the image built from THIS release merge
commit, not a stale one. Caveats (check before declaring failure):

- The `git grep -- helm` pathspec assumes the chart lives under `helm/`. If the product
  vendors charts elsewhere or uses non-`sha-` tags, the one-liner cannot express it —
  fall back to a stated-evidence check: quote the image tag line from the values file
  at `origin/main` and the merge sha, and show they match. Log the deviation.
- If multiple charts exist and only one was bumped, `head -n1` may read the un-bumped
  one — verify by quoting the relevant values file, not by re-running the grep blindly.

## Gate 3 — the Actions run for the merge push succeeded

```
cd {inputs.repo_path}
gh run list --branch main --limit 15 --json conclusion,headSha
```

The run whose `headSha` equals the full merge sha must show `conclusion: success`. The
bump commit itself carries `[skip ci]` — there is no run for it, which is expected.
Window of 15 runs guards against unrelated main traffic pushing the release run out of
`--limit 1` range.

## Fallback (devops-engineer absent)

`references/release-lane.md` restates the lane semantics (PR legs vs main legs, bump
commit shape, tag format). Log the degradation and continue — the gates themselves do
not need the skill.

## On failure

Do not "fix" anything on main by hand (no chart tag edits, no manual image pushes, no
helm-upgrade). Every repair path goes back through develop and a fresh release merge.
Record the failing evidence and stop at m4.
