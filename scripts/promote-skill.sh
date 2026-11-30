#!/usr/bin/env bash
# promote-skill.sh — split skills/<category>/<skill> into its own repo in the
# the-robot-lives-skills org, then adopt it back as a subtree and register it.
#
# Usage:
#   scripts/promote-skill.sh <category>/<skill> [--public|--private] [--dry-run] [--yes] [--prefix-override <dir>]
#
# Sequence (real mode, aborts on any failed step):
#   1. git subtree split --prefix=<prefix> -b split/<skill>
#   2. gh repo create the-robot-lives-skills/<skill> --<visibility> --description "<desc>"
#   3. git push git@github.com:the-robot-lives-skills/<skill>.git split/<skill>:main
#   4. git rm -r <prefix> + commit (untrack prior to adoption)
#   5. git subtree add --prefix=<prefix> split/<skill> --squash
#   6. git branch -D split/<skill>
#   7. verify tree unchanged + append registry line to scripts/subtrees.tsv
#
# Prep files (README.md; LICENSE when --public) must ALREADY be committed in the
# skill dir — this script verifies their presence, never creates them.
# Generated gh description = first sentence of SKILL.md frontmatter description,
# single line, truncated to 120 chars.

set -euo pipefail

ORG="the-robot-lives-skills"
# HARD-FAIL scrub patterns — any hit blocks --public.
# Brand/host tokens match case-insensitively; the macOS path token /Users/ is
# case-SENSITIVE so code examples like url: "/users/1" are not false positives.
HARD_RE_CI='noizu\.com|tobor|infisical|noizu-intellect|npl-mcp|meetme\.|npm\.noizu|infra\.noizu|therrobotplans\.com|derobot\.is|keithbrings'
HARD_RE_CS='/Users/'
# REVIEW-FLAG scrub patterns: hosts are substring matches, word mentions are
# whole-word matches (both printed for a human pass; --public needs --yes).
REVIEW_RE_HOST='therrobotlives\.com|noizu\.run-plan'

die()  { printf 'ERROR: %s\n' "$*" >&2; exit 1; }
info() { printf '%s\n' "$*"; }

usage() {
  cat <<'EOF'
promote-skill.sh — split skills/<category>/<skill> into its own the-robot-lives-skills repo (subtree).

Usage:
  scripts/promote-skill.sh <category>/<skill> [--public|--private] [--dry-run] [--yes] [--prefix-override <dir>]

Options:
  --public                 target repo visibility public (requires LICENSE prep; enforces scrub gates)
  --private                target repo visibility private (default; scrub reported, not enforced)
  --dry-run                print plan + gate report, change nothing, exit 0 (refusal guards still abort)
  --yes                    acknowledge review-flag scrub hits (required for --public when flags exist)
  --prefix-override <dir>  TEST harness: run only the gates with <dir> as a fake repo root;
                           skips every git/gh operation; exit 0 iff gates pass
  -h, --help               this help
EOF
}

# ---------- argument parsing ----------
SKILL_ARG=""
VIS=""
DRY_RUN=0
YES=0
OVERRIDE_ROOT=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --public) VIS="public" ;;
    --private) VIS="private" ;;
    --dry-run) DRY_RUN=1 ;;
    --yes) YES=1 ;;
    --prefix-override)
      [[ $# -ge 2 ]] || die "--prefix-override requires a directory argument"
      OVERRIDE_ROOT="$2"; shift
      ;;
    -h|--help) usage; exit 0 ;;
    -*) die "unknown option: $1 (see --help)" ;;
    *)
      [[ -z "$SKILL_ARG" ]] || die "unexpected extra argument: $1"
      SKILL_ARG="$1"
      ;;
  esac
  shift
done

