#!/bin/sh
# list-unmerged.sh — enumerate local branches of a repo (or every checked-out
# submodule of a monorepo) relative to a base branch.
#
# usage: list-unmerged.sh <repo-path> <base-ref> [branch-name-regex]
#
# Prints one TAB-separated line per branch:
#   <branch-or-sub/path/branch> <tip-sha> <ahead> <cherry> <pinned>
#     ahead  = commits on the branch not on base (0 = history fully merged)
#     cherry = clean  — git cherry reports zero patches missing from base
#                       (squash-merge remnant or fully merged: drop candidate)
#              dirty  — the branch carries patches base does not have
#     pinned = pinned — branch is checked out in a git worktree (deletion
#                       requires tearing the worktree down first; never forced)
#              -      — not checked out anywhere
#
# If <repo-path> contains .gitmodules, every submodule that has its own .git
# is swept and branch names are prefixed "<submodule-path>/". Submodules that
# are not checked out, or lack the base ref, are reported on stderr and
# skipped.
#
# Exit 0 on success (even when zero branches match); exit 2 on usage or when
# the base ref does not resolve in a single-repo invocation.
set -eu

[ $# -ge 2 ] || { echo "usage: list-unmerged.sh <repo-path> <base-ref> [branch-name-regex]" >&2; exit 2; }
repo="$1"
base="$2"
rx="${3:-.}"

list_one() {
  _repo="$1"
  _prefix="$2"
  _pinned="$(git -C "$_repo" worktree list --porcelain | sed -n 's|^ref: refs/heads/||p' | sort)"
  _branches="$(git -C "$_repo" for-each-ref --format='%(refname:short)' refs/heads | grep -E -- "$rx" || true)"
  printf '%s\n' "$_branches" | while IFS= read -r _br; do
    [ -n "$_br" ] || continue
    _tip="$(git -C "$_repo" rev-parse --short=7 "refs/heads/$_br")"
    _ahead="$(git -C "$_repo" rev-list --count "$base..refs/heads/$_br")"
    if ! _out="$(git -C "$_repo" cherry "$base" "refs/heads/$_br" 2>/dev/null)"; then
      _ch=dirty   # unrelated history or unreadable base — never treat as clean
    else
      _miss="$(printf '%s\n' "$_out" | grep -c '^+' || true)"
      if [ "$_miss" -eq 0 ]; then _ch=clean; else _ch=dirty; fi
    fi
    if printf '%s\n' "$_pinned" | grep -Fxq "$_br"; then _pin=pinned; else _pin=-; fi
    printf '%s%s\t%s\t%s\t%s\t%s\n' "$_prefix" "$_br" "$_tip" "$_ahead" "$_ch" "$_pin"
  done
}

if [ -f "$repo/.gitmodules" ]; then
  # fleet mode: sweep every checked-out submodule of the monorepo
  git -C "$repo" config --file .gitmodules --get-regexp '\.path$' |
  while IFS=' ' read -r _key _sub; do
    [ -n "$_sub" ] || continue
    if [ ! -e "$repo/$_sub/.git" ]; then
      echo "list-unmerged.sh: submodule not checked out, skipped: $_sub" >&2
    elif ! git -C "$repo/$_sub" rev-parse --verify "$base" >/dev/null 2>&1; then
      echo "list-unmerged.sh: base '$base' missing, submodule skipped: $_sub" >&2
    else
      list_one "$repo/$_sub" "$_sub/"
    fi
  done
else
  git -C "$repo" rev-parse --verify "$base" >/dev/null 2>&1 ||
    { echo "base ref '$base' not found in $repo" >&2; exit 2; }
  list_one "$repo" ""
fi
