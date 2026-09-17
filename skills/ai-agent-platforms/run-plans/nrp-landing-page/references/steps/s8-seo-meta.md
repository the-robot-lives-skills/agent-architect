# s8 — SEO and metadata baseline

Applied to the built page at `{landing_dir}/index.html`, plus the three companion
files. Campaign-class landings disclose here even though page copy plays straight.

## Head baseline (the minimal set — apply verbatim if seo-guru is absent)

```html
<title><Hero headline, ≤60 chars></title>
<meta name="description" content="≤155 chars. Campaign-class: names the satirical nature here.">
<link rel="canonical" href="https://{inputs.domain}/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="<brand>">
<meta property="og:title" content="<hero headline>">
<meta property="og:description" content="<as meta description>">
<meta property="og:url" content="https://{inputs.domain}/">
<meta property="og:image" content="https://{inputs.domain}/assets/og-image.png">
<meta name="twitter:card" content="summary_large_image">
```

- og:image must be an ABSOLUTE URL — the m6 live check curls it directly.
- Title/description: write for the SERP snippet and the share card, not for keyword
  stuffing. AI answer engines (llms.txt below) read the same fields.

## JSON-LD (required by the m4 gate)

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "<brand>",
  "url": "https://{inputs.domain}/",
  "description": "<meta description text>"
}
</script>
```

A `WebPage` node may be added; one valid JSON-LD block satisfies the gate.

## Companion files

- **robots.txt** — `User-agent: *` / `Allow: /` / `Sitemap: https://{inputs.domain}/sitemap.xml`
- **sitemap.xml** — one `<url>` for the apex with `<lastmod>` set to today and
  `<changefreq>` omitted (single-page sites don't need it).
- **llms.txt** — house shape (see the powertoys site for a worked example):
  `# <Product>` → one blockquote summary → a `## Product` capability list →
  `## Links` naming the canonical domain and the source repo. Every claim lifted from
  the copy deck; nothing invented.

*Fallback (seo-guru absent):* the baseline above IS the fallback — apply it verbatim,
validate the JSON-LD parses, and note the degradation in the run log.

## Framework apps: check for metadata routes before shipping static files

Next.js apps may define `app/robots.ts` / `app/sitemap.ts` **metadata routes** that
generate `/robots.txt` and `/sitemap.xml` at request time. When present, these
**shadow** static files of the same name under `public/` — the static file is never
served. Check for these routes FIRST:

```
find app -maxdepth 2 -iname 'robots.ts' -o -iname 'sitemap.ts'
```

If found: update the route to the canonical host instead of also shipping a static
`public/robots.txt` / `public/sitemap.xml` — shipping both is dead weight and a drift
risk (the static file diverges from the route's output over time). Verify by curling
the SERVED urls (`curl https://{inputs.domain}/robots.txt`), never by reading the file
on disk — a static file passing a local `test -s` check proves nothing about what a
Next.js app actually serves.
