# INTRODUCTION — nrp-landing-page

Canonical I/O contract for this run plan.

## Inputs a run needs

| Input | Required | What it is |
|---|---|---|
| `repo` | yes | Path to the stub/product repo hosting the landing; the run's working directory is its root |
| `domain` | yes | Public hostname the landing will serve on (must be an owned zone or naming parent) |
| `product` | yes | One-paragraph pitch: concept, audience, and the one action visitors should take |
| `voice` | no | Tone / campaign constraints (default: clear product voice, standard conventions) |
| `art_note` | no | Art direction notes (default: mockup-direction loop, 3-5 directions, user gate) |
| `landing_dir` | no | Repo directory for built landing files (default `site/`) |
| `ui_kit` | no | Component toolkit for interactive elements (default `tobor-kit`; `none` for hand-authored HTML) |
| `figures` | no | Explanatory figures: `live` (d3/projected-3D client components, default) or `static` (inline SVG) |
| `posture` | no | Page posture: `product` (full detail, default) or `teaser` (technology/thesis only, no access-stage language) |

## Artifacts a run outputs

| Artifact | Path (relative to repo root) | Gate |
|---|---|---|
| copy deck | `{landing_dir}/copy.md` | m2 |
| landing page | `{landing_dir}/index.html` | m4 |
| OG share card | `{landing_dir}/assets/og-image.png` (1200x630) | m3 |
| robots / sitemap / llms.txt | `{landing_dir}/robots.txt`, `sitemap.xml`, `llms.txt` | m4 |
| launch record | `{runs_dir}/launch-verify.md` | m6 |

## Milestones

1. **m1 Intake & Domain Confirmation** — stub read, pitch recorded, domain ownership confirmed
2. **m2 Content Authoring** — copy skeleton → full copy under campaign-voice conventions
3. **m3 Media Art** — user-gated, eval-gated generation; OG card at exactly 1200x630
4. **m4 Build & SEO/Meta** — page built; robots/sitemap/JSON-LD/llms.txt baseline
5. **m5 Release** — feature PR → develop; user-confirmed manual release merge
6. **m6 Live Verify** — HTTPS 200, copy markers in served HTML, og:image resolves, launch record

## Failure & resume

Steps are idempotent except the release merge (`s11`). Crashes resume from
`run-state.yaml` via fingerprint check; the release milestone repairs once then
escalates — a botched release always comes back to a human, never retries blind.

## Skills leveraged (advisory, all with fallbacks)

marketing (copy) · media-generator (art) · graphic-designer (critique) · seo-guru
(meta baseline). Absent skills degrade the run; they never block it.
