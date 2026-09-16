#!/bin/sh
# bundled/scorecard.sh — gate verifier for nrp-niche-validation (m5/s5)
# Usage: {plan_root}/bundled/scorecard.sh [shortlist-file]
#        (default: runs/nrp-niche-validation/latest/shortlist.md — pass the run's path)
# Pass (exit 0): every '### <niche>' block carries all six weighted dimension scores,
# a '- total:' matching the weighted arithmetic within 0.05, and a '- verdict:'
# consistent with the thresholds (>= 7.0 pursue, >= 5.0 build-when-capacity, else pass).
set -u
FILE="${1:-runs/nrp-niche-validation/latest/shortlist.md}"
[ -s "$FILE" ] || { echo "FAIL: $FILE is missing or empty"; exit 1; }

awk '
  function check() {
    n_blocks++
    missing = ""
    for (k in W) if (!(k in v)) missing = missing " " k
    if (n != 6) { printf "FAIL:%s incomplete dimensions in %s (found %d/6)\n", missing, sec, n; bad = 1; return }
    calc = 0
    for (k in W) calc += v[k] * W[k]
    diff = calc - total; if (diff < 0) diff = -diff
    if (diff > 0.05) {
      printf "FAIL: total %.2f != weighted %.2f in %s\n", total, calc, sec; bad = 1; return
    }
    if (calc >= 7.0) want = "pursue"
    else if (calc >= 5.0) want = "build-when-capacity"
    else want = "pass"
    if (verdict != want) {
      printf "FAIL: verdict '"'"'%s'"'"' inconsistent with total %.2f (expected '"'"'%s'"'"') in %s\n", verdict, calc, want, sec
      bad = 1; return
    }
    printf "OK: %s total %.2f verdict %s\n", sec, calc, verdict
  }
  BEGIN {
    W["market_size"] = 0.15; W["pain_severity"] = 0.20; W["willingness_to_pay"] = 0.20
    W["competition"] = 0.15; W["ai_fit"] = 0.15; W["your_advantage"] = 0.15
    n_blocks = 0; bad = 0; sec = ""
  }
  /^# / { next }
  /^### / { if (sec != "") check(); sec = substr($0, 5); delete v; n = 0; total = -1; verdict = ""; next }
  sec != "" && /^- [a-z_]+: / {
    line = substr($0, 3)
    idx = index(line, ":")
    key = substr(line, 1, idx - 1)
    val = substr(line, idx + 1)
    gsub(/^[ \t]+|[ \t]+$/, "", val)
    if (key in W) { v[key] = val + 0; n++ }
    else if (key == "total") total = val + 0
    else if (key == "verdict") verdict = val
  }
  END {
    if (sec != "") check()
    if (n_blocks < 1) { print "FAIL: no ### <niche> score blocks found"; exit 1 }
    if (!bad) printf "PASS: %d scored niche(s) verified\n", n_blocks
    exit bad ? 1 : 0
  }
' "$FILE"
