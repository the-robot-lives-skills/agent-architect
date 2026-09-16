# s5 — Inject JSON-LD structured data

Structured data is the highest-leverage single optimization for AI citation (+28–40%,
Princeton GEO). Every site ships at minimum **Organization + WebSite** on the homepage,
plus the site-type schema chosen at intake (`{inputs.site_type}`).

## Injector

Next.js: render through `@noizu/seo`'s `JsonLd` component (or the site's existing
`JsonLd.tsx`) — it emits `<script type="application/ld+json">` with the schema object:

```tsx
import { JsonLd, organizationSchema, websiteSchema } from '@noizu/seo';
import { seoConfig } from '../../seo.config';

<JsonLd schema={organizationSchema(seoConfig.organization)} />
<JsonLd schema={websiteSchema(seoConfig.siteUrl, seoConfig.name)} />
```

Phoenix/Hologram: render the same JSON inside the layout `<head>`/`~HOLO` head
(`<script type="application/ld+json" data-json={json}>` or a raw string). Static HTML:
paste the rendered JSON into the page head.

## Factories (all in `@noizu/seo`)

| Factory | When | Notes |
|---|---|---|
| `organizationSchema(org)` | always, homepage | `@id <siteUrl>/#organization`, logo, sameAs, parentOrganization |
| `websiteSchema(url, name)` | always, homepage | publisher → the organization `@id` |
| `videoGameSchema(input)` | `site_type: VideoGame` | name, url, description, genre, gamePlatform, publisher |
| `softwareApplicationSchema(input)` | `site_type: SoftwareApplication` | applicationCategory, offers (price/currency), operatingSystem |
| `faqPageSchema(entries)` | any page with real Q&A content | highest AEO impact — answers must exist in visible page text |
| `breadcrumbSchema(crumbs)` | non-homepage pages on multi-route sites | |
| `articleSchema(input)` | blog/paper pages | datePublished/dateModified, author, publisher |

## Placement rules

- Homepage gets Organization + WebSite (+ the site-type schema where it describes the
  whole product/game).
- One `@type` per fact pattern — do not duplicate FAQPage markup for content not
  visible on the page (Rich Results penalty risk).
- `@id` anchors (`/#organization`, `/#website`) let other schemas reference the same
  entity — keep them stable.

## Verification

Gate (mechanical): `baseline-check.sh jsonld <repo> organization website` finds JSON-LD
evidence and checks the required types. The milestone also judge-checks the
`{inputs.site_type}` schema: the runner must open the injected schema and quote its
`@type` — don't satisfy the mechanical gate without the site-type schema present.

Post-deploy (m6/m9): validate at https://search.google.com/test/rich-results and record
the result in `post-deploy-verify.md`.

> With **seo-guru** loaded, have it audit the schema graph (missing properties, entity
> consistency) before the gate. Without it, compare against the templates in
> `docs/seo/planning.md` §6.2 and note the degradation.
