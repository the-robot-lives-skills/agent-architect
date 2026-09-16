#!/usr/bin/env bash
# check_goal_registry.sh — goal registry shape validator for nrp-site-walkthrough.
#
# Usage: check_goal_registry.sh <goals-dir>
#   e.g. check_goal_registry.sh .npl/sites/app.example.com/goals
#
# Exits 0 iff <goals-dir> holds at least one goals/*.yaml and every file carries:
#   - a top-level `preconditions:` key
#   - at least 2 flow steps (lines matching `^  - id:`)
#   - at least one `on_failure:` fallback edge
#   - a top-level `success_criteria:` key
#   - a terminal step with `result: success`
# Prints one FAIL line per violation (and an OK line per passing goal); nonzero exit
# when anything fails. Stdlib-only — no YAML parser dependency.
set -u

dir="${1:-}"
if [ -z "$dir" ] || [ ! -d "$dir" ]; then
  echo "FAIL: '$dir' is not a directory"
  echo "usage: check_goal_registry.sh <goals-dir>"
  exit 1
fi

shopt -s nullglob
goals=("$dir"/*.yaml)
if [ "${#goals[@]}" -eq 0 ]; then
  echo "FAIL: no goal YAMLs found in '$dir'"
  exit 1
fi

rc=0
for f in "${goals[@]}"; do
  g=$(basename "$f")
  ok=1

  grep -q '^preconditions:' "$f" || { echo "FAIL: $g missing preconditions"; ok=0; }
  grep -q '^success_criteria:' "$f" || { echo "FAIL: $g missing success_criteria"; ok=0; }

  n=$(grep -c '^  - id:' "$f")
  if [ "$n" -lt 2 ]; then
    echo "FAIL: $g has only $n flow step(s) (need >=2)"
    ok=0
  fi

  grep -q 'on_failure:' "$f" || { echo "FAIL: $g has no on_failure fallback edge"; ok=0; }
  grep -q 'result: success' "$f" || { echo "FAIL: $g has no terminal 'result: success' step"; ok=0; }

  if [ "$ok" -eq 1 ]; then
    echo "OK: $g ($n flow steps)"
  else
    rc=1
  fi
done

exit $rc
