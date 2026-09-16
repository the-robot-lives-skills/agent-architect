# s8 — Build locally and verify rendered HTML

Source-level gates passed in m2–m4; this milestone proves the **rendered output**.

## 1. Build

Run the repo's real build (check README/Makefile/CLAUDE.md — fleet conventions vary:
`npm run build`, `make build`, `mix phx.digest`+release for Phoenix):

```bash
cd <repo> && <build command> 2>&1 | tee {runs_dir}/build-verify.md
```

- Static-export Next.js: expect `out/` (or the configured export dir). A build failure
  here with route errors almost always means the s3/s4 `export const dynamic =
  'force-static'` lines are missing — fix and rebuild.
- Save the transcript to `{runs_dir}/build-verify.md` (non-empty = gate evidence).

## 2. Capture the rendered homepage

Pick whichever applies:

- Static export: `cp out/index.html {runs_dir}/rendered-home.html`
- Next standalone: `npm run start` (or the repo's start target) in the background, then
  `curl -s http://localhost:<port>/ > {runs_dir}/rendered-home.html`, then stop it.
- Phoenix/Hologram: `curl -s http://localhost:<port>/` from `mix phx.server`.
- Static HTML: copy `index.html`.

## 3. Gate

`baseline-check.sh html {runs_dir}/rendered-home.html` — fails unless the rendered page
carries the JSON-LD script tag, `og:title`, `og:image`, and `twitter:card`. Source-level
metadata that never reaches the HTML (client-gated layout, wrong layout file, template
not rendered) is exactly what this catches.

If the check fails but sources looked right: verify the metadata is exported from the
**root** layout actually in the render path (Next layouts nest; a `template.tsx` or a
nested root can shadow), and for Hologram that the head tags are in the layout the
homepage uses — not a different layout variant.
