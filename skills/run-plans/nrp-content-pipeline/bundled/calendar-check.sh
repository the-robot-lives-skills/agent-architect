#!/bin/sh
# bundled/calendar-check.sh — gate verifier for nrp-content-pipeline (m4)
# Usage: {plan_root}/bundled/calendar-check.sh [calendar-file] [min-slots]
#   default file: content/editorial-calendar.md; default min: 8
# Pass (exit 0): at least <min-slots> data rows, each with a valid YYYY-MM-DD date,
# a non-empty Topic, and a non-empty Channel cell, in non-decreasing date order.
# Expected columns (pipe-delimited): | Date | Week | Topic | Channel(s) | Status |
set -u
CAL="${1:-content/editorial-calendar.md}"
MIN="${2:-8}"
[ -s "$CAL" ] || { echo "FAIL: $CAL is missing or empty"; exit 1; }

awk -v min="$MIN" '
  function ltrim(s) { sub(/^[ \t]+/, "", s); return s }
  function rtrim(s) { sub(/[ \t]+$/, "", s); return s }
  BEGIN { rows = 0; bad = 0; prev = "" }
  /^\|/ {
    n = split($0, c, "|")
    # c[1] empty, c[2]=Date, c[3]=Week, c[4]=Topic, c[5]=Channel(s), c[6]=Status
    date = rtrim(ltrim(c[2])); topic = rtrim(ltrim(c[4])); chan = rtrim(ltrim(c[5]))
    if (date == "" || date == "Date") next             # header row
    if (date ~ /^-+$/) next                             # separator row
    rows++
    if (date !~ /^[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]$/) {
      printf "FAIL: row %d: date is not YYYY-MM-DD: \"%s\"\n", rows, date; bad = 1; next
    }
    if (topic == "") { printf "FAIL: row %d (%s): empty Topic\n", rows, date; bad = 1 }
    if (chan == "") { printf "FAIL: row %d (%s): empty Channel\n", rows, date; bad = 1 }
    if (prev != "" && date < prev) {
      printf "FAIL: row %d: date %s is out of order (previous %s)\n", rows, date, prev; bad = 1
    }
    prev = date
  }
  END {
    if (rows < min) {
      printf "FAIL: %d calendar slots, need >= %d for the full horizon\n", rows, min
      exit 1
    }
    if (bad) exit 1
    printf "OK: %d calendar slots, all dated and channel-assigned\n", rows
    exit 0
  }
' "$CAL"
