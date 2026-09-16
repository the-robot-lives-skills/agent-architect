#!/usr/bin/env bash
# check-budget.sh — enforce the per-commit changed-line budget for nrp-refactor.
#
# usage: check-budget.sh <repo-path> <max-changed-lines> <commits-file>
#   <repo-path>      the git repository the commits live in
#   <max-changed-lines>  budget: additions + deletions per commit (git diff --numstat)
#   <commits-file>   one sha per line, oldest first (as written by nrp-refactor s6)
#
# Exit 0 = every commit within budget. Exit 1 = at least one violation (named on stdout).
# Exit 2 = usage/file error. Uses `git show --numstat` per commit (diff vs first parent;
# works on the root commit too). Merge commits are skipped with a warning (numstat is
# meaningless across a merge); nrp-refactor migration commits are never merges.
set -euo pipefail

if [ $# -ne 3 ]; then
  echo "usage: check-budget.sh <repo-path> <max-changed-lines> <commits-file>" >&2
  exit 2
fi

repo=$1
budget=$2
list=$3

[ -d "$repo" ] || { echo "not a directory: $repo" >&2; exit 2; }
[ -f "$list" ] || { echo "no commit list: $list" >&2; exit 2; }
case "$budget" in (*[!0-9]*|'') echo "budget must be a non-negative integer: $budget" >&2; exit 2;; esac

fail=0
checked=0
while IFS= read -r sha; do
  [ -n "$sha" ] || continue
  case "$sha" in (\#*) continue;; esac
  parents=$(git -C "$repo" rev-list --parents -n 1 "$sha" | wc -w | tr -d ' ')
  if [ "$parents" -gt 2 ]; then
    echo "$sha: MERGE commit skipped (numstat meaningless across a merge)"
    continue
  fi
  n=$(git -C "$repo" show --numstat --format= "$sha" | awk '{t+=$1+$2} END {print t+0}')
  checked=$((checked + 1))
  if [ "$n" -le "$budget" ]; then
    echo "$sha: $n changed lines (budget $budget) ok"
  else
    echo "$sha: $n changed lines (budget $budget) OVER BUDGET"
    fail=1
  fi
done < "$list"

[ "$checked" -gt 0 ] || { echo "no commits checked — empty commit list?" >&2; exit 2; }
exit "$fail"
