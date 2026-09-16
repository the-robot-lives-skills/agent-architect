#!/bin/sh
# bundled/readiness.sh — gate verifier for nrp-launch (m2/m3/m4/m5)
# Usage: {plan_root}/bundled/readiness.sh <mode> [file]
#   soft     [marketing/soft-launch-log.md]  >= 3 '- Feedback:' and >= 3 '- Quote:' lines
#   announce [marketing/announcements.md]     '## Release post' + >= 2 '## Channel:' sections,
#                                             and every '## ' section carries a utm_ link
#   live     [<runs_dir>/launch-record.md]    >= 2 '- Live URL:' lines, every one UTM-tagged
#   retro    [marketing/launch-retro.md]      '## Metrics' table with header + separator + >= 3
#                                             data rows, plus '## Carry-forward' with >= 1 entry
set -u

mode="${1:-}"
file="${2:-}"
fail() { echo "FAIL: $*"; exit 1; }

[ -n "$mode" ] || fail "usage: readiness.sh <soft|announce|live|retro> [file]"
case "$mode" in soft|announce|live|retro) ;; *) fail "unknown mode '$mode' (soft|announce|live|retro)";; esac
[ -n "$file" ] || fail "mode $mode: no file given"
[ -s "$file" ] || fail "mode $mode: '$file' is missing or empty"

case "$mode" in
  soft)
    n=$(grep -c '^- Feedback:' "$file")
    [ "$n" -ge 3 ] || fail "expected >= 3 '- Feedback:' entries, found $n"
    q=$(grep -c '^- Quote:' "$file")
    [ "$q" -ge 3 ] || fail "expected >= 3 '- Quote:' entries, found $q"
    echo "OK: soft-launch log has $n feedback entries and $q quotes"
    ;;
  announce)
    grep -q '^## Release post' "$file" || fail "no '## Release post' section"
    c=$(grep -c '^## Channel:' "$file")
    [ "$c" -ge 2 ] || fail "expected >= 2 '## Channel:' sections, found $c"
    awk '
      /^## / {
        if (sec != "" && !u) { printf "FAIL: section [%s] has no utm_ link\n", sec; bad = 1 }
        sec = $0; u = 0; n++; next
      }
      sec != "" && /utm_/ { u = 1 }
      END {
        if (sec != "" && !u) { printf "FAIL: section [%s] has no utm_ link\n", sec; bad = 1 }
        if (!bad) printf "OK: all %d announcement sections carry utm_ links\n", n
        exit bad ? 1 : 0
      }
    ' "$file" || exit 1
    ;;
  live)
    n=$(grep -c '^- Live URL:' "$file")
    [ "$n" -ge 2 ] || fail "expected >= 2 '- Live URL:' lines, found $n"
    u=$(grep -c '^- Live URL:.*utm_' "$file")
    [ "$u" -eq "$n" ] || fail "only $u of $n live URLs are UTM-tagged"
    echo "OK: launch record has $n live URLs, all UTM-tagged"
    ;;
  retro)
    grep -q '^## Metrics' "$file" || fail "no '## Metrics' section"
    grep -qE '^\|[ :|-]*-' "$file" || fail "metrics table has no separator row (|---|)"
    rows=$(awk '/^## Metrics/{m=1; next} /^## /{m=0} m && /^\| /{c++} END{print c + 0}' "$file")
    [ "$rows" -ge 4 ] || fail "expected header + >= 3 data rows under '## Metrics', found $rows table rows"
    grep -q '^## Carry-forward' "$file" || fail "no '## Carry-forward' section"
    e=$(awk '/^## Carry-forward/{c=1; next} /^## /{c=0} c && /^- /{n++} END{print n + 0}' "$file")
    [ "$e" -ge 1 ] || fail "'## Carry-forward' has no '- ' entries"
    echo "OK: retro has $((rows - 1)) metric rows and a carry-forward section"
    ;;
  *)
    fail "unknown mode '$mode' (soft|announce|live|retro)"
    ;;
esac
exit 0
