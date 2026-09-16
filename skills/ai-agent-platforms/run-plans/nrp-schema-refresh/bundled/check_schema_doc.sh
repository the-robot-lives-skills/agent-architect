#!/usr/bin/env bash
# check_schema_doc.sh — mechanical conformance gate for nrp-schema-refresh (m3/m4 gates)
#
# usage: check_schema_doc.sh <path/to/PROJ-SCHEMA.md>
#
# Verifies, printing PASS/FAIL lines (FAIL ⇒ nonzero exit at the end):
#   1. a ```mermaid fence with an erDiagram block AND a ```plantuml fence with @startuml
#   2. zero `modified_at` occurrences (convention is updated_at)
#   3. mermaid erDiagram entity names == `### table_name` section names (sorted comm diff)
#   4. relative .md links in the doc resolve (anchors stripped; http(s) ignored)
#   5. main doc < 500 lines; docs/schema/*.md each < 200 lines (absent dir passes)
#   6. sibling <stem>.summary.md exists, non-empty, has an erDiagram, no ```plantuml
#
# stdlib-only (grep/sed/awk/find/comm). Output is for the run log.

set -u
doc="${1:?usage: check_schema_doc.sh <path/to/PROJ-SCHEMA.md>}"
fail=0
note_fail() { echo "FAIL: $*"; fail=1; }

[ -f "$doc" ] || { echo "FAIL: not a file: $doc"; exit 1; }
[ -s "$doc" ] || { echo "FAIL: empty file: $doc"; exit 1; }
dir="$(cd "$(dirname "$doc")" && pwd)"

# 1. dual ERDs -----------------------------------------------------------------
if grep -q '^```mermaid' "$doc" && grep -q 'erDiagram' "$doc"; then
  echo "PASS: mermaid erDiagram present"
else
  note_fail "no mermaid erDiagram block"
fi
if grep -q '^```plantuml' "$doc" && grep -q '@startuml' "$doc"; then
  echo "PASS: plantuml ERD present"
else
  note_fail "no plantuml ERD block"
fi

# 2. timestamp convention ------------------------------------------------------
n="$(grep -c 'modified_at' "$doc" || true)"
if [ "$n" = "0" ]; then
  echo "PASS: updated_at convention (0 modified_at occurrences)"
else
  note_fail "$n 'modified_at' occurrences — convention is updated_at"
fi

# 3. ERD coverage equality -----------------------------------------------------
# mermaid entities: lines like `    table_name {` inside ```mermaid fences
entities="$(awk '
  /^```mermaid/ {m=1; next}
  m && /^```/   {m=0; next}
  m && /^[[:space:]]*[A-Za-z_][A-Za-z0-9_]*[[:space:]]*\{[[:space:]]*$/ {
    sub(/[[:space:]]*\{[[:space:]]*$/, ""); gsub(/^[[:space:]]+/, ""); print
  }' "$doc" | sort -u)"
sections="$(grep -E '^### [a-z0-9_]+[[:space:]]*$' "$doc" | sed 's/^### //;s/[[:space:]]*$//' | sort -u)"
ne="$(printf '%s\n' "$entities" | grep -c . || true)"
ns="$(printf '%s\n' "$sections" | grep -c . || true)"
if [ "$ne" -lt 1 ]; then
  note_fail "no entities parsed from mermaid erDiagram — cannot prove coverage"
else
  only_erd="$(comm -23 <(printf '%s\n' "$entities") <(printf '%s\n' "$sections") | grep . || true)"
  only_sec="$(comm -13 <(printf '%s\n' "$entities") <(printf '%s\n' "$sections") | grep . || true)"
  if [ -z "$only_erd" ] && [ -z "$only_sec" ]; then
    echo "PASS: ERD/section coverage equal ($ne entities = $ns sections)"
  else
    [ -n "$only_erd" ] && { echo "FAIL: in ERD, missing ### section:"; echo "$only_erd"; }
    [ -n "$only_sec" ] && { echo "FAIL: has ### section, missing from ERD:"; echo "$only_sec"; }
    fail=1
  fi
fi

# 4. relative .md links resolve ------------------------------------------------
bad_links="$(grep -oE '\]\([^)]+\.md\)' "$doc" | sed 's/^](//;s/)$//' \
  | grep -v '^https\?://' | sort -u \
  | while IFS= read -r f; do
      p="${f%%#*}"
      [ -e "$dir/$p" ] || echo "unresolved: $f"
    done)"
if [ -z "$bad_links" ]; then
  echo "PASS: all relative .md links resolve"
else
  echo "FAIL: unresolved links:"; echo "$bad_links"; fail=1
fi

# 5. size bounds ---------------------------------------------------------------
lines="$(wc -l < "$doc" | tr -d ' ')"
if [ "$lines" -lt 500 ]; then
  echo "PASS: main doc $lines lines (< 500)"
else
  note_fail "main doc is $lines lines (>= 500) — extract domains to docs/schema/"
fi
over="$(find "$dir/schema" -name '*.md' -type f 2>/dev/null \
  | while IFS= read -r f; do
      [ "$(wc -l < "$f" | tr -d ' ')" -lt 200 ] || echo "over-bound: $f"
    done)"
if [ -z "$over" ]; then
  echo "PASS: schema/*.md overflow files within 200-line bound (dir absent = vacuous pass)"
else
  echo "FAIL: overflow files over bound:"; echo "$over"; fail=1
fi

# 6. summary companion ---------------------------------------------------------
summary="${doc%.md}.summary.md"
if [ ! -f "$summary" ]; then
  note_fail "missing summary companion: $summary"
else
  [ -s "$summary" ] || note_fail "summary companion is empty: $summary"
  if grep -q 'erDiagram' "$summary"; then
    echo "PASS: summary companion carries an erDiagram"
  else
    note_fail "summary companion has no erDiagram"
  fi
  if grep -q '^```plantuml' "$summary"; then
    note_fail "summary companion must not contain plantuml (Mermaid-only)"
  else
    echo "PASS: summary companion is Mermaid-only"
  fi
fi

echo "---"
if [ "$fail" = "0" ]; then
  echo "PASS: $doc is contract-conformant"
  exit 0
else
  echo "FAIL: $doc is not contract-conformant"
  exit 1
fi
