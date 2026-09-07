# Design Sign-off Scorecard

The formal gate. Fill one per artifact per sign-off round. Every row: **Pass / Fail / N-A** plus evidence — a measurement, a sample count, or a screenshot reference. "Looks fine" is not evidence.

Check definitions live in [../references/design-signoff-checklist.md](../references/design-signoff-checklist.md). Check IDs below match.

---

## Header

| Field | Value |
|---|---|
| Artifact | `<name / path>` |
| Medium (select ONE per-medium section) | `<web landing / app UI / social card / print / email / icon set / theme / industrial>` |
| Audience & style family | `<audience>` — `<family/blend>` |
| Declared focal point | `<what should win first glance?>` |
| Brand constraints provided? | `<yes (source: …) / no — brand checks marked N-A>` |
| Reviewer / date / round | `<…>` / `<YYYY-MM-DD>` / `<n>` |

## Universal checks (U1–U16)

| ID | Check (short) | Pass/Fail/N-A | Evidence |
|---|---|---|---|
| U1 | Primary focal point (one, matches intent) | | |
| U2 | Hierarchy order survives squint/blur | | |
| U3 | Grid/alignment ≥95% conformance | | |
| U4 | ≤3 type families | | |
| U5 | Sizes on one ratio ladder | | |
| U6 | Body contrast ≥4.5:1 (measured) | | |
| U7 | Large text/UI contrast ≥3:1 (measured) | | |
| U8 | Spacing from one scale ≥95% | | |
| U9 | Radii from one set, by role | | |
| U10 | Icon style uniform | | |
| U11 | ≤2 display effects per region | | |
| U12 | Brand conformance (hexes, logo, type) | | |
| U13 | Empty/error/overflow states handled | | |
| U14 | Every element load-bearing | | |
| U15 | Motion ≤300ms; reduced-motion respected | | |
| U16 | Favicon/og:crops legible small | | |

## Per-medium checks (copy the block for the declared medium)

### Web landing (W1–W12) / App UI (A1–A11) / Social card (M1–M8)

| ID | Check (short) | Pass/Fail/N-A | Evidence |
|---|---|---|---|
| W1 | One primary CTA | | |
| W2 | Value prop ≤5s, no scroll | | |
| W3 | Viewport hierarchy order | | |
| W4 | 360/768/1440px: no overflow, ≥44px targets | | |
| W5 | Imagery ≥1.5× display size | | |
| W6 | Text-over-image contrast at actual location | | |
| W7 | Proximity grouping (internal < ½ external gap) | | |
| W8 | Affordances honest; hover/focus exist | | |
| W9 | Footer hierarchy ≤ nav | | |
| W10 | No critical text in images | | |
| W11 | Favicon/og:image/title on-brand | | |
| W12 | Semantic structure (real outline, landmarks, real controls) | | |

### App UI (A1–A11)

| ID | Check (short) | Pass/Fail/N-A | Evidence |
|---|---|---|---|
| A1 | One primary action per screen | | |
| A2 | Targets ≥44×44pt, ≥8pt apart | | |
| A3 | All states defined | | |
| A4 | Density floors (14pt body / 16pt inputs) | | |
| A5 | Destructive separated + confirmed | | |
| A6 | Labels persist; errors actionable, adjacent | | |
| A7 | Platform-consistent navigation | | |
| A8 | Scroll region defined; chrome doesn't cover content | | |
| A9 | Motion ≤300ms, reduced-motion respected | | |
| A10 | Dark-mode parity (no hardcoded hexes) | | |
| A11 | Text-expansion tolerance (~+35%, no clipping) | | |

### Social card (M1–M8)

| ID | Check (short) | Pass/Fail/N-A | Evidence |
|---|---|---|---|
| M1 | Safe-area vs platform crops | | |
| M2 | Readable at 25% size | | |
| M3 | One message; ≤10 words primary text | | |
| M4 | Brand mark ≤15%, not over focal | | |
| M5 | Action findable ≤2s; no false affordances | | |
| M6 | Text ≤20% (paid) or exception documented | | |
| M7 | Series consistency (side-by-side test) | | |
| M8 | Export spec correct (px, sRGB, format, size cap) | | |

### Print (P1–P8) — mechanicals may be "vendor-verify"

| ID | Check (short) | Pass/Fail/N-A | Evidence |
|---|---|---|---|
| P1 | Text ≥3mm from trim | | |
| P2 | Bleed ≥3mm or vendor-verify flagged | | |
| P3 | ≥300 DPI at print size or flagged | | |
| P4 | Contrast vs paper stock | | |
| P5 | Type floors (8pt body / 7pt cards / 6pt legal) | | |
| P6 | Rich black / K-only text rules | | |
| P7 | Two-sided/fold logic | | |
| P8 | Grayscale fallback communicates | | |

### Email (E1–E9)

| ID | Check (short) | Pass/Fail/N-A | Evidence |
|---|---|---|---|
| E1 | Single column ≤640px, degrades acceptably | | |
| E2 | Web-safe fallbacks preserve hierarchy | | |
| E3 | No critical background images | | |
| E4 | CTA is real text | | |
| E5 | Alt text everywhere | | |
| E6 | Critical styling inline | | |
| E7 | Preheader complements subject | | |
| E8 | Dark-mode sanity | | |
| E9 | Absolute links; plain-text version exists | | |

### Icon set (I1–I8)

| ID | Check (short) | Pass/Fail/N-A | Evidence |
|---|---|---|---|
| I1 | Pixel-grid conformance | | |
| I2 | Stroke weight uniform | | |
| I3 | Corner treatment uniform | | |
| I4 | One metaphor per concept | | |
| I5 | Optical mass balanced | | |
| I6 | Container convention consistent | | |
| I7 | Identifiable at smallest real size | | |
| I8 | Export integrity (viewBox, padding) | | |

### Theme / dark mode (T1–T8) — run when a theme/dark variant is in scope

| ID | Check (short) | Pass/Fail/N-A | Evidence |
|---|---|---|---|
| T1 | No pure inversion | | |
| T2 | Elevation via lightness steps | | |
| T3 | Accents adjusted for dark | | |
| T4 | Contrast re-measured in dark | | |
| T5 | Light-mode effects have dark equivalents | | |
| T6 | Imagery adapted (no white-glow assets) | | |
| T7 | Semantic colors distinguishable | | |
| T8 | System preference respected; override persists | | |

### Industrial (ID1–ID7) — lighter pass; physical checks may be "requires physical inspection"

| ID | Check (short) | Pass/Fail/N-A | Evidence |
|---|---|---|---|
| ID1 | Material honesty | | |
| ID2 | Function visible without manual | | |
| ID3 | Control ergonomics & spacing | | |
| ID4 | Error-proofing (insertion, state visibility) | | |
| ID5 | Render plausibility for stated process | | |
| ID6 | Environment vs material spec | | |
| ID7 | Brand presence proportionate | | |

## Findings summary

| Tier | Count | IDs |
|---|---|---|
| Blocking | | |
| Advisory | | |
| Nit | | |

(Full mechanism → impact → fix for each: attach the design-critique-template.md fill or list inline.)

## Verdict

**Rule: any Blocking fail ⇒ No-ship. Averages don't outvote a contrast violation.**

```
VERDICT: <Ship / No-ship>
Blocking: <n> — <IDs>
Advisory: <n> — <IDs>
Nit: <n> — <IDs>
N-A: <n> — <IDs, with reason recorded in Evidence column>
Signer: <reviewer> · Date: <YYYY-MM-DD>
Re-sign-off required after: <any Blocking fix / Advisory fixes if mandated>
```
