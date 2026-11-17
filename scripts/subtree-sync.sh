#!/usr/bin/env bash
# subtree-sync.sh — push adopted skill subtrees to their the-robot-lives-skills mirrors.
#
# Usage:
#   scripts/subtree-sync.sh [all | <category>/<skill>…] [--dry-run]
#
# Reads scripts/subtrees.tsv (written by promote-skill.sh). Per entry runs:
#   git subtree push --prefix=<prefix> git@github.com:<repo>.git <branch>
# On a non-fast-forward rejection, names the entry with the exact
# `git subtree pull --prefix=<prefix> <url> <branch> --squash` command to run first.
# Exits non-zero if any entry fails.

set -euo pipefail

die()  { printf 'ERROR: %s\n' "$*" >&2; exit 1; }
info() { printf '%s\n' "$*"; }

usage() {
  cat <<'EOF'
subtree-sync.sh — push promoted skill subtrees to their mirror repos.

Usage:
  scripts/subtree-sync.sh all [--dry-run]
  scripts/subtree-sync.sh <category>/<skill> [<category>/<skill>…] [--dry-run]

Registry: scripts/subtrees.tsv (columns: prefix, repo, visibility, branch, graft_sha).
EOF
}

DRY_RUN=0
TARGETS=""
for arg in "$@"; do
  case "$arg" in
    --dry-run) DRY_RUN=1 ;;
    -h|--help) usage; exit 0 ;;
    -*) die "unknown option: $arg (see --help)" ;;
    *) TARGETS="${TARGETS}${arg}"$'\n' ;;
  esac
done

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(git -C "$SCRIPT_DIR" rev-parse --show-toplevel 2>/dev/null)" || die "not inside a git repo (run from the skills repo)"
TSV="$ROOT/scripts/subtrees.tsv"

[[ -f "$TSV" ]] || die "no registry at scripts/subtrees.tsv — nothing promoted yet (run promote-skill.sh first)"

REG_PREFIXES="$(tail -n +2 "$TSV" | awk -F'\t' 'NF>=2 && $1!="" && $1!~/^#/ {print $1}' | sort -u)"
N_ROWS="$(printf '%s' "$REG_PREFIXES" | grep -c . || true)"
if [[ "$N_ROWS" -eq 0 ]]; then
  info "registry has no entries — nothing to sync"
  exit 0
fi

# ---------- resolve selection ----------
SELECTED=""
MISSED=""
if printf '%s' "$TARGETS" | grep -q '^all$'; then
  SELECTED="$REG_PREFIXES"
else
  [[ -n "$TARGETS" ]] || { usage >&2; exit 1; }
  while IFS= read -r t; do
    [[ -n "$t" ]] || continue
    t="${t#skills/}"
    p="skills/$t"
    if printf '%s' "$REG_PREFIXES" | grep -Fxq "$p"; then
      SELECTED="${SELECTED}${p}"$'\n'
    else
      MISSED="${MISSED}${p}"$'\n'
    fi
  done <<< "$TARGETS"
fi
[[ -n "$SELECTED" ]] || die "no requested entry is in the registry:$(printf '\n%s' "$MISSED" | sed 's/^/  /')"

# ---------- push loop ----------
OUT="$(mktemp "${TMPDIR:-/tmp}/subtree-sync.XXXXXX")"
trap 'rm -f "$OUT"' EXIT

OK_N=0
FAIL_N=0
FAIL_SUMMARY=""

while IFS= read -r prefix; do
  [[ -n "$prefix" ]] || continue
  ROW="$(awk -F'\t' -v p="$prefix" '$1==p{print $2"\t"$3"\t"$4; exit}' "$TSV")"
  repo="$(printf '%s' "$ROW" | cut -f1)"
  vis="$(printf '%s' "$ROW" | cut -f2)"
  branch="$(printf '%s' "$ROW" | cut -f3)"
  if [[ -z "$repo" ]]; then
    FAIL_N=$((FAIL_N + 1))
    FAIL_SUMMARY="${FAIL_SUMMARY}  FAILED: $prefix — registry row incomplete"$'\n'
    continue
  fi
  BR="${branch:-main}"
  URL="git@github.com:${repo}.git"
  if [[ "$DRY_RUN" -eq 1 ]]; then
    info "  [dry-run] git subtree push --prefix=$prefix $URL $BR   (visibility: ${vis:-?})"
    OK_N=$((OK_N + 1))
    continue
  fi
  : > "$OUT"
  if git -C "$ROOT" subtree push --prefix="$prefix" "$URL" "$BR" >"$OUT" 2>&1; then
    info "  pushed: $prefix → $repo ($BR)"
    OK_N=$((OK_N + 1))
  else
    FAIL_N=$((FAIL_N + 1))
    if grep -qiE 'non-fast-forward|not a fast-forward|fetch first|rejected' "$OUT"; then
      FAIL_SUMMARY="${FAIL_SUMMARY}  NEEDS PULL FIRST: $prefix — git subtree pull --prefix=$prefix $URL $BR --squash"$'\n'
    else
      FAIL_SUMMARY="${FAIL_SUMMARY}  FAILED: $prefix → $repo ($BR) — last output:"$'\n'"$(tail -n 3 "$OUT" | sed 's/^/    /')"$'\n'
    fi
  fi
done <<< "$SELECTED"

# ---------- summary ----------
if [[ "$DRY_RUN" -eq 1 ]]; then
  info "sync summary (dry-run): $OK_N command(s) would run — nothing pushed"
  if [[ -n "$MISSED" ]]; then
    info "not in registry (would be skipped):"
    printf '%s' "$MISSED" | sed 's/^/  /'
  fi
  [[ -z "$MISSED" ]] || exit 1
  exit 0
fi

info "sync summary: $OK_N pushed, $FAIL_N failed"
if [[ -n "$FAIL_SUMMARY" ]]; then
  info "failures:"
  printf '%s' "$FAIL_SUMMARY"
fi
if [[ -n "$MISSED" ]]; then
  info "not in registry:"
  printf '%s' "$MISSED" | sed 's/^/  /'
fi
[[ "$FAIL_N" -eq 0 ]] || exit 1
exit 0
