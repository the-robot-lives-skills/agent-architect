#!/bin/sh
# bundled/backlog-check.sh — gate verifier for nrp-content-pipeline (m2)
# Usage: {plan_root}/bundled/backlog-check.sh [backlog-file] [min-eligible]
#   default file: content/topic-backlog.md; default min: 8
# Pass (exit 0): every table data row has a numeric Score column and a Decision column
# in {proceed, refine, skip} (case-insensitive), AND at least <min-eligible> rows are
# non-skip (eligible to feed ideation).
# Expected columns (pipe-delimited): | Topic | Type | Score (/20) | Gap | Decision |
set -u
BACKLOG="${1:-content/topic-backlog.md}"
MIN="${2:-8}"
[ -s "$BACKLOG" ] || { echo "FAIL: $BACKLOG is missing or empty"; exit 1; }

awk -v min="$MIN" '
  function ltrim(s) { sub(/^[ \t]+/, "", s); return s }
  function rtrim(s) { sub(/[ \t]+$/, "", s); return s }
  BEGIN { rows = 0; eligible = 0; bad = 0 }
  /^\|/ {
    n = split($0, c, "|")
    # c[1] empty, c[2]=Topic, c[3]=Type, c[4]=Score, c[5]=Gap, c[6]=Decision
    topic = rtrim(ltrim(c[2])); score = rtrim(ltrim(c[4])); dec = tolower(rtrim(ltrim(c[6])))
    if (topic == "" || topic == "Topic") next          # header row
    if (topic ~ /^-+$/) next                            # separator row
    rows++
    if (score !~ /^[0-9]+$/) {
      printf "FAIL: row %d (%s): Score is not a number: \"%s\"\n", rows, topic, score; bad = 1; next
    }
    if (dec != "proceed" && dec != "refine" && dec != "skip") {
      printf "FAIL: row %d (%s): Decision must be proceed/refine/skip, got \"%s\"\n", rows, topic, dec; bad = 1; next
    }
    if (dec != "skip") eligible++
  }
  END {
    if (rows == 0) { print "FAIL: no data rows in backlog"; exit 1 }
    if (eligible < min) {
      printf "FAIL: %d eligible (non-skip) topics, need >= %d to fill the calendar\n", eligible, min
      exit 1
    }
    if (bad) exit 1
    printf "OK: %d backlog rows, %d eligible (need >= %d)\n", rows, eligible, min
    exit 0
  }
' "$BACKLOG"
