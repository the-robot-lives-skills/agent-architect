#!/bin/sh
# arch-check.sh — mechanical conformance checks for the PROJ-ARCH contract
# (the update-arch-doc structure contract, promoted into nrp-arch-refresh).
#
# usage: arch-check.sh <repo_root> [--require-plantuml]
#
# Checks:
#   1. docs/PROJ-ARCH.md exists, is under 300 lines, carries a ```mermaid fence
#   2. no '## ' section in the main doc spans more than 15 lines
#   3. docs/arch/ exists; every docs/arch/*.md is non-empty, under 200 lines,
#      carries a ```mermaid fence (and a ```plantuml fence with
#      --require-plantuml)
#   4. relative markdown links in the main doc and arch files resolve
#
# Prints one FAIL line per violation. Exit 0 = all green, 1 = any FAIL,
# 2 = usage error.
#
# POSIX sh; stdlib only (grep, awk, wc, sed, dirname, test).

set -u

repo="${1:-}"
[ -n "$repo" ] || { echo "usage: arch-check.sh <repo_root> [--require-plantuml]"; exit 2; }
[ -d "$repo" ] || { echo "FAIL: repo root '$repo' is not a directory"; exit 2; }
[ "${2:-}" = "--require-plantuml" ] && pair=1 || pair=0

main="$repo/docs/PROJ-ARCH.md"
[ -f "$main" ] || { echo "FAIL: $main missing"; exit 1; }

fail=0

# --- 1. main doc size + diagram ---
lines=$(wc -l < "$main" | tr -d ' ')
[ "$lines" -lt 300 ] || { echo "FAIL: main doc is $lines lines (limit 300)"; fail=1; }

grep -q '```mermaid' "$main" || { echo 'FAIL: main doc has no ```mermaid diagram'; fail=1; }

# --- 2. per-section size (## heading to next ## heading, 15-line budget) ---
sec_check=$(awk '
  /^## / { if (n > 15) printf "FAIL: main section \"%s\" spans %d lines (limit 15)\n", sec, n; n = 0; sec = $0; next }
  { n++ }
  END { if (n > 15) printf "FAIL: main section \"%s\" spans %d lines (limit 15)\n", sec, n }
' "$main")
[ -z "$sec_check" ] || { echo "$sec_check"; fail=1; }

# --- 3. arch/ section files ---
arch_dir="$repo/docs/arch"
if [ -d "$arch_dir" ]; then
  for f in "$arch_dir"/*.md; do
    [ -e "$f" ] || continue
    [ -s "$f" ] || { echo "FAIL: $f is empty"; fail=1; }
    l=$(wc -l < "$f" | tr -d ' ')
    [ "$l" -lt 200 ] || { echo "FAIL: $f is $l lines (limit 200)"; fail=1; }
    grep -q '```mermaid' "$f" || { echo "FAIL: $f has no \`\`\`mermaid diagram"; fail=1; }
    if [ "$pair" -eq 1 ]; then
      grep -q '```plantuml' "$f" || { echo "FAIL: $f has no \`\`\`plantuml diagram (--require-plantuml)"; fail=1; }
    fi
  done
else
  echo "FAIL: $arch_dir missing (sections must be extracted out of the main doc)"
  fail=1
fi

# --- 4. relative markdown links resolve ---
# (fails are collected in a temp file: some /bin/sh builds reject `case`
# inside $( ) command substitution, so no substitution wraps this loop)
link_tmp=$(mktemp) || exit 2
for f in "$main" "$arch_dir"/*.md; do
  [ -e "$f" ] || continue
  dir=$(dirname "$f")
  grep -oE '\]\([^)]+\)' "$f" 2>/dev/null | sed 's/^](//; s/)$//' | while IFS= read -r link; do
    case "$link" in http://*|https://*|\#*|mailto:*) continue ;; esac
    target="${link%%#*}"
    [ -n "$target" ] || continue
    [ -e "$dir/$target" ] || echo "FAIL: broken link \"$link\" in $f" >> "$link_tmp"
  done
done
if [ -s "$link_tmp" ]; then
  cat "$link_tmp"
  fail=1
fi
rm -f "$link_tmp"

if [ "$fail" -eq 0 ]; then
  echo "arch-check: PASS ($main + $arch_dir)"
  exit 0
fi
echo "arch-check: FAIL"
exit 1
