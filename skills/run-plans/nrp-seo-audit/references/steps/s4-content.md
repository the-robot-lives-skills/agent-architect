# s4 — On-Page Content Audit

Dimension: **content**. Extract per page from the snapshots — grep/curl evidence, no
vibes.

## Titles & meta (`## Titles & Meta` in content-audit.md)

For every snapshot page:

```bash
f={runs_dir}/snapshots/home.html   # or pages/<hash>.html
grep -io '<title>[^<]*</title>' "$f"
grep -io 'name="description" content="[^"]*"' "$f"
```

Check against seo-guru's content rules:

- title non-empty, unique per page, primary topic leading (not brand-first)
- meta description present, 120–160 chars, factual (answer-shaped, not jargon)
- visible "last updated" date; content older than ~13 weeks (Frase decay threshold) is
  a P2 freshness finding; current-year references present

## Headings (`## Headings` in content-audit.md)

```bash
grep -io '<h[12][^>]*>[^<]*</h[12]>' "$f" | head -20
```

- one `h1` per page; descriptive H2/H3s phrased as questions where the section answers
  one — vague labels ("Overview", "More") are P2 findings
- **answer-first**: for each H2/H3, the first 1–2 sentences after it directly answer the
  heading's implied question — inspect the text, quote one good and one bad example
- short paragraphs (2–3 sentences); one concept per 200–400-word section; statistics
  with cited sources every ~150–200 words (stats lift visibility 30–40% per Princeton
  GEO — unsourced numbers are a finding, sourced ones are an asset)
- internal links between related pages exist (orphan conversion pages are P2); internal
  links with generic anchor text ("click here") are P1 fixable

## Register

Append `## Content & Citations` to `{runs_dir}/findings-register.md` — rows for each
rule violated, evidence = the quoted extract. Reserve one subsection, `Citations
(probe pending)`, for s5's rows so the section exists at this step's gate.
