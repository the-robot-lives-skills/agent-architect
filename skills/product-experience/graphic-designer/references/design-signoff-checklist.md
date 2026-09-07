# Design Sign-off Checklist

The gate. Run this before declaring any design artifact done. Every item is a testable question with a pass criterion — if you cannot produce evidence for an item, mark it **Fail** or **N-A**, never "probably fine."

Verdict format and scoring template: [../assets/signoff-scorecard.md](../assets/signoff-scorecard.md).
Open findings (mid-loop) use [../assets/design-critique-template.md](../assets/design-critique-template.md).

---

## How to run sign-off

### Required inputs

| Input | Why | If missing |
|---|---|---|
| The artifact itself (file, URL, or render) at final resolution | You cannot sign off on a thumbnail | Request a full-res render; do not guess |
| Medium declaration (which per-medium section applies) | Checks are medium-specific | Ask; do not assume |
| Audience + brand constraints (palette hexes, type stack, spacing scale if defined) | Brand-conformance checks need the reference values | Skip brand checks as N-A, note it in the verdict |
| Intended focal point (what should the eye hit first?) | Hierarchy checks are judged against intent, not vibes | Derive from the brief; state your inference explicitly |

### Procedure

1. **Declare** medium, audience, and the intended primary focal point before looking for problems.
2. **Run universal checks** (below) — every medium, no exceptions.
3. **Run the per-medium section** for the declared medium.
4. **Triage findings**: Blocking / Advisory / Nit.
5. **Verdict**: Ship / No-ship per the scoring rule in the scorecard.

### Finding format

Every finding = **mechanism → impact → fix**. A finding without all three is a comment, not a finding.

| Tier | Definition | Verdict effect |
|---|---|---|
| **Blocking** | Fails a pass criterion outright (contrast below minimum, no focal point, broken grid) | ⇒ No-ship until fixed |
| **Advisory** | Meets the letter of the check but degrades the outcome measurably (hierarchy present but competing) | Ship allowed; fix before next iteration |
| **Nit** | Cosmetic, invisible to the audience | Ship allowed; fix if cheap |

### Verdict format (output this, verbatim structure)

```
VERDICT: Ship | No-ship
Blocking: [n] — list each as mechanism → impact → fix
Advisory: [n] — list
Nit: [n] — list or "none"
Scorecard: <link or attached assets/signoff-scorecard.md fill>
```

Severity rules:

- **Blocking** if it fails a pass criterion outright — measured below threshold, count above cap, structural break.
- **Advisory** if it passes the letter but a measurement is within 10–15% of the threshold, or the failure is conditional (only at one breakpoint, only with real data).
- **Nit** if a normal user at normal zoom would not perceive it.

### Triage decision tree

```
Finding observed
├─ Does it violate a stated minimum (contrast ratio, size floor, count cap)?
│  └─ YES → Blocking
├─ Does it pass the minimum but sit within ~15% of it?
│  └─ YES → Advisory
├─ Does it break only under conditions not shown (real data, dark mode, 360px)?
│  └─ YES, and the condition is plausible for this audience → Blocking (test the condition; don't waive)
├─ Is it a consistency miss (radius, spacing, icon weight) visible side-by-side?
│  └─ YES → Advisory (Nit if the elements are never seen together)
└─ Otherwise → Nit
```

Two triage traps: (1) **waiving on intent** — "the designer meant it subtle" does not move a contrast ratio; intent licenses *style*, never *minimums*. (2) **inflating to Blocking** — a Nit list of 20 items is a polish problem for Phase 4 of the tracker, not a gate failure. Blocking is for criteria, not preferences.

## Measurement recipes

How to produce the evidence the checks demand. Vague measurement produces vague sign-offs.

