#!/bin/sh
# verify-landing.sh — gate verifier for nrp-landing-page (m4 local, m6 live)
# Usage:
#   verify-landing.sh local <landing-dir>
#   verify-landing.sh og <png>            (asserts exactly 1200x630)
#   verify-landing.sh live <base-url> <markers-file>
# Pass = exit 0; each failure prints FAIL: <reason> and exits 1.
set -u
fail() { echo "FAIL: $*"; exit 1; }

og_dims() {
  f="$1"
  if command -v sips >/dev/null 2>&1; then
    sips -g pixelWidth -g pixelHeight "$f" | awk '
      /pixelWidth/  { w = $2 }
      /pixelHeight/ { h = $2 }
      END { print w, h }'
  else
    file "$f" | sed -n 's/.*[ ,]dimensions:[[:space:]]*\([0-9][0-9]*\)x\([0-9][0-9]*\).*/\1 \2/p'
  fi
}

case "${1:-}" in
  local)
    d="${2:?usage: verify-landing.sh local <landing-dir>}"
    for f in index.html robots.txt sitemap.xml llms.txt; do
      [ -s "$d/$f" ] || fail "$d/$f missing or empty"
    done
    og="$d/assets/og-image.png"
    [ -s "$og" ] || fail "$og missing or empty"
    dims=$(og_dims "$og")
    [ "$(printf '%s' "$dims" | awk '{print $1}')" = "1200" ] || fail "og width is not 1200 (got: $dims)"
    [ "$(printf '%s' "$dims" | awk '{print $2}')" = "630" ] || fail "og height is not 630 (got: $dims)"
    echo "OK: local landing checks pass ($d)"
    ;;

  og)
    f="${2:?usage: verify-landing.sh og <png>}"
    [ -s "$f" ] || fail "$f missing or empty"
    dims=$(og_dims "$f")
    [ "$(printf '%s' "$dims" | awk '{print $1}')" = "1200" ] || fail "og width is not 1200 (got: $dims)"
    [ "$(printf '%s' "$dims" | awk '{print $2}')" = "630" ] || fail "og height is not 630 (got: $dims)"
    echo "OK: og image is 1200x630 ($f)"
    ;;

  live)
    url="${2:?usage: verify-landing.sh live <base-url> <markers-file>}"
    markers="${3:?usage: verify-landing.sh live <base-url> <markers-file>}"
    [ -s "$markers" ] || fail "markers file '$markers' missing or empty"
    [ "${url#https://}" != "$url" ] || fail "live check requires an https:// base url"
    base="${url%/}"
    body=$(curl -fsSL --max-time 30 "$base/") || fail "GET $base/ failed (site not live or cert broken)"
    printf '%s\n' "$body" | grep -qi '<title[ >]' || fail "served page has no <title>"
    while IFS= read -r m; do
      [ -n "$m" ] || continue
      case "$body" in
        *"$m"*) ;;
        *) fail "marker not found in served page: $m" ;;
      esac
    done < "$markers"
    ogurl=$(printf '%s' "$body" | sed -n 's/.*property="og:image" content="\([^"]*\)".*/\1/p' | head -n 1)
    [ -n "$ogurl" ] || fail "served page has no og:image meta tag"
    case "$ogurl" in
      http*) ;;
      *) ogurl="$base$ogurl" ;;
    esac
    ctype=$(curl -fsSI --max-time 30 "$ogurl" | tr -d '\r' | awk 'tolower($1) == "content-type:" { print $2 }')
    case "$ctype" in
      image/*) ;;
      *) fail "og:image does not resolve to an image (got: ${ctype:-nothing}) at $ogurl" ;;
    esac
    for p in robots.txt sitemap.xml llms.txt; do
      curl -fsS --max-time 30 -o /dev/null "$base/$p" || fail "live check failed for /$p"
    done
    echo "OK: live checks pass ($base)"
    ;;

  *)
    fail "usage: verify-landing.sh local <landing-dir> | live <base-url> <markers-file>"
    ;;
esac
