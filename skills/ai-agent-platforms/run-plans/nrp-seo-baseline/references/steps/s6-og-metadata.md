# s6 — metadataBase + OG/Twitter metadata

Fleet state before this plan ran: only 4 sites had `metadataBase`, 1 had a wired OG
image, 2 had Twitter cards, 0 had explicit canonicals. This step closes that per site.

## Next.js App Router — root `layout.tsx`

```typescript
import type { Metadata } from 'next';
import { seoConfig } from '../../seo.config';

export const metadata: Metadata = {
  metadataBase: new URL(seoConfig.siteUrl),      // ← resolves every relative og/canonical URL
  title: {
    default: `${seoConfig.name} — ${seoConfig.tagline}`,
    template: `%s | ${seoConfig.name}`,
  },
  description: seoConfig.description,
  openGraph: {
    type: 'website',
    url: seoConfig.siteUrl,
    title: seoConfig.name,
    description: seoConfig.description,
    siteName: seoConfig.name,
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: seoConfig.name,
    description: seoConfig.description,
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
  alternates: { canonical: seoConfig.siteUrl },
};
```

Rules:

- `metadata` must live in a **server** file — never in a `"use client"` module.
- **metadataBase is not optional**: without it Next emits relative `og:url`-style values
  that unfurl broken cards. This is the single most common fleet metadata bug.
- `alternates.canonical` per page (or site-level on one-pagers) — zero sites currently
  set explicit canonicals; be the first on this domain. Pick one trailing-slash
  convention and keep sitemap/canonical/OG URLs consistent with it.
- `twitter:site` only if the account exists (BoE: `@bladeofeternity`; everything else
  currently shares the future `@therobotlives` — omit rather than invent handles).

## OG image

- Raster **PNG 1200×630** at `public/og-image.png` (or `/images/og/…`). If intake found
  an existing raster, reuse it. **Never ship SVG as `og:image`** — LinkedIn and several
  crawlers drop it (derobot.is and pos.noizu.com gotchas). If the site only has SVG,
  keep the metadata pointing at the best existing raster, and record "OG artwork mint"
  in the m6 ops handoff (minting artwork is out of scope for this run). When that mint
  is picked up — here as a follow-up, or inside nrp-landing-page — the documented path is
  the media tool: see [`../../../_shared/media-assets.md`](../../../_shared/media-assets.md)
  for `.media.prompt` authoring, the eval gate, the deterministic crop+resize that lands the
  card on exactly 1200x630, and the `.genai.*` scratch cleanup that keeps working files out of
  `public/`.
- Static-export sites **cannot** use `next/og` `ImageResponse` (no Node runtime at
  request time) — static PNG only. Standalone-output sites may add
  `src/app/opengraph-image.tsx` instead.

## Phoenix/Hologram/static HTML

Emit the equivalent head tags from the layout (`main_layout.ex` `~HOLO` head for
Hologram; hand-written `<meta>` for static HTML):

```html
<meta property="og:title" content="...">
<meta property="og:description" content="...">
<meta property="og:image" content="https://<domain>/og-image.png">
<meta property="og:url" content="https://<domain>/">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="https://<domain>/">
```

Per-page titles via layout props — never one global `og:title`.

Gate: `baseline-check.sh og <repo>` — passes on the Metadata API trio
(metadataBase + openGraph + twitter) or raw `og:title + og:image + twitter:card` tags.