[[ -n "$SKILL_ARG" ]] || { usage >&2; exit 1; }
if [[ "$SKILL_ARG" != */* || "$SKILL_ARG" == */*/* || "$SKILL_ARG" == */ || "$SKILL_ARG" == /* ]]; then
  die "expected <category>/<skill>, got: $SKILL_ARG"
fi
CATEGORY="${SKILL_ARG%%/*}"
SKILL="${SKILL_ARG##*/}"
PREFIX="skills/${CATEGORY}/${SKILL}"

# ---------- root resolution ----------
if [[ -n "$OVERRIDE_ROOT" ]]; then
  [[ -d "$OVERRIDE_ROOT" ]] || die "prefix-override root not found: $OVERRIDE_ROOT"
  ROOT="$(cd "$OVERRIDE_ROOT" && pwd)"
else
  SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
  ROOT="$(git -C "$SCRIPT_DIR" rev-parse --show-toplevel 2>/dev/null)" \
    || die "not inside a git repo (run from the skills repo)"
fi
SKILL_DIR="$ROOT/$PREFIX"

[[ -d "$SKILL_DIR" ]] || die "skill directory not found: $PREFIX"
[[ -f "$SKILL_DIR/SKILL.md" ]] || die "SKILL.md not found: $PREFIX/SKILL.md"

if [[ -z "$VIS" ]]; then
  VIS="private"
  info "visibility not specified — defaulting to private"
fi

# ---------- refusal guards (git-based; skipped under --prefix-override) ----------
if [[ -z "$OVERRIDE_ROOT" ]]; then
  DIRTY_N="$(git -C "$ROOT" status --porcelain | grep -c . || true)"
  [[ "$DIRTY_N" -eq 0 ]] || die "working tree is dirty ($DIRTY_N changes) — commit or clean before promoting (refusing to run)"

  SUBTREED="$(git -C "$ROOT" log --format=%H --grep="^git-subtree-dir: ${PREFIX}\$" || true)"
  [[ -z "$SUBTREED" ]] || die "already promoted: git history contains 'git-subtree-dir: $PREFIX'"
fi

GATE_OK=1
gate_fail() { GATE_OK=0; printf '  GATE-FAIL: %s\n' "$*" >&2; }
gate_note() { printf '  note: %s\n' "$*" >&2; }

info "== gates for $PREFIX (visibility: $VIS) =="

# ---------- cross-ref classification + vendoring guard ----------
# Detection mirrors the vendorable token forms below: a shared/ hit only counts
# when it is a real relative cross-ref ((...)+shared/), so prose mentions like
# "shared/managed buffer" and code paths like "src/shared/ipc.ts" pass clean.
XREFS="$(grep -nE '(\.\./){2,}|(\.\./)+shared/|run-plans' "$SKILL_DIR/SKILL.md" || true)"
if [[ -n "$XREFS" ]]; then
  info "cross-references found in SKILL.md:"
  printf '%s\n' "$XREFS" | cut -c1-160 | sed 's/^/  /'
  # Referenced file tokens: ../../../shared/<file> paths and run-plans/<...> paths.
  TOKENS="$(printf '%s\n' "$XREFS" \
    | grep -oE '(\.\./)+shared/[A-Za-z0-9._/-]+|([A-Za-z0-9._/-]*/)?run-plans/[A-Za-z0-9._/-]+' \
    | sed -e 's#[/.]*$##' -e 's#^[/.]*##' \
    | sort -u || true)"
  if [[ -z "$TOKENS" ]]; then
    gate_fail "SKILL.md has cross-references but none could be parsed for vendoring"
  else
    MISSING_LIST=""
    VENDOR_INSTR=""
    while IFS= read -r tok; do
      [[ -n "$tok" ]] || continue
      base="${tok##*/}"
      [[ -f "$SKILL_DIR/references/shared/$base" ]] && continue
      MISSING_LIST="${MISSING_LIST}${tok}"$'\n'
      src="$tok"
      while [[ "$src" == ../* ]]; do src="${src#../}"; done
      if [[ -f "$ROOT/$src" ]]; then
        sp="$src"
      elif [[ -f "$ROOT/skills/ai-agent-platforms/$src" ]]; then
        sp="skills/ai-agent-platforms/$src"
      else
        sp="<resolve under repo root: $src>"
      fi
      VENDOR_INSTR="${VENDOR_INSTR}  cp $sp -> $PREFIX/references/shared/$base"$'\n'
      VENDOR_INSTR="${VENDOR_INSTR}  rewrite SKILL.md links: $tok -> references/shared/$base"$'\n'
    done <<< "$TOKENS"
    if [[ -n "$MISSING_LIST" ]]; then
      info "vendoring required — these referenced files are not in references/shared/:"
      printf '%s' "$MISSING_LIST" | sed 's/^/  /'
      info "vendor each file, then re-run:"
      printf '%s' "$VENDOR_INSTR"
      die "cross-ref prep not in place for $PREFIX — vendor the files above and re-run (refusing: subtree split drops everything outside the prefix, for --public and --private alike)"
    else
      info "cross-ref prep in place: references/shared/ contains all referenced files"
    fi
  fi
else
  info "cross-references: none"
fi

# ---------- scrub gate (entire skill dir, all files) ----------
HARD_HITS="$(
  { grep -rInEi "$HARD_RE_CI" "$SKILL_DIR" 2>/dev/null || true
    grep -rInE "$HARD_RE_CS" "$SKILL_DIR" 2>/dev/null || true
  } | sed "s|$SKILL_DIR/||g" | sort || true
)"
REVIEW_HITS="$(
  { grep -rInEi "$REVIEW_RE_HOST" "$SKILL_DIR" 2>/dev/null || true
    grep -rInw -e 'Noizu' -e 'NPL' -e 'Prompt Lingua' "$SKILL_DIR" 2>/dev/null || true
  } | sed "s|$SKILL_DIR/||g" | grep -vEi "$HARD_RE_CI" | grep -vE "$HARD_RE_CS" | sort || true
)"
HARD_N="$(printf '%s' "$HARD_HITS" | grep -c . || true)"
REVIEW_N="$(printf '%s' "$REVIEW_HITS" | grep -c . || true)"

info "scrub [hard-fail]: $HARD_N hit(s)"
if [[ "$HARD_N" -gt 0 ]]; then
  printf '%s\n' "$HARD_HITS" | cut -c1-160 | sed 's/^/  /'
  if [[ "$VIS" == "public" ]]; then
    gate_fail "hard-fail strings present ($HARD_N hits) — scrub them before --public"
  else
    gate_note "hard-fail strings present — NOT enforced for --private (clean before any future --public)"
  fi
fi

info "scrub [review-flag]: $REVIEW_N hit(s)"
if [[ "$REVIEW_N" -gt 0 ]]; then
  printf '%s\n' "$REVIEW_HITS" | cut -c1-160 | sed 's/^/  /'
  if [[ "$VIS" == "public" ]]; then
    if [[ "$YES" -eq 1 ]]; then
      info "  review flags acknowledged via --yes"
    else
      gate_fail "review-flags present ($REVIEW_N hits) — rerun with --yes to acknowledge (human pass owed)"
    fi
  else
    gate_note "review-flags present — informational for --private"
  fi
fi

# ---------- prep verification (README.md; LICENSE iff --public) ----------
if [[ -f "$SKILL_DIR/README.md" ]]; then
  info "prep: README.md present"
else
  gate_fail "prep file missing: README.md (commit it in the skill dir BEFORE running promotion — this script never creates it)"
fi
if [[ "$VIS" == "public" ]]; then
  if [[ -f "$SKILL_DIR/LICENSE" ]]; then
    info "prep: LICENSE present"
  else
    gate_fail "prep file missing: LICENSE (required for --public — commit it before running promotion)"
  fi
else
  info "prep: LICENSE not required (--private)"
fi

if [[ "$GATE_OK" -eq 1 ]]; then
  info "gate verdict: PASS"
else
  info "gate verdict: FAIL — a real run would abort"
fi

# ---------- frontmatter: name + description ----------
NAME="$(awk 'NR==1&&$0=="---"{fm=1;next} fm&&/^---/{exit} fm&&/^name:[ \t]*/{sub(/^name:[ \t]*/,"");print;exit}' "$SKILL_DIR/SKILL.md")"
[[ -n "$NAME" ]] || NAME="$SKILL"

DESC_RAW="$(awk '
  NR==1 && $0=="---" { fm=1; next }
  fm && /^---/ { exit }
  fm && /^description:[ \t]*/ {
    rest=$0; sub(/^description:[ \t]*/, "", rest)
    if (rest ~ /^[|>][-+]?$/) { block=1; next }
    if (rest != "") { print rest; exit }
    block=1; next
  }
  block && /^[ \t]+[^ \t]/ {
    line=$0; gsub(/^[ \t]+/, "", line); gsub(/[ \t]+$/, "", line)
    buf = buf (buf == "" ? "" : " ") line
    next
  }
  block && /^[A-Za-z][A-Za-z0-9_-]*:[ \t]/ { exit }
  END { if (buf != "") print buf }
' "$SKILL_DIR/SKILL.md")"

DESC_ONELINE="$(printf '%s' "$DESC_RAW" | tr '\n' ' ' | sed -e 's/[[:space:]]\{1,\}/ /g' -e 's/^ //' -e 's/ $//')"
case "$DESC_ONELINE" in
  *". "*) DESC_SENT="${DESC_ONELINE%%. *}." ;;
  *)      DESC_SENT="$DESC_ONELINE" ;;
esac
DESC_120="$DESC_SENT"
if (( ${#DESC_120} > 120 )); then
  DESC_120="${DESC_120:0:120}"
  DESC_120="${DESC_120% *}"
fi
[[ -n "$DESC_120" ]] || die "could not derive a description from $PREFIX/SKILL.md frontmatter"

REPO_URL="https://github.com/${ORG}/${SKILL}"

# ---------- dry-run / override short-circuits ----------
if [[ "$DRY_RUN" -eq 1 ]]; then
  info ""
  info "== dry-run plan for $PREFIX =="
  info "repo:         $ORG/$SKILL ($VIS)"
  info "description:  \"$DESC_120\""
  info "registry:     scripts/subtrees.tsv <- \"$PREFIX -> $ORG/$SKILL -> $VIS -> main -> <graft sha>\" (tab-separated)"
  info ""
  info "steps (real mode would execute):"
  info " 1. git subtree split --prefix=$PREFIX -b split/$SKILL"
  info " 2. gh repo create $ORG/$SKILL --$VIS --description \"$DESC_120\""
  info " 3. git push git@github.com:$ORG/$SKILL.git split/$SKILL:main"
  info " 4. git rm -r -- $PREFIX && git commit -m 'chore(subtree): untrack $PREFIX prior to subtree adoption'"
  info " 5. git subtree add --prefix=$PREFIX split/$SKILL --squash"
  info " 6. git branch -D split/$SKILL"
  info " 7. git diff <sha-before>..HEAD -- $PREFIX (must be empty); append registry line (above)"
  info ""
  info "== README.md preview (rendered from scripts/templates/README.md.tmpl — commit the real file by hand) =="
  # Literal substitution via index/substr — NOT gsub, whose replacement treats
  # `&` as "the matched text" (corrupted any description containing `&`).
  awk -v n="$NAME" -v d="$DESC_SENT" -v u="$REPO_URL" '
    function lit(s, tok, rep,   out, i) { out=""; while ((i = index(s, tok)) > 0) { out = out substr(s, 1, i - 1) rep; s = substr(s, i + length(tok)) } return out s }
    { line = lit($0, "{{NAME}}", n); line = lit(line, "{{DESCRIPTION}}", d); line = lit(line, "{{REPO_URL}}", u); print line }
  ' "$SCRIPT_DIR/templates/README.md.tmpl"
  info ""
  info "[dry-run] no changes made"
  exit 0
fi

if [[ -n "$OVERRIDE_ROOT" ]]; then
  if [[ "$GATE_OK" -eq 1 ]]; then
    info "prefix-override: gates passed (git/gh operations skipped)"
    exit 0
  fi
  die "prefix-override: gates FAILED"
fi

[[ "$GATE_OK" -eq 1 ]] || die "gates failed — resolve the GATE-FAIL items above and re-run"

# ---------- real mode: pre-flight ----------
command -v gh >/dev/null 2>&1 || die "gh CLI not found on PATH (required for step 2)"
gh api "orgs/$ORG" --jq .login >/dev/null 2>&1 || die "org $ORG not found on GitHub"
if git -C "$ROOT" show-ref --verify --quiet "refs/heads/split/${SKILL}"; then
  die "stale branch split/$SKILL exists — delete it first (git branch -D split/$SKILL)"
fi
TSV="$ROOT/scripts/subtrees.tsv"
if [[ -f "$TSV" ]] && awk -F'\t' -v p="$PREFIX" '$1==p{f=1} END{if(f) exit 0; exit 1}' "$TSV"; then
  die "registry already lists $PREFIX"
fi

# ---------- real mode: atomic sequence ----------
info "== promoting $PREFIX → $ORG/$SKILL ($VIS) =="
SHA_BEFORE="$(git -C "$ROOT" rev-parse HEAD)"

run() {
  local label="$1"; shift
  printf '==> %s\n' "$label"
  if ! "$@"; then
    die "aborted during: $label — sequence interrupted; inspect repo state manually (branch split/$SKILL may remain)"
  fi
}

run "1/7 git subtree split" git -C "$ROOT" subtree split --prefix="$PREFIX" -b "split/$SKILL"
run "2/7 gh repo create"    gh repo create "$ORG/$SKILL" "--$VIS" --description "$DESC_120"
run "3/7 push split → main" git -C "$ROOT" push "git@github.com:${ORG}/${SKILL}.git" "split/${SKILL}:main"

printf '==> 4/7 untrack prefix\n'
git -C "$ROOT" rm -r -q -- "$PREFIX" || die "aborted during 4/7 (git rm) — inspect manually"
git -C "$ROOT" commit -q -m "chore(subtree): untrack ${PREFIX} prior to subtree adoption" \
  || die "aborted during 4/7 (commit) — inspect manually"

run "5/7 graft subtree (--squash)" git -C "$ROOT" subtree add --prefix="$PREFIX" "split/${SKILL}" --squash
GRAFT_SHA="$(git -C "$ROOT" rev-parse HEAD)"
run "6/7 delete split branch" git -C "$ROOT" branch -D "split/${SKILL}"

CHANGED="$(git -C "$ROOT" diff "${SHA_BEFORE}..HEAD" -- "$PREFIX")"
if [[ -n "$CHANGED" ]]; then
  die "7/7 verification FAILED: $PREFIX tree differs from the pre-split state — do not push; inspect manually"
fi
info "==> 7/7 verification: $PREFIX identical before/after graft"

if [[ ! -f "$TSV" ]]; then
  printf 'prefix\trepo\tvisibility\tbranch\tgraft_sha\n' > "$TSV"
  info "created scripts/subtrees.tsv (header line)"
fi
if awk -F'\t' -v p="$PREFIX" '$1==p{f=1} END{if(f) exit 0; exit 1}' "$TSV"; then
  die "registry already lists $PREFIX — aborting append"
fi
printf '%s\t%s\t%s\tmain\t%s\n' "$PREFIX" "$ORG/$SKILL" "$VIS" "$GRAFT_SHA" >> "$TSV"
info "registered: $PREFIX → $ORG/$SKILL ($VIS, main @ $GRAFT_SHA)"
info "next: commit scripts/subtrees.tsv, then regenerate docs/index.json via scripts/skills-catalog"
