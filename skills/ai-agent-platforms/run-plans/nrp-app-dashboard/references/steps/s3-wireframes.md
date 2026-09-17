# s3 — Wireframe the layout at production density

Produce the wireframe/mockup files under
`project-management/screens/`, named `dashboard-*` (e.g.
`dashboard-wireframe.md`, `dashboard-mockup.svg`). At least one file is the gate; the
sign-off step (s4) critiques what these files contain, so they must carry the real
layout, not a mood board.

Load **user-experience-engineer** — this plan runs its web-application UI track:
`app/index.md` → `app/dashboards.md` → `app/states.md`.
Fallback: apply the distilled rules below and say so in the run log.

## Format ladder (pick the lowest that communicates)

1. **ASCII wireframe** (`dashboard-wireframe.md`) — row order, grid spans, filter bar
   placement. Enough for s4 to judge hierarchy and information density.
2. **Grayscale SVG mockup** (`dashboard-mockup.svg`) — adds type scale, spacing
   rhythm, tile proportions. Use UXE's `references/outputs/svg-mockups.md` templates.
3. **Direction boards** via the shared mockup-direction workflow (3–5 `.media.prompt`
   style directions → hard user gate → generate) — only when the visual style itself is
   unsettled. If used, the generated board(s) count as the `dashboard-*` files.

**Assets: use the media tool.** Rung 3 is the only rung that generates imagery, and it goes
through `generate-media-prompt` — see
[`../../../_shared/media-assets.md`](../../../_shared/media-assets.md) for schema-0.4
`.media.prompt` authoring, the eval-gate short-circuit (`-n k` may draw fewer than `k`
candidates), mandatory `.genai.*` scratch cleanup before the milestone gate, and the fallback
when the skill or CLI is missing. This plan's generated assets are the direction boards only:
the ASCII wireframe and the grayscale SVG mockup stay hand-built, because the layout must
carry real structure and real data — a generated picture of a dashboard invents its labels.

## Non-negotiable content rules (UXE app track, distilled)

- **State matrix before layout styling** — every region from the spec's States section
  must be visible somewhere: annotate the wireframe with loading/empty/error treatments
  (a compact state matrix table under the drawing is fine and expected).
- **Production density with ugly real data** — lay out at real counts (a table with 40
  rows, a chart with a full week of spiky data, a tile value like `1,284,903`), never
  lorem-ipsum-three-cards. Dashboards fail on density, not on hero moments.
- **One shell archetype** — the dashboard sits inside the app's existing nav/shell;
  draw it inside that shell. Chrome stays under ~25% of the viewport.
- **Filters above the fold, effects visible** — the filter bar's position must make
  clear what it controls (spec's Interactions section names this per row).
- **Color discipline 90/7/3** — neutral surface/ink dominate; one accent for
  data/interaction; the third tier reserved for status semantics (ok/warn/critical).
  In a grayscale wireframe this is a note, not ink.
- **Keyboard reachability drawn in** — annotate tab order across tiles → charts →
  filters; s7's a11y check will inspect exactly this.

## What s4 will check (design for it)

The critique scores grid consistency, type-scale ratio adherence, spacing rhythm
(8pt), negative space, and contrast mechanics. Wireframes that only sketch "a chart
goes here" will No-ship: include real labels, axis hints, legend placement, and the
tile value/delta composition.

## Done when

- At least one `dashboard-*` file exists under
  `project-management/screens/`.
- The file(s) cover the full layout from the spec (all rows), the state treatments,
  and the filter bar.
