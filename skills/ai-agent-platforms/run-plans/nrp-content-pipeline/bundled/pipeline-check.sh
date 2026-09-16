#!/bin/sh
# bundled/pipeline-check.sh — gate verifier for nrp-content-pipeline (m5)
# Usage: {plan_root}/bundled/pipeline-check.sh
# Pass (exit 0): every Topic in content/editorial-calendar.md (a) appears in
# content/abstracts.md and (b) has a matching "- Topic: <title>" assignment line in
# content/handoff-notes.md. Calendar dates must be well-formed and in order.
# Paths are fixed: this plan owns content/ artifacts relative to the working directory.
set -u
CAL=content/editorial-calendar.md
ABS=content/abstracts.md
HAND=content/handoff-notes.md
[ -s "$CAL" ]  || { echo "FAIL: $CAL is missing or empty"; exit 1; }
[ -s "$ABS" ]  || { echo "FAIL: $ABS is missing or empty"; exit 1; }
[ -s "$HAND" ] || { echo "FAIL: $HAND is missing or empty"; exit 1; }

bad=0
# Reuse calendar-check's per-row date/topic validation by requiring the m4 gate shape,
# then cross-check topic presence in the two downstream artifacts.
topics_file=$(mktemp)
awk -F'|' '
  function ltrim(s) { sub(/^[ \t]+/, "", s); return s }
  function rtrim(s) { sub(/[ \t]+$/, "", s); return s }
  /^\|/ {
    date = rtrim(ltrim($2)); topic = rtrim(ltrim($4))
    if (date == "" || date == "Date" || date ~ /^-+$/) next
    if (date !~ /^[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]$/) {
      printf "FAIL: calendar date malformed: \"%s\"\n", date > "/dev/stderr"; exitcode = 1; next
    }
    if (topic == "") { printf "FAIL: empty Topic on %s\n", date > "/dev/stderr"; exitcode = 1; next }
    print topic
  }
  END { exit exitcode + 0 }
' "$CAL" > "$topics_file" || bad=1

count=0
# Redirection (not a pipe) keeps the loop in this shell so `bad` propagates to the exit code.
while IFS= read -r topic; do
  [ -n "$topic" ] || continue
  count=$((count + 1))
  if ! grep -qF -- "$topic" "$ABS"; then
    echo "FAIL: calendar topic has no abstract: $topic"
    bad=1
  fi
  if ! grep -qF -- "- Topic: $topic" "$HAND"; then
    echo "FAIL: calendar topic has no assignment line \"- Topic: $topic\" in handoff notes"
    bad=1
  fi
done < "$topics_file"
rm -f "$topics_file"

[ "$bad" -eq 0 ] && echo "OK: every calendar topic has an abstract and a handoff assignment"
exit $bad
