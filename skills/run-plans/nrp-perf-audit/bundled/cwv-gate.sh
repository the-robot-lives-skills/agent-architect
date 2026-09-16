#!/usr/bin/env bash
# cwv-gate.sh — mechanical gates for the nrp-perf-audit measurement spine.
# Bash + awk stdlib only. Subcommands:
#   validate <cwv-results.csv>
#       Exit 0 iff the CSV has header route,metric,value and every route present
#       carries numeric lcp_ms, inp_ms, and cls rows. Gate for m2.
#   verdicts <cwv-results.csv> <lcp_ms> <inp_ms> <cls_max>
#       Print route,metric,value,threshold,verdict rows computed against the given
#       thresholds. ALWAYS exits 0 — a FAIL verdict is data, not a gate failure.
#   report-check <report.md> <cwv-results.csv>
#       Exit 0 iff every route in the CSV is named in the report and the report
#       contains PASS/FAIL verdict tokens. Gate for m5 / acceptance.
set -u

usage() {
  echo "usage: cwv-gate.sh validate <cwv-results.csv>"
  echo "       cwv-gate.sh verdicts <cwv-results.csv> <lcp_ms> <inp_ms> <cls_max>"
  echo "       cwv-gate.sh report-check <report.md> <cwv-results.csv>"
  exit 2
}

routes_in() { tail -n +2 "$1" | cut -d, -f1 | grep -v '^$' | sort -u; }

[ $# -ge 2 ] || usage
cmd=$1; shift

case "$cmd" in
  validate)
    csv=$1
    [ -s "$csv" ] || { echo "FAIL: $csv missing or empty"; exit 1; }
    head -n 1 "$csv" | grep -q '^route,metric,value$' || { echo "FAIL: header must be route,metric,value"; exit 1; }
    fail=0
    empty=$(tail -n +2 "$csv" | grep -cv '^$' || true)
    [ "${empty:-0}" -ge 3 ] || { echo "FAIL: fewer than 3 data rows (need lcp_ms+inp_ms+cls for at least one route)"; exit 1; }
    for r in $(routes_in "$csv"); do
      for m in lcp_ms inp_ms cls; do
        v=$(awk -F, -v r="$r" -v m="$m" '$1==r && $2==m {print $3}' "$csv")
        if [ -z "$v" ]; then
          echo "FAIL: route '$r' missing metric '$m'"; fail=1
        elif ! echo "$v" | grep -Eq '^[0-9]+(\.[0-9]+)?$'; then
          echo "FAIL: route '$r' metric '$m' non-numeric value '$v'"; fail=1
        fi
      done
    done
    if [ "$fail" -eq 0 ]; then echo "OK: cwv-results.csv complete and numeric"; fi
    exit $fail
    ;;
  verdicts)
    [ $# -ge 4 ] || usage
    csv=$1; lcp_t=$2; inp_t=$3; cls_t=$4
    echo "route,metric,value,threshold,verdict"
    tail -n +2 "$csv" | grep -v '^$' | while IFS=, read -r r m v; do
      case "$m" in
        lcp_ms) t=$lcp_t ;;
        inp_ms) t=$inp_t ;;
        cls)    t=$cls_t ;;
        *)      t="" ;;
      esac
      if [ -n "$t" ] && awk -v a="$v" -v b="$t" 'BEGIN { exit !(a <= b) }'; then
        echo "$r,$m,$v,$t,PASS"
      else
        echo "$r,$m,$v,${t:-?},FAIL"
      fi
    done
    exit 0
    ;;
  report-check)
    report=$1; csv=$2
    [ -s "$report" ] || { echo "FAIL: report $report missing or empty"; exit 1; }
    fail=0
    for r in $(routes_in "$csv"); do
      grep -q -- "$r" "$report" || { echo "FAIL: report has no verdict line for route '$r'"; fail=1; }
    done
    grep -qE '(PASS|FAIL)' "$report" || { echo "FAIL: report contains no PASS/FAIL verdict tokens"; fail=1; }
    if [ "$fail" -eq 0 ]; then echo "OK: report covers every scoped route with verdicts"; fi
    exit $fail
    ;;
  *) usage ;;
esac
