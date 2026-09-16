# s9 — Write the Audit Report

`{runs_dir}/audit-report.md` is the stakeholder artifact. Every recommendation uses
seo-guru's fixed format — the format IS the quality bar (seo-guru's anti-example is a
vague "make the site more SEO-friendly" block; never that).

## Structure

```markdown
# SEO Audit Report — {inputs.site_url}

Date: <date> · Focus: {inputs.focus} · Window: {inputs.window_days}d
Baseline: nrp-seo-baseline <status — at baseline / gaps recorded as C-xx findings>

## Executive summary
<3–5 lines: findings by priority count, what was fixed in the working tree,
what handed off, delta headline (or `recheck: not-applicable` honestly stated).>

## Recommendations

### Fix robots.txt AI-crawler blocks
**Pillar:** Crawlability
**Platforms:** ChatGPT, Perplexity, Google AI, Copilot
**Impact:** Zero AI visibility while blocked; full crawl access post-fix
**Priority:** P0

<Implementation detail: file, change, code. Fixed in working tree (F-01) — see PR.>

### Add FAQPage schema to /faq
**Pillar:** Structure
...every open finding gets one block...
```

## Rules

- one `###` block per recommendation, `**Pillar:**` / `**Platforms:**` / quantified
  `**Impact:**` / `**Priority:**` in every block (the m6 gate greps `Pillar:`; the
  acceptance criterion has the runner quote a full block — make them quotable)
- cover EVERY open (unfixed, non-deferred) finding from the register; fixed findings
  appear too, marked fixed-with-finding-id so the report tells the whole run's story
- quantified impact from seo-guru's sourced stats where applicable (schema lift
  28–40%, stats-in-content 30–40%, ~13-week freshness decay); "should help" is the
  anti-example
- link the evidence: fix-plan, delta register, citation probe — by filename
