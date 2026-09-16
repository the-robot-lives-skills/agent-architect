# s3 — Schema Extraction & Validation

Dimension: **schema**. The gate evidence is mechanical; the finding judgment is
seo-guru-grade.

## Extract and validate

```bash
{plan_root}/bundled/seo-extract.sh jsonld {runs_dir}/snapshots/home.html \
  | tee {runs_dir}/jsonld-home.txt
: > {runs_dir}/jsonld-pages.txt
while read -r url; do
  f="{runs_dir}/snapshots/pages/$(printf '%s' "$url" | md5 -q).html"
  [ -s "$f" ] || curl -sf "$url" -o "$f"
  echo "== $url" >> {runs_dir}/jsonld-pages.txt
  {plan_root}/bundled/seo-extract.sh jsonld "$f" >> {runs_dir}/jsonld-pages.txt
done < {runs_dir}/snapshots/pages.txt
```

Each extracted block is jq-validated; `RESULT finding jsonld-parse` means invalid
JSON-LD ships to browsers and parsers — that is a P1 finding, not a gate failure.

## Coverage matrix (quote @type values from the outputs)

| Page | Expected @type (site-appropriate subset) |
|------|------------------------------------------|
| root | `Organization` (with `@id`, `sameAs`, `knowsAbout`) and `WebSite` (with `SearchAction` when search exists) |
| article/blog | `Article`/`BlogPosting` with author, dates, publisher |
| FAQ/help sections | `FAQPage` (highest-impact AEO markup; aids citations even post-Google-deprecation) |
| hierarchy pages | `BreadcrumbList` |
| product/app/game | `Product`/`SoftwareApplication`/`VideoGame` + `AggregateRating` where reviews exist |

Run the script per page WITH the expected types (e.g.
`jsonld "$f" organization website`) to get explicit `jsonld-type-*` findings — but keep
the typed invocation out of the gate verify line (an absent type is a finding, and the
gate must measure the audit, not the site).

## Beyond extraction

- Validate `@id`/`sameAs` connectivity on Organization (entity grounding for answer
  engines); marketing jargon in schema is a finding per seo-guru's DO-NOTs.
- Note Google Rich Results validation as an advisory (external service) in the register
  if the markup includes rich-result-eligible types.

## Register

Append `## Schema` to `{runs_dir}/findings-register.md` — one row per missing/invalid
type per page group, evidence = the quoted `jsonld-*.txt` RESULT line.
