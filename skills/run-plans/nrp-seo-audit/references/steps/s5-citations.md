# s5 — AI Answer-Engine Citation Probe

Dimension: **citations** (AEO/GEO). This is the run's genuinely judged check: no curl
one-liner can answer "does ChatGPT cite us" — so the runner IS the instrument, and the
gate forces the evidence on the record.

## Method (seo-guru MEASURE / 02-platform-specific-geo)

1. Derive 5–10 **target prompts** from the site's purpose: the queries a prospective
   user would ask an answer engine where this site should be cited or recommended
   (mix head terms and long-tail; include at least two brand queries).
2. Probe each engine available to this harness — use the web-search/fetch tooling for
   Perplexity/Google AI Overviews-style results and direct conversation for ChatGPT /
   Copilot-style answers. Record per engine: cited / not cited / partially cited, and
   WHICH url was cited.
3. Note competitor citation share where visible — who gets cited instead of us.

## Record — `{runs_dir}/citation-probe.md`

```markdown
engines-probed: chatgpt, perplexity, google-ai-overviews   # the actual probed set
window-note: point-in-time probe <date>; tracked SoV over {inputs.window_days} days is a follow-up run

| Query | ChatGPT | Perplexity | Google AIO | Cited URL | Notes |
|-------|---------|-----------|------------|-----------|-------|
```

Every cell names the outcome; notes quote the citing sentence when we ARE cited. A
runner must be able to quote one engine's result from this file and have it stand as
evidence.

## Register

Add rows to `## Content & Citations` in `{runs_dir}/findings-register.md`:

- zero citations on non-brand queries across engines → P1 citation gap (fix path:
  answer-first restructuring + FAQPage schema, s6/s7)
- brand query un-cited while competitors cited → P1
- citation-share observations that need content the repo doesn't have → disposition
  `handoff` to a content plan, not an s7 fix

Honesty rules: record engines you could NOT probe as `not-probed:` lines, never as
failures; a probe that failed (rate limit, no access) is re-tried once then recorded as
such — an audit note, not a site finding.