| Claim to verify | Recipe |
|---|---|
| Contrast ratio (U6/U7/W6/T4/P4) | Sample the actual foreground pixel color and the background *directly behind the text* (not the nominal section bg). Over imagery/gradients: sample at the worst-case location (lightest patch under light text isn't the risk — the darkest patch under dark text is; check both edges of the text block). Compute WCAG relative luminance ratio; state the two hexes and the ratio. |
| Grid conformance (U3/U8) | Pick 10 element edges spread across the artifact. Record each edge's offset from the nearest gridline/scale value. Pass = ≥9 of 10 on-grid. Report the off-grid ones. |
| Type scale (U5) | List every distinct font size in the artifact. Divide each by the scale ratio; sizes are conformant if the result is (approximately) another size in the system. Report the orphans. |
| Focal point (U1) | Blur the artifact heavily (or squint). The element still visible/legible is the focal winner. Name it; compare to declared intent. Two survivors = fail. |
| Restraint count (U11) | Per composition region (hero, card, section): list active effects — shadow, gradient, glow, blur, outline, pattern, letterform tricks. Count; cap 2. |
| Touch targets (A2/W4) | Measure the *interactive* area, not the visual glyph. An icon button whose hit area is the 20px icon fails even if it looks bigger. |
| Safe area (M1) | Overlay the platform's crop template on the artifact at true scale. Any critical element intersecting a crop zone fails — check the profile-picture circle, the bottom caption band, and center-crop edges. |
| Dark-mode contrast (T4) | Re-run the U6/U7 recipe in the dark theme. Never port light-mode ratios. |

## Sign-off run order and time budget

| Step | Budget | Output |
|---|---|---|
| 1. Declare medium/audience/focal point | 2 min | Header of the scorecard filled |
| 2. Universal checks | 15–25 min | U1–U14 with evidence |
| 3. Per-medium section | 10–20 min | One block with evidence |
| 4. Triage + findings writeup | 10 min | mechanism → impact → fix per finding |
| 5. Scorecard + verdict | 5 min | Ship / No-ship |

A full sign-off is 45–60 minutes for a complex artifact, 15–20 for a single social card. Significantly faster usually means evidence was skipped; significantly slower usually means the critique loop (design-critique-template.md) should have run first — sign-off is a gate, not a brainstorm.

## Sign-off anti-patterns

**Duplicate checks are never N-A.** Where a universal check and a per-medium check cover the same content (e.g. U13 empty/error states ↔ A3 all states defined; U16 ↔ W11), record the evidence once — in the per-medium check — and mark the universal check Pass/Fail by reference ("= A3"). N-A means *out of scope*, not *covered elsewhere*.

| Anti-pattern | Why it fails | Do instead |
|---|---|---|
| Signing off the mockup, shipping the code | The artifact reviewed ≠ the artifact shipped; CSS drift silently breaks U6/U9 | Sign off the rendered build at a real URL/export |
| Passing N-A by default | N-A without a reason hides untested claims | Every N-A carries a one-line reason in the evidence column |
| One breakpoint, one state | W4/A3 failures live in the states you didn't render | At minimum: smallest + largest breakpoint, default + error state |
| "It passed eval" (generated assets) | The media-generator eval gate measures its rubric, not your sign-off | Generated assets still run the per-medium section after compositing |
| Averaging scores | A 9/10 with a 2.1:1 contrast fail is not a 90% | Verdict rule is binary on Blocking, per the scorecard |

---

## Universal checks (every medium)

| # | Check — testable question | Pass criteria | Common fail |
|---|---|---|---|
| U1 | **Primary focal point** — Can you state in one sentence what the viewer's eye hits first, and does the artifact agree? | Exactly one element wins on ≥2 of: size, contrast, isolation, position. Stated intent matches actual winner. | Two equal-weight heroes (CTA vs headline) fight; eye has no entry point. |
| U2 | **Hierarchy is ordered** — Do the next 2–4 elements read in the intended order? | Squint test / grayscale blur: element importance ordering is still legible. | All body copy at equal weight to supporting elements. |
| U3 | **Alignment/grid conformance** — Does every visible element edge sit on the declared grid (or a documented exception)? | Sample all element edges: ≥95% land on grid columns/baseline; exceptions are intentional (organic shapes, full-bleed). | Card at 16px, sibling at 20px; "close enough" drift. |
| U4 | **Type family count** — Are ≤3 type families in use (incl. weights of system stacks)? | Count distinct families in the artifact: ≤3. | Body uses Inter, headline uses Inter, badges use Inter, then a rogue Georgia in a testimonial. |
| U5 | **Type scale discipline** — Do font sizes derive from one ratio? | Listed sizes form a consistent step pattern (e.g. 1.25×: 12/15/19/24/30/38); no arbitrary 17px between 16 and 20. | Sizes hand-picked per element: 13, 15, 17, 18, 22, 26. |
| U6 | **Contrast — body text** — Does all body text meet WCAG 2.2 AA? | ≥4.5:1 against its actual rendered background (measured, including over imagery/gradients at the text's location). | Gray-on-gray placeholder copy at 2.9:1 "because subtle." |
| U7 | **Contrast — large text & UI** — Do headings ≥24px (or ≥19px bold) and UI components meet minimums? | ≥3:1 for large text; ≥3:1 for icons, input borders, focus rings, chart elements. | Disabled-styled inputs that are actually enabled at 1.8:1. |
| U8 | **Spacing system** — Do all gaps derive from one spacing scale? | Sampled margins/paddings ∈ declared scale (e.g. 4/8/12/16/24/32/48/64); ≥95% conformance. | 14px here, 15px there, 18px elsewhere. |
| U9 | **Corner radii consistent** — Are radii drawn from one set (e.g. 0/4/8/16/full) and applied by component role? | Same role ⇒ same radius. Count distinct radius values: ≤4 + circle. | 6px buttons, 8px cards, 7px inputs. |
| U10 | **Icon style consistent** — Would one person have drawn all icons in the set? | Same stroke weight, same corner treatment, same fill/outline mode across every icon. | Outlined nav icons + one filled gift icon from a different pack. |
| U11 | **Restraint** — Are ≤2 display effects active at once? | Count simultaneous: shadows, gradients, glows, blur, outlines, pattern fills, letter-spacing tricks. ≤2 in one composition region. | Gradient text + glow + drop shadow + pattern background. |
| U12 | **Brand conformance** — Do palette hexes, logo usage, and type match the declared brand constraints? | Colors match declared hexes (or documented tints); logo clear-space and minimum size respected. | Recolored logo, off-palette accent "to add energy." |
| U13 | **Empty/edge states present** — Do states other than the happy path exist or get an explicit deferral? | Zero-state, error, and overflow text have a treatment — or sign-off notes them as follow-up. | Signed off on one perfect screen; truncation at real data breaks layout. |
| U14 | **No orphan artifacts** — Any element that exists only by accident? | Every element is load-bearing or removable. Audit: can you name each element's job? | A divider, a stray spacer, an unused logo lockup drifting in a footer. |
| U15 | **Motion restraint & safety** — Does any animation exceed 300ms feedback or ignore reduced-motion? | Feedback ≤300ms; decorative loops pause on `prefers-reduced-motion`; nothing essential is conveyed by motion alone. | Auto-carousels that never stop; error signaled only by a shake. |
| U16 | **Favicon/meta/crop hygiene** — Do the small renderings hold up? | Favicon legible at 16px; og:image passes M2's thumbnail test; platform crop previews checked. | Gorgeous hero, illegible smudge in the tab bar. |

---

## Web landing page (desktop + mobile)

| # | Check | Pass criteria | Common fail |
|---|---|---|---|
| W1 | One primary CTA | Exactly one visually dominant action per viewport; others are visually secondary (ghost/link style). | Three solid buttons compete above the fold. |
| W2 | Above-the-fold value prop | Value proposition is readable in ≤5 seconds: headline states what/for whom; no scroll required. | Headline is clever brand-speak; product unknowable without scroll. |
| W3 | Viewport hierarchy | Hero (headline+CTA) outranks nav, which outranks footer links — measurable via size/contrast. | Nav row visually heavier than the hero. |
| W4 | Responsive integrity | At 360px, 768px, 1440px: no horizontal scroll, no text clipping, touch targets ≥44×44px (WCAG 2.5.8 AA ≥24px; 44px is the pass bar here). | Grid collapses; CTA wraps to 2 lines at 375px. |
| W5 | Image aspect & resolution | All raster imagery ≥1.5× its display size at target DPR; no visible stretching/pixelation at any breakpoint. | 400px stock photo stretched to 1200px banner. |
| W6 | Text over imagery | Text placed over photo/gradient passes U6/U7 contrast measured at the actual text location (darkest expected region for light text). | White headline over a photo whose bright patch sits exactly behind it. |
| W7 | Whitespace grouping (proximity) | Related elements (label↔input, icon↔text, price↔plan) are visibly grouped: internal gap < ½ the gap to the next group. | Card padding equal to inter-card gap; groups blur. |
| W8 | Link/button affordance | Everything clickable looks clickable and nothing else does; hover/focus states exist for all interactive elements. | Styled div "buttons"; no focus ring visible. |
| W9 | Footer completeness scan | Footer hierarchy ≤ nav hierarchy; legal links legible per U6. | Footer in 10px at 3:1 on brand-tint background. |
| W10 | Load-critical text | No critical text baked into images. | Hero copy is a JPG — invisible to search, screen readers, translation. |
| W11 | Favicon/meta render | Tab icon, og:image, and page title set and on-brand. | Default favicon; og:image shows a screenshot of the debug build. |
| W12 | Semantic structure | Headings form a real outline (one h1, no skips); landmarks (nav/main/footer) exist; interactive elements are real buttons/links, not styled text. | Everything is a `div`; screen reader announces a flat page. |

---

## App UI screen

| # | Check | Pass criteria | Common fail |
|---|---|---|---|
| A1 | Screen has one primary action | The screen's main verb (Save, Send, Next) is the highest-contrast button; every other action is secondary/tertiary. | Destructive "Delete" styled same as primary "Save," side by side. |
| A2 | Touch target size | All interactive elements ≥44×44pt with ≥8pt separation. | 32px icon buttons 4px apart. |
| A3 | State coverage | Default, hover/pressed, focus, disabled, loading, empty, and error states defined for every interactive component on-screen. | Only the default state drawn; error case has no design. |
| A4 | Density tiers | Body text ≥14pt (mobile ≥16pt for primary input text — prevents iOS zoom); secondary meta may go to 12pt minimum. | 11px timestamps as the only date format. |
| A5 | Destructive action separation | Destructive actions are spatially separated and styled distinctly from constructive ones; confirmation for irreversible ones. | "Delete account" as a plain list row between "Change photo" and "Log out." |
| A6 | Form discipline | Labels persist (not placeholder-only); required fields marked; errors appear next to the field with a fix, not just color. | Placeholder-only labels vanish on input; errors are a red toast at screen bottom. |
| A7 | Navigation consistency | Back affordance placement consistent with platform convention (top-left iOS, system back Android); no dead-end screens. | Custom back chevron bottom-right on one screen only. |
| A8 | Scroll/overflow behavior | Content longer than viewport scrolls within a defined region; fixed chrome (nav, CTA bar) doesn't cover content. | CTA bar overlaps the last form field. |
| A9 | Haptics/motion restraint | Motion is ≤300ms for feedback, conveys state change, and respects reduced-motion. | Spring-bounce on every tap; no reduced-motion variant. |
| A10 | Dark mode parity | Screen audited in both modes per the theme section below; no hardcoded hexes that break in one mode. | White-text-on-white-card in dark mode from a `style="color:#fff"`. |
| A11 | Text-expansion tolerance | Layout survives German/Portuguese-length strings (~+35%): no clipping, no overlapping, buttons wrap gracefully. | 32% wider locale labels break every fixed-width button. |

---

## Marketing card / social graphic

| # | Check | Pass criteria | Common fail |
|---|---|---|---|
| M1 | Safe-area compliance | No critical content within platform crop zones (e.g. IG profile-pic circle bottom-left, 1080×1080 center-crop). | Headline starts at the exact edge a platform re-crops. |
| M2 | Glance legibility | Primary message readable at 25% actual size (feed thumbnail). Squint to 150px wide: message survives. | 9-word headline in light 28px — invisible in feed. |
| M3 | Single message | One idea per card. Word count of primary text ≤10 words (advisory) — but: every word must be load-bearing regardless. | Paragraph on a 1080×1080 tile. |
| M4 | Brand anchor | Logo or brand mark present, ≤15% of canvas area, not covering focal content. | Logo dropped dead-center over the product shot. |
| M5 | CTA/prominence honesty | If there's an action ("Swipe up", "Learn more"), it's visually findable in ≤2s; if none intended, no false affordances. | Underlined text that isn't a link. |
| M6 | Text-in-image ratio | If paid placement: text ≤20% of canvas (platform ad policy) or documented exception. | 60% text overlay → ad rejected by platform. |
| M7 | Series consistency | Cards in a set share: palette, type treatment, layout skeleton. Side-by-side test: obviously siblings. | Each card designed fresh; carousel looks like 4 different brands. |
| M8 | Export spec | Correct pixel dimensions, color profile (sRGB for web), format per channel (PNG for graphics, JPG for photos, ≤ platform size caps). | 3MB PNG photo → slow upload, platform recompression artifacts. |

---

## Print / stationery

> Caveat up front: AI agents usually cannot verify press-ready mechanicals (bleed, DPI, die lines, color separations) from a screen render. Check what's checkable; **flag the rest as "requires print-vendor verification"** rather than passing them.

| # | Check | Pass criteria | Common fail |
|---|---|---|---|
| P1 | Safe margins | All text ≥3mm (0.125in) from trim edge; nothing critical within 6mm. | Address 1mm from the postcard edge — guillotine catch risk. |
| P2 | Bleed declared | Full-bleed elements extend ≥3mm past trim, or artifact explicitly notes "bleed requires vendor verification." | Background ends exactly at trim — hairline white slivers when cut. |
| P3 | Resolution | Raster assets ≥300 DPI at final print size (or flagged for vendor check). | 72px web image dropped into a letterhead. |
| P4 | Contrast survives paper | Contrast computed against paper stock (uncoated stock darkens light tints); minimum 4.5:1 for body assuming white stock, adjust for tinted stock. | 20% gray text on cream stock — illegible under office lighting. |
| P5 | Type size floor | Body text ≥8pt (business cards ≥7pt); footnotes ≥6pt. | 5pt legal line on a card — reads as decoration. |
| P6 | Rich black / registration | Large black areas specified as rich black (C60 M40 Y40 K100) or flagged for vendor; small text is K-only. | CMYJ-black text on 6pt type → fringing. |
| P7 | One-fold/two-sided logic | Two-sided pieces: back complements front (orientation consistent when flipped on the correct edge); folds don't cut through headlines. | Back of the card upside-down relative to front. |
| P8 | Grayscale fallback | Design still communicates if the printer drops to grayscale (check: convert to gray, hierarchy intact). | Color-only encoding (red = sale) vanishes. |

---

## Email

Email is the hostile medium: clients strip CSS, block images, and ignore modern layout. Pass = survives Outlook and Gmail image-blocking.

| # | Check | Pass criteria | Common fail |
|---|---|---|---|
| E1 | Single-column structure | Layout works as one column ≤640px wide; multi-column only via tables that stack acceptably when broken. | 3-column float layout → vertical stack of fragments in Outlook. |
| E2 | Web-safe font fallbacks | Every font stack ends in a web-safe family (Georgia, Arial, Helvetica, Verdana, Tahoma, Trebuchet MS, Courier) that preserves hierarchy at similar metrics. | `font-family: 'Fancy Display'` only → Times fallback destroys the scale. |
| E3 | No critical background images | Background images decorative only; all text and CTAs readable with images off. | Whole hero is one image → empty box in image-blocked preview. |
| E4 | Text-based CTAs | Primary CTA is real text (in a styled table cell), not an image. | CTA button = image; with images blocked, email has no action. |
| E5 | Alt text on all images | Every `<img>` has descriptive alt text; decorative images get `alt=""`. | Alt text missing or "logo.png". |
| E6 | Inline styles | All critical styling inline (client `<head>` stripping); no reliance on external stylesheets. | Styles in `<style>` → unstyled soup in Gmail's sandboxed viewer. |
| E7 | Preheader set | Hidden preheader text (40–100 chars) complements, not repeats, the subject line. | "View in browser" as the inbox preview text. |
| E8 | Dark mode sanity | Text colors don't hardcode white/black in ways that invert badly under client auto-darkening; tested or flagged. | `color:#333` text over a transparent bg that the client forces to dark. |
| E9 | Link targets & tracking | All links absolute URLs; plain-text version exists and matches. | Relative links → 404 in the client; no plain-text alternative. |

---

## Icon set

| # | Check | Pass criteria | Common fail |
|---|---|---|---|
| I1 | Pixel-grid conformance | All icons drawn on the declared grid (16/20/24); key strokes land on whole/half pixels at base size. | 24px grid icon rendering blurry at 1× from a 0.3px offset stroke. |
| I2 | Stroke weight uniformity | One stroke weight across the set (or a documented 2-tier system: primary/secondary); measure 3+ icons per weight class. | 1.5px in nav icons, 2px in the settings cog. |
| I3 | Corner treatment uniformity | Same radius family on all rounded terminals (or all sharp); no mixing. | Rounded-cap arrows plus square-cap lines in one set. |
| I4 | Metaphor consistency | Same concept = same metaphor everywhere (one "delete," one "settings"); metaphors match audience mental models. | Trash can in the list, "X" in the toolbar for the same action. |
| I5 | Optical size balancing | Filled visual mass balanced across the set: no icon appears heavier/lighter at equal size (grayscale test at 16px). | The globe icon visually dominates the row. |
| I6 | Container/transparent consistency | Icons either all designed for containers (circles/squares) or all container-free — not mixed. | Two icons in badges, eight naked. |
| I7 | Recognizability at minimum size | Every icon identifiable at its smallest real usage size (usually 16px) — by description test, not vibes: show it, ask what it does. | 16px "merge" icon reads as an arrow into a wall. |
| I8 | Export integrity | Correct viewBox, no stray hidden layers, consistent padding within the canvas (equal optical margins). | One icon's glyphs hug the left edge; another centered. |

---

## Theme / dark mode

| # | Check | Pass criteria | Common fail |
|---|---|---|---|
| T1 | No pure inversion | Dark mode ≠ inverted light mode. Backgrounds aren't #000 with #fff text. | Invert filter: blinding pure white text, dead black bg, broken photos. |
| T2 | Elevation via lightness | Higher surfaces are *lighter* than the background (e.g. bg #121212 → surface #1E1E1E → raised #252525), never via stronger shadows alone. | Shadows invisible on dark; cards indistinguishable from background. |
| T3 | Accent desaturation | Brand accents adjusted for dark (desaturate ~10% or lighten per WCAG); raw light-mode brand hex on dark fails U6/U7. | Primary blue #0057FF button text fails on dark-tinted variant; saturated red reads neon. |
| T4 | Contrast remeasured | U6/U7 re-run **in dark mode** — light-mode ratios do not transfer. | 4.6:1 in light mode, 3.2:1 after the dark palette swap. |
| T5 | Shadows/glows audit | Effects that carry meaning in light mode have dark-mode equivalents (borders, lighter fills); nothing becomes invisible noise. | White glow halos around cards. |
| T6 | Imagery adaptation | Photos/illustrations don't blind (full-brightness white-background product shots get treatment: dim, framing, or rounded containment). | White-background hero PNG glowing in the dark theme. |
| T7 | Semantic colors survive | Success/warning/error hues remain distinguishable from each other and from bg (≥3:1 against surface; hue spacing preserved). | Dark-mode error red and warning orange both collapse to mud. |
| T8 | System toggle respect | Theme follows system preference by default; manual override persists. | Forced light mode; OS dark users get flash-banged. |

---

## Industrial design (physical products) — lighter pass

Depth lives in [award-exemplars.md](award-exemplars.md). Here: the five-to-eight checks that catch most physical-design failures. Several require handling the object — mark "requires physical inspection" honestly if you only have renders.

| # | Check | Pass criteria | Common fail |
|---|---|---|---|
| ID1 | Material honesty | Materials read as what they are; printed wood-grain on plastic, fake brushed metal decals = fail unless deliberately ironic and documented. | Glossy "carbon fiber" sticker on a budget speaker. |
| ID2 | Function visible | You can identify each control's action within 3 seconds, without a manual: affordance matches function (buttons press, sliders slide, handles grip). | Flat panel where every control is a touch zone — no differentiation. |
| ID3 | Control ergonomics | Frequently-used controls reachable one-handed in the declared grip; primary control largest; spacing between controls ≥ finger width (≥12mm touch, ≥15mm physical buttons). | Reset pin directly under the power button. |
| ID4 | Error-proofing | Asymmetric connections can't be inserted wrong; states visible from the user's natural viewing angle (LEDs face the user, not the wall). | USB-B port fits the power connector upside down with force. |
| ID5 | Manufacturing honesty in renders | If judging renders: materials, seams, and part lines plausible for the stated process; no "render chrome" that can't be molded. | CG render with zero parting lines and impossible undercuts. |
| ID6 | Environmental survival basics | Declared environment (kitchen, workshop, outdoors) vs material spec: splash zones aren't bare electronics, sun-exposed parts aren't UV-unstable gloss. | Matte-touch paint specified on a workshop tool that gets solvent-cleaned. |
| ID7 | Brand presence proportionate | Branding ≤ what the context tolerates (consumer: small mark; industrial: label plate); no logo distortion. | 60mm logo across a 90mm device face. |

---

## Scoring

Fill [../assets/signoff-scorecard.md](../assets/signoff-scorecard.md). Verdict rule: **any Blocking fail ⇒ No-ship.** No scoring average can outvote a contrast violation.

## Scope and documented exceptions

- A failed check may be waived only by an explicit, written exception that names the check ID, the reason, and the owner — recorded in the scorecard's evidence column. "Startup scrappiness" is not an exception; "paid-placement policy caps text at 20%, we run 24% deliberately for legibility — owner: design lead" is.
- Exceptions do not stack: three waived N/As in one section means the section wasn't designed, and the verdict reverts to No-ship.
- Re-sign-off scope: after fixes, re-run the failed checks **plus** any check whose fix touched shared elements (a palette change invalidates every U6/U7/T4 measurement, not just the failing one).

## Adapting the checklist to unlisted media

New medium (podcast cover, deck template, kiosk UI, vehicle wrap)? Do not freestyle the review. Derive a section:

1. **Find the nearest listed medium** (deck template ≈ app UI + print; kiosk ≈ app UI with glare/distance concerns) and inherit its checks.
2. **Write 5–10 medium-specific checks in the same shape** — question + numeric/observable pass criteria + common fail. If a check can't be made observable, it's a principle, not a check; find its measurable shadow ("feels welcoming" → "first-time test user finds the primary action in ≤5s").
3. **Name the hostile condition** for the medium (email = Outlook; kiosk = sunlight + standing distance; wrap = curvature + moving viewer) and make the check that survives it Blocking-weight.
4. Submit the derived section alongside the scorecard so the next reviewer inherits it — this checklist grows by accretion, not by reinvention.

## Evidence conventions

| Evidence type | Convention |
|---|---|
| Contrast | `#FG on #BG = R.R:1 (AA pass/fail, sampled at <location>)` |
| Counts (families, radii, effects) | The list itself, not the count alone: `families: Inter, Plex Mono (2/3)` |
| Grid/spacing samples | `10 edges sampled, 9 on-grid; off-grid: pricing card left (+4px)` |
| Screenshot claims | Reference the exact exported file/state; a screenshot without the state name (hover? 360px?) is not evidence |
| Requires-vendor / requires-physical | Stated explicitly with what would be verified — never silently omitted |

## Where this fits

- Mid-loop critique (findings, iterations): [../assets/design-critique-template.md](../assets/design-critique-template.md)
- The gate itself (evidence + verdict): [../assets/signoff-scorecard.md](../assets/signoff-scorecard.md)
- Where audience/brand constraints come from: [demographic-style-mapping.md](demographic-style-mapping.md)
- Full walkthrough of a run: [worked-example-landing-critique.md](worked-example-landing-critique.md)
- Theory behind the checks: [design-principles.md](design-principles.md), [color-theory.md](color-theory.md), [typography.md](typography.md), [negative-space-and-composition.md](negative-space-and-composition.md)
