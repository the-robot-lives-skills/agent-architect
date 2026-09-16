#!/bin/sh
# ticket-gate.sh — nrp-sdlc-cycle gate verifier (m2 exit gate).
# Usage: ticket-gate.sh <tickets-file>
#
# Exit 0 iff the file has >= 1 '## Ticket' section and EVERY section carries all four
# loop-ready criterion lines: Acceptance:, Telemetry:, Rollout:, Kill criteria:.
# Deleting any one line from any ticket flips the gate (anti-vibes property).
# Needs awk — declared as a required CLI utility in plan.yaml.
set -eu
[ "${1:-}" != "" ] && [ -s "$1" ] || { echo "usage: $0 <tickets-file>" >&2; exit 2; }
awk '
function fail(m) { printf "FAIL: %s\n", m > "/dev/stderr"; bad = 1; exit 1 }
function audit(   i, k, missing) {
  missing = ""
  for (i = 1; i <= nkeys; i++) {
    k = keys[i]
    if (!(k in have)) missing = missing (missing == "" ? "" : "; ") k
  }
  if (missing != "") fail("ticket " sec " (" title ") missing: " missing)
}
BEGIN { nkeys = split("Acceptance|Telemetry|Rollout|Kill criteria", keys, "|") }
/^## Ticket/ { if (sec > 0) audit(); sec++; title = $0; for (k in have) delete have[k]; next }
sec > 0 && /^[A-Za-z][A-Za-z ]*:/ { k = $0; sub(/:.*/, "", k); have[k] = 1 }
END {
  if (bad) exit 1
  if (sec == 0) fail("no ^## Ticket sections found")
  audit()
  printf "OK: %d loop-ready ticket(s)\n", sec
}
' "$1"
