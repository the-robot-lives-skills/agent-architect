#!/bin/sh
# bundled/scorecard.sh — gate verifier for nrp-marketing-plan (m2/m3)
# Usage: {plan_root}/bundled/scorecard.sh [plan-file]   (default: marketing/plan.md)
# Pass (exit 0): >= 2 '## Channel' sections, each listing '- Owner:', '- Budget:', '- KPI:'.
set -u
PLAN="${1:-marketing/plan.md}"
[ -s "$PLAN" ] || { echo "FAIL: $PLAN is missing or empty"; exit 1; }

n=$(grep -c '^## Channel' "$PLAN")
if [ "$n" -lt 2 ]; then
  echo "FAIL: expected >= 2 '## Channel' sections, found $n"
  exit 1
fi

awk '
  function report(sec) {
    missing = ""
    if (!o[sec]) missing = missing " Owner"
    if (!b[sec]) missing = missing " Budget"
    if (!k[sec]) missing = missing " KPI"
    printf "FAIL:%s in %s\n", missing, sec
    bad = 1
  }
  /^## Channel/ { sec = $0; seen[sec] = 1; o[sec] = b[sec] = k[sec] = 0; next }
  sec != "" && /^- Owner:/  { o[sec] = 1 }
  sec != "" && /^- Budget:/ { b[sec] = 1 }
  sec != "" && /^- KPI:/    { k[sec] = 1 }
  END {
    total = 0
    for (s in seen) { total++; if (!o[s] || !b[s] || !k[s]) report(s) }
    if (!bad) printf "OK: %d channel sections complete\n", total
    exit bad ? 1 : 0
  }
' "$PLAN"
