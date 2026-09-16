# s6 — Triage Findings into the Fix Plan

Turn the register into a plan where every finding has exactly one disposition. Priority
order is seo-guru's OPTIMIZE order — don't freestyle it:

1. **P0 — AI crawler access** (robots blocks, JS-only content): blocking = zero
   visibility. robots fixes are usually code (middleware/static file) → `fix`;
   CDN/WAF bot rules are live-infra → `handoff`.
2. **P1 — schema markup** (Organization, FAQPage, Article): 28–40% citation lift →
   almost always `fix`.
3. **P1 — content restructuring** (answer-first, semantic chunking): 30–40% visibility
   lift → `fix` when a repo exists; content programs (new pages/articles) → `handoff`
   to a content plan.
4. **P2 — freshness** (dates, refresh), **llms.txt creation**, internal-link hygiene →
   `fix` for file-level changes; `handoff`/`defer` where the baseline plan owns the
   artifact.
5. **P3 — off-site authority** (brand mentions, Wikipedia/review presence) → always
   `handoff` (advisory note), never a code fix.

## File — `{runs_dir}/fix-plan.md`

```markdown
repo: {inputs.repo_path}          # literal path, or `none` when audit-only
code-fixes: applied               # or `none-needed`

| Finding | Disposition | Target | Note |
|---------|-------------|--------|------|
| C-02 robots blocks GPTBot | fix | middleware/robots handler | allowlist all 9 |
| C-05 Cloudflare bot rule challenges crawlers | handoff | terraform/cloudflare bot-rules stack | P0 live-infra |
| S-03 no FAQPage on /faq | fix | app/faq page head | FAQPage JSON-LD |
| A-01 stale dates (>13wk) | defer | — | content refresh scheduled out-of-band |
```

Disposition vocabulary is exactly: `fix` (this run's s7, repo working tree) ·
`handoff` (another plan/stack — name it) · `defer` (with reason).

Rules:

- every finding id from the register appears exactly once — cross-check before writing
- `code-fixes: none-needed` is legitimate (audit-only run, or everything hands off) but
  must be TRUE: it is what the m4/m5 gates branch on
- anything touching the LIVE site (deploy, DNS, WAF, artwork) is never `fix` — this run
  edits the working tree and stops at a PR
