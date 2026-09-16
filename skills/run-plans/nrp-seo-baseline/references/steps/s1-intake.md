# s1 — Detect stack and gather site facts

Write `{runs_dir}/intake.md`. It must contain (exact key prefixes, the gate greps them):

```
stack: <next-app-router | next-static-export | phoenix-hologram | phoenix-ssr | static-html>
site_type: <Organization | WebSite | VideoGame | SoftwareApplication>
domain: <domain>
production_url: <url>
```

## Stack detection heuristics

Look in the repo root and common nesting dirs (`app/`, `frontend/`, `web/`, `*/app/`):

| Evidence | Stack |
|---|---|
| `next.config.*` + `src/app/` or `app/` dir with `layout.tsx` | next-app-router |
| `next.config.*` with `output: "export"` (or an `out/` dir + nginx chart) | next-static-export |
| `mix.exs` + `holo`/hologram deps + `~HOLO` templates | phoenix-hologram |
| `mix.exs` + Phoenix (server-rendered layouts) | phoenix-ssr |
| only `index.html`/static assets, no build system | static-html |

Check for an existing `robots.ts|txt`, `sitemap.ts|xml`, `llms.txt`, `seo.config.ts`,
`JsonLd` component, and `metadataBase` — record which already exist (upgrade-in-place
beats re-creating; the bundled checker treats factory-based and inline markup as equal).

## Site facts to record (feed later steps)

- Site name, one-sentence factual description, tagline (for `seo.config.ts`).
- Public route inventory (walk the app dir / pages / sitemap candidates). Explicitly
  list excluded paths: `/api/*`, auth, dashboards, gated app surfaces.
- Organization facts: parent org (Noizu Labs → `https://noizu.com`), `sameAs` candidates
  (`https://github.com/the-robot-lives`, `https://www.linkedin.com/company/noizu-labs`),
  `knowsAbout` topics.
- For `VideoGame`: genre, platform, description. For `SoftwareApplication`: category,
  offers/pricing, operating system.
- Existing OG image asset, if any (raster PNG preferred; SVG must be replaced — see s6).
- **Stub check:** if the repo has no real landing content, stop and surface that
  **nrp-landing-page** is the prerequisite — an SEO baseline on an empty site is noise.

> With the **seo-guru** skill loaded, also note crawl/index blockers it flags (noindex
> meta, canonical conflicts). Without it, proceed with the codified checklist and note
> the degradation in the run log.
