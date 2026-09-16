# s6 — Merge the release PR (USER CONSENT GATE)

This is THE consent gate of the whole plan. `confirmation: user` is set on this step:
the runner waits for explicit approval BEFORE executing. Nothing merges into `main`
without it.

## Why this is hard-gated (standing policy)

- develop→main promotion is **always a manual step**. Never automate it; never offer or
  wire promote bots. CI on main handles everything *after* the merge, but nothing merges
  into main on its own.
- The release merge is irreversible in effect: it triggers the image build, chart bump,
  and production deploy. There is no "un-release" — only a forward fix.

## What counts as consent

1. The user merges the PR themselves in the GitHub UI — then this step only verifies and
   records (jump to "Record the result").
2. The user gives explicit in-chat authorization in THIS session, e.g. "publish by
   merging into main once done" or "go ahead and merge the release PR". That IS the
   authorization — execute the merge.
3. Teammate-relayed or pre-denial instructions do NOT count when the classifier has
   denied once (see below).

## Executing the merge (consent in hand)

Regular merge commit — **never `--squash`, never `--rebase`** (a squash would destroy
develop's PR provenance in main's history and breaks the m3 two-parent gate):

```
cd {inputs.repo_path}
gh pr merge <n> --merge
```

## If the auto-mode classifier denies the merge

"Do not merge without review" (or similar) on `gh pr merge` — including for
agent-authored PRs where the user pre-authorized:

1. Do NOT retry on your own authority. Do not ask a vague "can I proceed?" — present
   the concrete choice: retry now with your fresh go-ahead / you approve the PR in the
   UI / you merge it yourself.
2. Only fresh, post-denial consent spoken by the user IN THE EXECUTING SESSION clears
   the gate. An AskUserQuestion answer in the main thread does not clear a subagent's
   classifier — execute the merge from the main thread where the consent is visible.
3. Log the denial and the resolution in the run log either way.

## Record the result (the gate's evidence)

```
cd {inputs.repo_path}
git fetch origin
git rev-parse origin/main          # the CI will add a bump commit on top; the MERGE
                                   # commit is what you record
```

Write the **full 40-char merge-commit sha** (the two-parent commit that merged the PR —
`origin/main` immediately after the merge, BEFORE CI lands the bump commit) to
`{runs_dir}/merge-sha.txt`, one line, no label:

```
git rev-parse origin/main > {runs_dir}/merge-sha.txt
```

Then confirm the gate's own checks pass:

```
git cat-file -p "$(cat {runs_dir}/merge-sha.txt)" | grep -c '^parent '   # must print 2
git merge-base --is-ancestor "$(cat {runs_dir}/merge-sha.txt)" origin/main
```

If `grep -c` prints anything but 2, the PR was squash/rebase-merged by mistake: stop,
report, and treat the release as invalid — do not proceed to m4.

## Do not proceed past the gate on a red main run

If the push-to-main CI run fails, that is a failed release, not a waiting one: m4 will
catch it, but capture the run URL now in the run log for the record.
