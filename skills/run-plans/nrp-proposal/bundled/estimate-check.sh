#!/bin/sh
# estimate-check.sh — nrp-proposal m2 gate verifier.
# Usage: estimate-check.sh <estimate.md>
# Exits 0 only when:
#   1. the work breakdown has >=1 '| T<n>' row with numeric Expected h and Rate,
#   2. 'Total base:' equals sum(Expected h x Rate) within 0.5,
#   3. 'Branch:' and 'Trigger:' lines exist and are non-empty.
set -u

if [ $# -ne 1 ]; then
  echo "usage: estimate-check.sh <estimate.md>" >&2
  exit 2
fi

file=$1
[ -s "$file" ] || { echo "estimate-check: file '$file' missing or empty" >&2; exit 2; }

awk -v file="$file" '
  /^\| T[0-9]+/ {
    # columns: | ID | Task | Opt | Likely | Pess | Expected h | Rate |
    n = split($0, c, "|")
    # c[1] is empty (leading |); c[2]=ID c[3]=Task c[4]=Opt c[5]=Likely c[6]=Pess c[7]=Expected c[8]=Rate
    if (n < 8) next
    h = c[7]; r = c[8]
    gsub(/[[:space:]]/, "", h); gsub(/[[:space:]]/, "", r)
    gsub(/[$,]/, "", r)
    if (h ~ /^[0-9]+(\.[0-9]+)?$/ && r ~ /^[0-9]+(\.[0-9]+)?$/) {
      rows++; sum += h * r
    }
  }
  /^[Tt]otal base:/ {
    line = $0
    sub(/^[Tt]otal base:[^0-9]*/, "", line)
    gsub(/[[:space:]]/, "", line); gsub(/[$,]/, "", line)
    if (line ~ /^[0-9]+(\.[0-9]+)?$/) stated = line + 0
  }
  /^Branch:/ { b = $0; sub(/^Branch:[[:space:]]*/, "", b) }
  /^Trigger:/ { t = $0; sub(/^Trigger:[[:space:]]*/, "", t) }
  END {
    rc = 0
    if (rows < 1) { print "estimate-check: no priced task rows (| T<n> with Expected h and Rate)" > "/dev/stderr"; rc = 1 }
    if (stated == 0 && stated != sum) { print "estimate-check: no numeric \"Total base:\" line" > "/dev/stderr"; rc = 1 }
    else if (stated == 0 && rows >= 1) { }
    if (rows >= 1 && stated != "" && (stated < sum - 0.5 || stated > sum + 0.5)) {
      printf "estimate-check: Total base %.2f != computed %.2f\n", stated, sum > "/dev/stderr"; rc = 1
    }
    if (b == "") { print "estimate-check: missing or empty \"Branch:\" line" > "/dev/stderr"; rc = 1 }
    if (t == "") { print "estimate-check: missing or empty \"Trigger:\" line" > "/dev/stderr"; rc = 1 }
    if (rc == 0) printf "estimate-check: OK — %d task rows, base %.2f, branch: %s\n", rows, stated, b
    exit rc
  }
' "$file"
