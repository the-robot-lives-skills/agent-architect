#!/bin/sh
# coverage-check.sh — excoveralls.json line-coverage math for nrp-coverage-campaign gates.
# Line coverage = covered relevant lines / total relevant lines in the "TOTAL" entry
# (value > 0 covered, 0 missed, null irrelevant).
#
# Usage:
#   coverage-check.sh total <report.json>         print TOTAL line-coverage percentage (e.g. 78.6)
#   coverage-check.sh gate  <report.json> <min>   exit 0 iff pct >= <min>
#   coverage-check.sh cmp   <final.json> <base>   exit 0 iff final pct >= baseline pct
#   coverage-check.sh waves <dir> <n>             exit 0 iff <dir>/wave-1..wave-<n>/excoveralls.json all exist
#   coverage-check.sh                             show this usage (exit 2)
set -eu
[ $# -ge 1 ] || { sed -n '2,12p' "$0"; exit 2; }
cmd=$1
case $cmd in
  total)
    [ $# -eq 2 ] || exit 2
    # Buffer the whole file (TOTAL's object may straddle lines or the JSON may be one line),
    # then take the first [...] after "name": "TOTAL" — coverage arrays hold only numbers and nulls.
    awk '
      { buf = buf $0 "\n" }
      END {
        if (!match(buf, /"name"[ \t]*:[ \t]*"TOTAL"/)) exit 3
        tail = substr(buf, RSTART + RLENGTH)
        if (!match(tail, /\[[^]]*\]/)) exit 3
        arr = substr(tail, RSTART + 1, RLENGTH - 2)
        n = split(arr, a, ",")
        for (i = 1; i <= n; i++) {
          v = a[i]; gsub(/[ \t]/, "", v)
          if (v == "" || v == "null") continue
          total++
          if (v + 0 > 0) cov++
        }
        if (total == 0) exit 3
        printf "%.1f\n", cov * 100 / total
      }
    ' "$2"
    ;;
  gate)
    [ $# -eq 3 ] || exit 2
    pct=$("$0" total "$2")
    awk -v p="$pct" -v m="$3" 'BEGIN { exit !(p >= m) }'
    ;;
  cmp)
    [ $# -eq 3 ] || exit 2
    f=$("$0" total "$2"); b=$("$0" total "$3")
    awk -v f="$f" -v b="$b" 'BEGIN { exit !(f >= b) }'
    ;;
  waves)
    [ $# -eq 3 ] || exit 2
    dir=$2; n=$3; i=1
    while [ "$i" -le "$n" ]; do
      [ -s "$dir/wave-$i/excoveralls.json" ] || exit 1
      i=$((i + 1))
    done
    ;;
  *)
    sed -n '2,12p' "$0"; exit 2
    ;;
esac
