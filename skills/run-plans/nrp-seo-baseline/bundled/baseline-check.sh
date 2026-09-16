#!/bin/sh
# baseline-check.sh — gate verifier for nrp-seo-baseline (m2–m5)
# Usage: baseline-check.sh <check> <target> [types...]
#   check  ∈ robots | sitemap | jsonld | llms | og | html | selftest
#   target = site repo root (robots|sitemap|jsonld|llms|og) or an HTML file (html)
#   types  = jsonld only: schema type names that must be evidenced, e.g. organization website
# Exit 0 = pass (prints OK: ...). Exit 1 = fail (prints FAIL: ...). Exit 2 = usage.
# Selftest: `baseline-check.sh selftest x` builds fixtures in a temp dir and runs every
# check against them — run it after editing this script.
set -u

CRAWLERS='GPTBot ChatGPT-User ClaudeBot Anthropic-ai PerplexityBot Google-Extended Bytespider CCBot OAI-SearchBot'

bail() { echo "FAIL: $*"; return 1; }
pass() { echo "OK: $*"; return 0; }

usage() { echo "usage: baseline-check.sh <check> <target> [types...]"; exit 2; }

[ $# -ge 2 ] || usage
CHECK=$1
TARGET=$2
shift 2

find_first() {
  # find_first <root> <rel-candidate...> — echo the first existing candidate path
  _root=$1
  shift
  for _p in "$@"; do
    if [ -e "$_root/$_p" ]; then
      echo "$_root/$_p"
      return 0
    fi
  done
  return 1
}

sweep() {
  # sweep <root> — print source files worth scanning (prunes deps/build dirs)
  set -f
  find "$1" \( -name node_modules -o -name .next -o -name dist -o -name _build -o -name deps -o -name .git \) -prune -o \
    -type f \( -name '*.ts' -o -name '*.tsx' -o -name '*.js' -o -name '*.jsx' -o -name '*.ex' -o -name '*.exs' -o -name '*.heex' -o -name '*.eex' -o -name '*.html' \) -print 2>/dev/null
  set +f
}

check_robots() {
  f=$(find_first "$TARGET" src/app/robots.ts app/robots.ts public/robots.txt robots.txt priv/static/robots.txt site/robots.txt) ||
    bail "no robots source under $TARGET (looked: src/app|app robots.ts, public|root|priv/static|site robots.txt)" || return 1
  case "$f" in
    *.ts | *.tsx | *.js | *.jsx)
      grep -q "sitemap" "$f" || { bail "$f does not reference the sitemap"; return 1; }
      if grep -q "createRobots" "$f"; then
        pass "robots factory (@noizu/seo createRobots) wired in $f, sitemap referenced"
        return 0
      fi
      for _c in $CRAWLERS; do
        grep -q "$_c" "$f" || { bail "$f missing AI crawler '$_c' and does not use the createRobots factory"; return 1; }
      done
      pass "robots source $f inlines all 9 AI crawlers, sitemap referenced"
      ;;
    *)
      for _c in $CRAWLERS; do
        grep -q "^User-agent: $_c\$" "$f" || { bail "$f missing 'User-agent: $_c' allow block"; return 1; }
      done
      grep -qi "^Sitemap:" "$f" || { bail "$f missing the Sitemap: line"; return 1; }
      pass "robots.txt $f allows all 9 AI crawlers + sitemap"
      ;;
  esac
}

check_sitemap() {
  f=$(find_first "$TARGET" src/app/sitemap.ts app/sitemap.ts public/sitemap.xml sitemap.xml priv/static/sitemap.xml site/sitemap.xml) ||
    { bail "no sitemap source under $TARGET"; return 1; }
  case "$f" in
    *.ts | *.tsx | *.js | *.jsx)
      grep -qE "createSitemap|url:" "$f" || { bail "$f declares no routes"; return 1; }
      if grep -q "localhost" "$f"; then bail "$f contains a localhost URL — routes must be absolute under the production domain"; return 1; fi
      pass "sitemap source $f declares routes"
      ;;
    *)
      grep -q "<urlset" "$f" || { bail "$f is not a urlset document"; return 1; }
      grep -q "<loc>" "$f" || { bail "$f has no <loc> entries"; return 1; }
      pass "sitemap xml $f has entries"
      ;;
  esac
}

check_jsonld() {
  [ -d "$TARGET" ] || { bail "jsonld check needs a site root, got '$TARGET'"; return 1; }
  pattern='application/ld\+json|organizationSchema|websiteSchema|videoGameSchema|softwareApplicationSchema|<JsonLd'
  hits=""
  for f in $(sweep "$TARGET"); do
    grep -qE "$pattern" "$f" 2>/dev/null && hits="$hits $f"
  done
  [ -n "$hits" ] || { bail "no JSON-LD evidence under $TARGET (application/ld+json, an @noizu/seo schema factory, or <JsonLd)"; return 1; }
  # intentional word split over hit paths
  for _t in "$@"; do
    # shellcheck disable=SC2086
    grep -qiE "${_t}|${_t}Schema" $hits || { bail "JSON-LD evidence under $TARGET lacks type '$_t'"; return 1; }
  done
  pass "JSON-LD present under $TARGET (types checked: ${*:-none beyond presence})"
}

