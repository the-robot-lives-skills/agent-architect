#!/bin/sh
# bundled/ppc-gate.sh — gate verifier for nrp-ppc-campaign (m1–m6)
# Usage: ppc-gate.sh <mode> <file> [args...]
#   aud      <audience-brief.md>               >= 2 '- Segment:', >= 5 '- Neg:', >= 2 '- Kill:' lines
#   crea     <creative-brief.md>               >= 3 '- Variant:' lines, every one carrying utm_content=
#   track    <tracking-verification.md>        '## UTM scheme' with >= 3 utm_ lines, '## Conversion tag'
#                                              with a non-empty '- Tag:' line, and a '- Verified:' line
#   settings <campaign-settings.md> <cap>      '- platform:', '- daily budget:' equal to <cap>,
#                                              '- conversion event:', '- bidding:', '- build status:'
#   pace     <spend-log.csv> <cap> <min_rows>  header exactly 'date,spend,conversions,cost_per_conv';
#                                              every data row spend <= <cap>; data rows >= <min_rows>
#   review   <scale-kill-review.md>            '## Metrics' table (header + separator + >= 2 data rows),
#                                              plus '- Decision:' and '- Approved:' lines
#   retro    <campaign-retro.md>               '## Metrics' table >= 3 data rows, '## Learnings' >= 1
#                                              entry, '## Plan feedback' >= 1 entry
set -u

mode="${1:-}"
file="${2:-}"
fail() { echo "FAIL: $*"; exit 1; }

[ -n "$mode" ] || fail "usage: ppc-gate.sh <aud|crea|track|settings|pace|review|retro> <file> [args...]"
case "$mode" in aud|crea|track|settings|pace|review|retro) ;; *) fail "unknown mode '$mode'";; esac
[ -s "$file" ] || fail "mode $mode: '$file' is missing or empty"

case "$mode" in
  aud)
    s=$(grep -c '^- Segment:' "$file")
    [ "$s" -ge 2 ] || fail "expected >= 2 '- Segment:' lines, found $s"
    n=$(grep -c '^- Neg:' "$file")
    [ "$n" -ge 5 ] || fail "expected >= 5 '- Neg:' seeds, found $n"
    k=$(grep -c '^- Kill:' "$file")
    [ "$k" -ge 2 ] || fail "expected >= 2 '- Kill:' criteria, found $k"
    echo "OK: audience brief has $s segments, $n negative seeds, $k kill criteria"
    ;;
  crea)
    v=$(grep -c '^- Variant:' "$file")
    [ "$v" -ge 3 ] || fail "expected >= 3 '- Variant:' lines, found $v"
    t=$(grep -c '^- Variant:.*utm_content=' "$file")
    [ "$t" -eq "$v" ] || fail "only $t of $v variants carry utm_content="
    echo "OK: creative brief has $v variants, all utm_content-tagged"
    ;;
  track)
    grep -q '^## UTM scheme' "$file" || fail "no '## UTM scheme' section"
    u=$(awk '/^## UTM scheme/{s=1;next} /^## /{s=0} s && /utm_/{c++} END{print c+0}' "$file")
    [ "$u" -ge 3 ] || fail "expected >= 3 utm_ lines under '## UTM scheme', found $u"
    grep -q '^## Conversion tag' "$file" || fail "no '## Conversion tag' section"
    tag=$(awk '/^## Conversion tag/{s=1;next} /^## /{s=0} s && /^- Tag:/{print $3; exit}' "$file")
    [ -n "$tag" ] || fail "'- Tag:' line missing or empty under '## Conversion tag'"
    grep -q '^- Verified:' "$file" || fail "no '- Verified:' line (tracking not verified)"
    echo "OK: tracking verification complete (tag $tag)"
    ;;
  settings)
    cap="${3:-}"
    [ -n "$cap" ] || fail "mode settings: missing cap argument"
    grep -q '^- platform:' "$file" || fail "no '- platform:' line"
    awk -v cap="$cap" '
      /^- daily budget:/ {
        found = 1
        v = $0; sub(/^- daily budget: */, "", v); gsub(/[^0-9.]/, "", v)
        if (v + 0 != cap + 0) { printf "FAIL: daily budget %s does not equal cap %s\n", v, cap; bad = 1 }
      }
      END { if (!found) { print "FAIL: no daily budget line"; exit 1 } exit bad ? 1 : 0 }
    ' "$file" || exit 1
    grep -q '^- conversion event:' "$file" || fail "no '- conversion event:' line"
    grep -q '^- bidding:' "$file" || fail "no '- bidding:' line"
    grep -q '^- build status:' "$file" || fail "no '- build status:' line"
    echo "OK: campaign settings recorded; daily budget equals cap $cap"
    ;;
  pace)
    cap="${3:-}"
    rows_req="${4:-}"
    [ -n "$cap" ] && [ -n "$rows_req" ] || fail "mode pace: usage: pace <csv> <cap> <min_rows>"
    head -1 "$file" | grep -q '^date,spend,conversions,cost_per_conv' || \
      fail "CSV header must be exactly 'date,spend,conversions,cost_per_conv'"
    awk -F, -v cap="$cap" -v req="$rows_req" '
      NR > 1 && NF >= 2 && $1 != "" {
        n++
        if ($2 + 0 > cap + 0) { printf "FAIL: row %d spend %s exceeds cap %s\n", NR, $2, cap; bad = 1 }
      }
      END {
        if (n + 0 < req + 0) { printf "FAIL: %d data rows, need >= %s\n", n, req; exit 1 }
        if (!bad) printf "OK: %d daily rows, all within cap %s\n", n, cap
        exit bad ? 1 : 0
      }
    ' "$file" || exit 1
    ;;
  review)
    grep -q '^## Metrics' "$file" || fail "no '## Metrics' section"
    grep -qE '^\|[ :|-]*-' "$file" || fail "metrics table has no separator row (|---|)"
    rows=$(awk '/^## Metrics/{m=1;next} /^## /{m=0} m && /^\| /{c++} END{print c+0}' "$file")
    [ "$rows" -ge 3 ] || fail "expected header + >= 2 data rows under '## Metrics', found $rows table rows"
    grep -q '^- Decision:' "$file" || fail "no '- Decision:' line (scale|iterate|kill)"
    grep -q '^- Approved:' "$file" || fail "no '- Approved:' line (user sign-off missing)"
    echo "OK: review has $((rows - 1)) metric rows, a decision, and user sign-off"
    ;;
  retro)
    grep -q '^## Metrics' "$file" || fail "no '## Metrics' section"
    rows=$(awk '/^## Metrics/{m=1;next} /^## /{m=0} m && /^\| /{c++} END{print c+0}' "$file")
    [ "$rows" -ge 4 ] || fail "expected header + >= 3 data rows under '## Metrics', found $rows table rows"
    l=$(awk '/^## Learnings/{s=1;next} /^## /{s=0} s && /^- /{c++} END{print c+0}' "$file")
    [ "$l" -ge 1 ] || fail "'## Learnings' has no '- ' entries"
    p=$(awk '/^## Plan feedback/{s=1;next} /^## /{s=0} s && /^- /{c++} END{print c+0}' "$file")
    [ "$p" -ge 1 ] || fail "'## Plan feedback' has no '- ' entries"
    echo "OK: retro has $((rows - 1)) metric rows, $l learning(s), $p plan-feedback item(s)"
    ;;
esac
exit 0
