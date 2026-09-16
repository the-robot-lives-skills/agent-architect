# s7 — Author llms.txt

`llms.txt` is the AI-facing site summary served at the domain root. One public site in
the fleet had one before this plan (noizu.com); every baseline site gets one.

## Rules (enforced by the `llms` gate)

- First line is a `# ` title; at least one `##` section; ≥2 key-page links; **under 100
  lines**.
- Factual only — no marketing jargon, no superlatives. AI engines quote it; write
  sentences worth quoting.
- Absolute URLs only, matching `{inputs.domain}`.
- Generate from `seo.config.ts` via `createLlmsTxt` where the build can, else commit the
  static file.

## Template (from `docs/seo/planning.md` Appendix B)

```markdown
# <Site Name>
> <One-sentence factual description>

## About
<2–3 sentences: what it is, who it's for, what it does. Factual, no marketing.>

## Key Pages
- [Home](https://<domain>/): <description>
- [Features](https://<domain>/features): <description>
- [Pricing](https://<domain>/pricing): <description>

## Technical
- Built with <tech stack>
- Open source: <URL or "proprietary">
- API docs: <URL or N/A>

## Contact
- GitHub: https://github.com/the-robot-lives
- Email: capito@noizu.com
```

## Placement

- Next.js: `public/llms.txt` (ships as a static asset).
- Phoenix/Hologram: `priv/static/llms.txt`.
- Static HTML: repo root / web root (whatever the nginx/location serving root is —
  verify against where `robots.txt` from s3 landed; the two must be sibling-served).

> With **content-generator** loaded, have it draft the About/Key Pages copy from
> `seo.config.ts` then edit for factual tone. Without it, draft directly from the config
> using the template above and note the degradation in the run log.
