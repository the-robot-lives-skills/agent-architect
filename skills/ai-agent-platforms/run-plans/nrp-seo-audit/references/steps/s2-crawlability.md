# s2 — Crawlability & Indexability Check

Dimension: **technical**. Skip this guide's remaining checks only when `{inputs.focus}`
excludes `technical` (still run the bundled crawlcheck so the m1 gate evidence exists,
and record the scope-out in the register).

## Run the mechanical pass

```bash
{plan_root}/bundled/seo-extract.sh crawlcheck {runs_dir}/snapshots \
  | tee {runs_dir}/crawlcheck-before.txt
```

Audit semantics: `RESULT finding` lines are the point, not a failure — the script exits
non-zero only when evidence is missing (a snapshot file absent/empty), which means the
snapshot step under-captured: go back to s1.

## Deepen beyond the script

For each URL in `{runs_dir}/snapshots/pages.txt`:

- **AI crawler access** — the crawlcheck covers the 9-name allowlist in robots.txt
  (GPTBot, ChatGPT-User, ClaudeBot, Anthropic-ai, PerplexityBot, Google-Extended,
  Bytespider, CCBot, OAI-SearchBot). Also diff against the live file if a CDN/WAF could
  serve different content per UA: `curl -sf -A GPTBot '{inputs.site_url}/robots.txt'`.
- **Server-side rendering** — `curl -sf '{inputs.site_url}' | grep -ci '<main\\|<h1'`:
  key content must be in the fetched HTML, not JS-only. A near-zero count on a
  JS-rendered site is P0.
- **Canonicals** — every snapshot page: `<link rel="canonical">` present and
  self-referential (points at its own URL, absolute, correct host). Cross-host or
  missing canonicals are P1.
- **noindex / auth walls** — `grep -i 'noindex'` per page; critical content behind
  tabs/accordions is an audit note (structure), behind auth is P1 crawlability.
- **llms.txt** — absent is a P2 finding (the baseline plan owns adding it; this run
  records, doesn't fix).

## Register

Open `{runs_dir}/findings-register.md` with:

```markdown
# Findings Register — nrp-seo-audit <run_id>

Site: {inputs.site_url} · Focus: {inputs.focus} · Date: <date>

## Crawlability

| ID | Check | Evidence | Priority | Disposition |
|----|-------|----------|----------|-------------|
```

One row per RESULT line + per deepened check. Evidence = the quoted line or curl
one-liner output, not an adjective. Priority per seo-guru: P0 blocking (zero
visibility) · P1 high · P2 medium · P3 low.
