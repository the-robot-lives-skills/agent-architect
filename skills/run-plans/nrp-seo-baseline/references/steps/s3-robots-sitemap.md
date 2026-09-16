# s3 — Robots with the AI-crawler allowlist

The 9 AI crawlers that must be explicitly allowed (fleet standard, `AI_CRAWLER_AGENTS`
in `@noizu/seo`):

| Bot | Platform | Why |
|---|---|---|
| `GPTBot` | ChatGPT | 80%+ of AI referral traffic |
| `ChatGPT-User` | ChatGPT search | user-triggered page fetches |
| `ClaudeBot` | Anthropic | growing assistant |
| `Anthropic-ai` | Claude (alt agent) | coverage |
| `PerplexityBot` | Perplexity | 45M+ MAUs, high referral conversion |
| `Google-Extended` | Google AI Overviews | ~55% of queries show AI answers |
| `Bytespider` | ByteDance/TikTok AI | emerging platform |
| `CCBot` | Common Crawl | underlies many training sets |
| `OAI-SearchBot` | OpenAI Search | ChatGPT search indexing |

## Next.js App Router — `{repo}/src/app/robots.ts`

```typescript
import { createRobots } from '@noizu/seo';
import { seoConfig } from '../../seo.config';   // adjust relative path

export default function robots() {
  return createRobots({ sitemapUrl: `${seoConfig.siteUrl}/sitemap.xml` });
}
```

The factory emits `User-agent: * allow / disallow /api/` plus one allow block per AI
crawler, the `Sitemap:` line, and `Host`.

## ⚠ force-static gotcha (breaks CI on static-export sites)

Sites with `output: "export"` fail their Docker/CI build with route-generation errors
unless the route handlers are forced static (this bit infra.noizu.com's build):

```typescript
export const dynamic = 'force-static';   // robots.ts AND sitemap.ts both need this
```

Add it whenever `next.config.*` has `output: "export"` (intake records which).

## Static robots.txt (static-export, Phoenix/Hologram, static HTML)

Serve at the site root — `public/robots.txt` (Next export), `priv/static/robots.txt`
(Phoenix), `site/robots.txt` (per fleet convention, cf. text.games):

```
User-agent: *
Allow: /
Disallow: /api/

User-agent: GPTBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Anthropic-ai
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Bytespider
Allow: /

User-agent: CCBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

Sitemap: https://<domain>/sitemap.xml
```

(`createRobotsForStatic` from `@noizu/seo` renders exactly this — use it in a build step
if the site already has a codegen pass; otherwise commit the static file.)

## Disallow additions

Only add `disallow` paths beyond `/api/` for genuinely non-public surfaces recorded at
intake (auth, dashboards). Never disallow the routes listed in the sitemap.

Gate: `baseline-check.sh robots <repo>` — verifies either the factory wiring or all 9
crawler blocks plus the sitemap line, at any accepted location.