check_llms() {
  f=$(find_first "$TARGET" public/llms.txt llms.txt priv/static/llms.txt site/llms.txt) ||
    { bail "no llms.txt under $TARGET (looked: public, root, priv/static, site)"; return 1; }
  awk -v file="$f" '
    BEGIN { bad = 0 }
    NR == 1 && $0 !~ /^#/  { print "FAIL: " file " line 1 is not a # title"; bad = 1 }
    /^## / { sections++ }
    /\]\(/ { links++ }
    END {
      if (!bad && sections < 1) { print "FAIL: " file " has no ## sections"; bad = 1 }
      if (!bad && links < 2)    { print "FAIL: " file " lists fewer than 2 key-page links"; bad = 1 }
      if (!bad && NR > 100)     { print "FAIL: " file " exceeds 100 lines (" NR ")"; bad = 1 }
      if (!bad) printf "OK: llms.txt %s — %d lines, %d sections, %d links\n", file, NR, sections, links
      exit bad
    }' "$f" || exit 1
}

check_og() {
  [ -d "$TARGET" ] || { bail "og check needs a site root, got '$TARGET'"; return 1; }
  for f in $(sweep "$TARGET"); do
    if grep -q "metadataBase" "$f" 2>/dev/null && grep -q "openGraph" "$f" 2>/dev/null && grep -q "twitter" "$f" 2>/dev/null; then
      pass "Next.js Metadata API complete in $f (metadataBase + openGraph + twitter)"
      return 0
    fi
    if grep -q "og:title" "$f" 2>/dev/null && grep -q "og:image" "$f" 2>/dev/null && grep -q "twitter:card" "$f" 2>/dev/null; then
      pass "raw OG/Twitter meta present in $f (og:title + og:image + twitter:card)"
      return 0
    fi
  done
  bail "no complete OG/Twitter metadata under $TARGET (Metadata API trio, or og:title + og:image + twitter:card)"
}

check_html() {
  [ -f "$TARGET" ] || { bail "html check needs an HTML file, got '$TARGET'"; return 1; }
  grep -q "application/ld+json" "$TARGET" || { bail "$TARGET: no JSON-LD script tag in rendered HTML"; return 1; }
  grep -q "og:title" "$TARGET" || { bail "$TARGET: no og:title in rendered HTML"; return 1; }
  grep -q "og:image" "$TARGET" || { bail "$TARGET: no og:image in rendered HTML"; return 1; }
  grep -q "twitter:card" "$TARGET" || { bail "$TARGET: no twitter:card in rendered HTML"; return 1; }
  pass "rendered HTML $TARGET carries JSON-LD + OG + Twitter meta"
}

selftest() {
  t=$(mktemp -d) || { bail "selftest: mktemp unavailable"; return 1; }
  mkdir -p "$t/site/src/app" "$t/site/public"
  {
    echo "import { createRobots } from '@noizu/seo';"
    echo "export default function robots() { return createRobots({ sitemapUrl: 'https://x.test/sitemap.xml' }); }"
  } >"$t/site/src/app/robots.ts"
  {
    echo "import { createSitemap } from '@noizu/seo';"
    echo "export default function sitemap() { return createSitemap([{ url: 'https://x.test/' }]); }"
  } >"$t/site/src/app/sitemap.ts"
  {
    echo "export const metadata = { metadataBase: new URL('https://x.test'), openGraph: {}, twitter: {} };"
    echo "export default function Layout() { return <script type=\"application/ld+json\">{'{\"@type\":\"Organization\"}'}</script>; }"
  } >"$t/site/src/app/layout.tsx"
  printf '# Site\n> desc\n\n## About\nabout it\n\n## Key Pages\n- [Home](https://x.test/): home\n- [Pricing](https://x.test/pricing): pricing\n' >"$t/site/public/llms.txt"
  printf '<html><head><script type="application/ld+json">{"@type":"Organization"}</script><meta property="og:title" content="x"><meta property="og:image" content="/i.png"><meta name="twitter:card" content="summary_large_image"></head></html>' >"$t/site/public/page.html"

  TARGET="$t/site"
  check_robots || exit 1
  check_sitemap || exit 1
  check_jsonld organization || exit 1
  check_llms || exit 1
  check_og || exit 1
  TARGET="$t/site/public/page.html"
  check_html || exit 1
  rm -rf "$t"
  pass "selftest: robots, sitemap, jsonld, llms, og, html all pass on fixtures"
}

case "$CHECK" in
  robots)   check_robots ;;
  sitemap)  check_sitemap ;;
  jsonld)   check_jsonld "$@" ;;
  llms)     check_llms ;;
  og)       check_og ;;
  html)     check_html ;;
  selftest) selftest ;;
  *)        usage ;;
esac
