# s2 — Author seo.config.ts

Create `{inputs.repo_path}/seo.config.ts` in the `@noizu/seo` `SeoConfig` shape (the
single source later steps derive robots/sitemap/llms/metadata from):

```typescript
export const seoConfig = {
  siteUrl: 'https://<domain>',            // no trailing slash
  name: '<Site Name>',
  description: '<one factual sentence>',
  tagline: '<short kicker>',
  locale: 'en_US',
  organization: {
    name: 'Noizu Labs',
    url: 'https://noizu.com',
    sameAs: [
      'https://github.com/the-robot-lives',
      'https://www.linkedin.com/company/noizu-labs',
    ],
    knowsAbout: ['<topics from intake>'],
  },
  llmsTxt: {
    about: '<2–3 factual sentences>',
    links: [
      { title: 'Home', url: 'https://<domain>/', description: '...' },
      // one entry per public key page
    ],
    technical: ['Built with <stack>'],
    contact: [{ label: 'GitHub', value: 'https://github.com/the-robot-lives' }],
  },
} as const;
```

Rules:

- **Factual, not marketing.** The description feeds llms.txt and meta tags that AI
  engines quote. "What it is, who it's for, what it does" — no adjectives that don't
  carry information.
- `siteUrl` must match `{inputs.domain}` exactly (scheme + host, no path, no trailing
  slash) — sitemap/OG/canonical URLs all derive from it, and a mismatch breaks the
  post-deploy curl battery.
- `sameAs` points at the canonical entity profiles shared fleet-wide (entity
  consistency is how AI platforms disambiguate the brand — keep them identical across
  sites).
- If the repo already has a `seo.config.ts` or equivalent constants file, upgrade it to
  this shape rather than adding a second source of truth.

> `@noizu/seo` lives at `Portfolio/Libs/frontend/seo` (v0.1.0, not yet on
> npm.noizu.com). For Next.js sites add the dependency per the repo's convention
> (file/registry dependency); if the package is unavailable, the later steps' inline
> markup is the fallback — note it in the run log.
