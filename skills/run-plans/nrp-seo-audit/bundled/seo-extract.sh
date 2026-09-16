#!/usr/bin/env bash
# seo-extract.sh — evidence extractor for nrp-seo-audit runs.
#
# AUDIT SEMANTICS: a completed check ALWAYS exits 0, even when it records SEO
# FAIL/FINDING results — the plan's gates verify that the audit ran and produced
# evidence, not that the site passed. Non-zero exit means the evidence could not
# be produced (missing snapshot/input files, usage error).
#
# Usage:
#   seo-extract.sh crawlcheck <snapshots-dir>      # robots/llms/sitemap/home checks
#   seo-extract.sh jsonld <html-file> [TYPE ...]   # extract + jq-validate ld+json blocks;
#                                                  # optional @type names that must be present
#
# Output: one RESULT line per check:  RESULT pass|finding|error <name> <detail>
# `pass` = check ran and saw good posture · `finding` = audit finding (site issue)
# · `error` = evidence missing (file absent/empty — makes the script exit 2).set -u

result() { # result <status> <name> <detail...>
  printf 'RESULT %s %s %s\n' "$1" "$2" "${*:3}"
}

cmd="${1:-}"
[ $# -gt 0 ] && shift

case "$cmd" in
  crawlcheck)
    dir="${1:?usage: seo-extract.sh crawlcheck <snapshots-dir>}"
    errs=0
    robots="$dir/robots.txt"; sitemap="$dir/sitemap.xml"; llms="$dir/llms.txt"; home="$dir/home.html"

    if [ -s "$robots" ]; then
      result pass robots-present "robots.txt snapshotted"
      missing=''
      for bot in GPTBot ChatGPT-User ClaudeBot Anthropic-ai PerplexityBot Google-Extended Bytespider CCBot OAI-SearchBot; do
        grep -qi "$bot" "$robots" || missing="$missing $bot"
      done
      if [ -z "$missing" ]; then
        result pass robots-ai-crawlers "all 9 AI crawlers named"
      else
        result finding robots-ai-crawlers "not named:$missing"
      fi
      if grep -qi '^sitemap:' "$robots"; then
        result pass robots-sitemap-ref "sitemap declared"
      else
        result finding robots-sitemap-ref "no Sitemap: line"
      fi
    else
      result error robots-present "robots.txt missing/empty at $robots"
      errs=1
    fi

    if [ -s "$sitemap" ]; then
      n=$(grep -o '<loc>' "$sitemap" | wc -l | tr -d ' ')
      if [ "${n:-0}" -ge 1 ]; then
        result pass sitemap-routes "$n <loc> entries"
      else
        result finding sitemap-routes "sitemap has no <loc> entries"
      fi
    else
      result error sitemap-present "sitemap.xml missing/empty at $sitemap"
      errs=1
    fi

    if [ -s "$llms" ]; then
      if grep -q '^# ' "$llms"; then
        result pass llms-txt "present with '# ' title heading"
      else
        result finding llms-txt "present but no '# ' title heading"
      fi
    else
      result finding llms-txt "absent (captured 404)"
    fi

    if [ -s "$home" ]; then
      if grep -qi '<link[^>]*rel="canonical"' "$home"; then
        result pass home-canonical "canonical link present"
      else
        result finding home-canonical "no canonical link tag"
      fi
      if grep -qi 'name="robots"[^>]*noindex' "$home"; then
        result finding home-noindex "robots noindex on homepage"
      else
        result pass home-noindex "no noindex"
      fi
      if grep -qi '<title>[[:space:]]*[^[:space:]]' "$home"; then
        result pass home-title "non-empty <title>"
      else
        result finding home-title "missing or empty <title>"
      fi
      if grep -qi 'name="description"' "$home"; then
        result pass home-meta-desc "meta description present"
      else
        result finding home-meta-desc "no meta description"
      fi
      if grep -qi 'property="og:title"' "$home" && grep -qi 'property="og:image"' "$home"; then
        result pass home-og "og:title + og:image present"
      else
        result finding home-og "incomplete OpenGraph (need og:title + og:image)"
      fi
    else
      result error home-present "home.html missing/empty at $home"
      errs=1
    fi

    [ "$errs" -eq 1 ] && exit 2
    exit 0
    ;;

  jsonld)
    file="${1:?usage: seo-extract.sh jsonld <html-file> [TYPE ...]}"
    shift
    [ -s "$file" ] || { echo "ERROR: missing/empty html file: $file" >&2; exit 1; }
    tmp=$(mktemp -d) || exit 1
    trap 'rm -rf "$tmp"' EXIT
    awk -v d="$tmp" '
      BEGIN { RS = "<script" }
      /application\/ld\+json/ {
        s = $0
        sub(/^[^>]*>/, "", s)        # drop up to end of the opening tag
        sub(/<\/script>.*/, "", s)   # drop the closing tag onward
        n++
        print s > (d "/b" n ".json")
      }
      END { print n+0 > (d "/count") }
    ' "$file"
    total=$(cat "$tmp/count" 2>/dev/null || echo 0)
    if [ "$total" -eq 0 ]; then
      result finding jsonld-present "no ld+json blocks found in $file"
      exit 0
    fi
    result pass jsonld-present "$total ld+json block(s) extracted"
    invalid=0
    types=''
    for b in "$tmp"/b*.json; do
      if ! jq -e . "$b" >/dev/null 2>&1; then
        invalid=$((invalid + 1))
      else
        block_types=$(jq -r '.. | objects | .["@type"]? // empty' "$b" 2>/dev/null | tr '[:upper:]' '[:lower:]')
        types="$types $block_types"
      fi
    done
    if [ "$invalid" -eq 0 ]; then
      result pass jsonld-parse "all $total block(s) jq-parse valid"
    else
      result finding jsonld-parse "$invalid of $total block(s) failed jq parse (P1: invalid JSON-LD ships to parsers)"
    fi
    for want in "$@"; do
      wl=$(printf '%s' "$want" | tr '[:upper:]' '[:lower:]')
      if printf '%s' "$types" | grep -qw "$wl"; then
        result pass "jsonld-type-$wl" "@type present"
      else
        result finding "jsonld-type-$wl" "@type not found (types seen:${types:- none})"
      fi
    done
    exit 0
    ;;

  *)
    sed -n '2,14p' "$0" | sed 's/^# \{0,1\}//'
    exit 1
    ;;
esac
