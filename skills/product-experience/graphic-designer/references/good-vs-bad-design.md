# Good vs. Bad Design — Paired Examples by Medium

Companion to `design-principles.md`. Every pair names the failing **mechanism(s)** —
never bare adjectives — then the fix, then the extracted principle.

Conventions:

- Most pairs are **archetypal** (constructed composites, no real brand). Marked
  `[archetypal]`. Named works appear only where the criticism is widely documented, with
  a citation; never defame real work that merely isn't to our taste.
- Cross-references like → *contrast* point into `design-principles.md` sections.
- Read each pair as: BAD (concrete) → why it fails (mechanisms) → FIX → principle.

---

## Web landing page

### Pair 1 — The logo-soup homepage `[archetypal]`

BAD: A landing page where every module shouts equally — five feature cards each with
their own gradient header, three partner logos at identical scale to the headline, two
competing CTAs ("Book a demo" and "Watch video") in equal-weight buttons placed at the
same vertical level, plus a rotating testimonial carousel.

Why it fails:

- **No focal point**: visual weight is distributed uniformly, so the gestalt
  law of *figure/ground* never resolves — everything is figure, so nothing is.
- **Equal-scale competition**: all display elements within ±10% size of each other;
  hierarchy requires *scale/weight contrast* (see → *hierarchy*), and its absence
  forces the viewer to parse sequentially instead of pre-attentively.
- **Competing CTAs**: two same-weight calls to action split the decision; conversion
  research consistently shows single-primary-CTA pages outperform.

FIX: One hero claim at dominant scale (3–4× the next text level), one primary CTA in an
accent color, partner logos demoted to a single monochrome strip, features moved below
the fold in a quieter grid.

Principle: hierarchy is created by *withholding* weight — give one element everything
and the page gets a spine.

### Pair 2 — Decoration over communication `[archetypal]`

BAD: A hero where the headline sits on a busy mesh-gradient background, floating
decorative blobs overlap the CTA button, and body text is white-on-midtone at 14px
because "it looked vibrant."

Why it fails:

- **Contrast layer missing**: type is placed directly on an unpredictable background
  field; figure/ground separation was left to chance instead of enforced by a scrim,
  duotone, or negative space (the mechanism Apple/Awwwards winners use — see
  `award-exemplars.md`, Web section).
- **Decorative elements in the interaction path**: blobs crossing the button introduce
  camouflage edges around the highest-value element; *proximity and continuity* cues now
  group the CTA with the ornament instead of isolating it.
- **Luminance collision**: white 14px text on mid-saturation gradient sits below
  comfortable contrast; hue variety does not substitute for luminance difference.

FIX: Background gradient only behind/around a clean content plane (solid panel or scrim),
headline scaled up, body darkened or moved to solid ground, decoration clipped to zones
that never intersect type or controls.

Principle: decoration may occupy any plane except the one that carries meaning.

---

## Form / UI screen

### Pair 3 — Misaligned baselines in forms `[archetypal]`

BAD: A settings form where labels float at inconsistent offsets above inputs (some 4px,
some 12px), field widths vary (240px, 300px, 100%) with no column rhythm, the primary
button is left-aligned while a destructive link button sits right-aligned on the same
row, and section headings are centered.

Why it fails:

- **Alignment as structure**: with no shared grid, each row is an independent
  composition; the eye re-anchors on every field (→ *alignment*). Alignment is what makes
  a form scannable as a *column* rather than a list of exceptions.
- **Inconsistent spacing intervals**: gap values that don't come from a spacing scale
  (4/8-based) destroy the rhythm the user's eye uses to predict the next row.
- **Ambiguous action hierarchy**: primary and destructive actions given equal visual
  position weight — placement and weight should rank actions (primary filled-left,
  destructive quiet-far).

FIX: one label offset, one input-column grid, spacing from a 4/8 scale, actions ranked
and positioned consistently (primary right or left per platform convention — pick one).

Principle: in utilitarian screens, consistency *is* the aesthetic; every unique alignment
is a small tax on comprehension.

### Pair 4 — Low-contrast gray-on-gray `[archetypal]`

BAD: A dashboard where secondary text is #999 on #ECECEC, inactive chart series are #AAA
on white, and the "current" tab is #B0B0B0 on #F5F5F5 — everything differentiated only
slightly, on a gray-on-gray scheme chosen for "elegance."

Why it fails:

- **Luminance delta below perception thresholds**: distinction that requires squinting
  is distinction the eye cannot pre-attentively use; body text near the WCAG floor fails
  readability outright for low-vision users (contrast is accessibility, not taste).
- **Flat hierarchy from uniform low contrast**: when *everything* is muted, the intended
  "quiet elegance" inverts — no element can be promoted, so state (active vs inactive)
  has no channel. Elevation needs a luminance *range* to move within.

FIX: define luminance bands (see Linear in `award-exemplars.md`): ground → surface →
text → accent, each ≥1 step apart; reserve mid-gray for genuinely tertiary text; encode
"active" with ≥2 steps plus an accent, not 0.5 steps.

Principle: contrast is a budget — spend it where meaning changes, keep the resting state
comfortable, never below legibility.

### Pair 5 — Dark-mode color inversion `[archetypal]`

BAD: Dark mode produced by inverting the light theme: pure white text on pure black, the
primary blue CTA unchanged (now glowing against #000), shadows still dark-on-dark, and
illustrations with white backgrounds pasted as blinding rectangles.

Why it fails:

- **Inverted polarity, not re-mapped hierarchy**: dark mode requires a new luminance-band
  system; naive inversion swaps all values 1:1, so surfaces that were "slightly elevated"
  become "slightly darker black" — elevation becomes unreadable.
- **Halation**: pure white (#FFF) text on pure black causes glare/vibration for
  astigmatic readers; dark themes use off-white (~#E0–F0 range) on off-black (~#0D–1A).
- **Wrong-plane shadows**: drop shadows are invisible on dark grounds; elevation must
  move to *surface lightness* and borders instead.

FIX: rebuild surfaces as luminance steps above the ground, desaturate/darken brand
accents to avoid glow, replace shadows with 1px lighter borders, re-export media on
transparent/dark grounds.

Principle: dark mode is a hierarchy re-map, not a color swap.

---

## Poster / flyer

### Pair 6 — Ransom-note typography `[archetypal]`

BAD: An event flyer set in four type families and six weights — script headline, condensed
subhead, serif body, sans footer — with justified and centered paragraphs mixed on the
same panel and three accent colors with no system.

Why it fails:

- **Family/weight proliferation**: each new family resets the reader's typographic
  expectations; identity comes from *constraint* (one family, 2 weights — see the Swiss
  archetype in `award-exemplars.md`). Four families read as collage by accident — the
  "ransom note" effect — because variation without a system signals chance, not intent.
- **Mixed justification**: centered + justified + flush-left on one surface means no
  reading rhythm; text-block edges become noise.

FIX: one family, two weights, two sizes (display + body); one alignment rule per
hierarchy level; accent color cut to one.

Principle: typographic identity is the shape of your *constraints*, not the size of your
font library.

### Pair 7 — Kerning failure at display size `[archetypal]`

BAD: A headline in a geometric sans at 120px where "CLICK" reads as "CL ICK" (default
spacing leaves the L–I pair airy) and a tight-tracked serif headline lets "rn" fuse into
"m."

Why it fails:

- **Optical spacing vs metric spacing**: default pair-kerning is calibrated for text
  sizes; at display scale every 1/1000em error multiplies visibly. Combos with
  straight-sided + round glyphs (L–I, T–o, r–n) need manual optical correction.
- **Direction of the error matters**: airy display spacing reads as broken word
  boundaries (CL ICK = two words); over-tight display spacing fuses strokes and breaks
  glyph identity. Both destroy legibility at exactly the size whose job is instant
  reading.

FIX: optically kern display type (equal *visual* gaps, not equal numeric gaps); check the
word still reads when squinted at; test the headline at thumbnail scale.

Principle: at display sizes, spacing *is* the letterforms — a great face with bad
display kerning reads worse than a mediocre face set well.

### Pair 8 — Centered wall-of-text poster `[archetypal]`

BAD: A community-poster flyer with a 120-word paragraph centered in the middle third,
eight lines of even length, no entry point, the date buried in line five, and a border
of clip-art stars framing it.

Why it fails:

- **No reading entry point**: centered symmetric blocks have no directional onset; the
  viewer's eye lands nowhere and gives up. Posters are read in ~2 seconds — hierarchy
  must answer date/what/where *pre-attentively* (→ *hierarchy*, *F-pattern vs centered
  blocks*).
- **Uniform line mass**: centered lines of near-equal width form a gray slab; contrast
  of scale and weight — the mechanisms that create a path — are absent.
- **Frame competition**: the decorative border has the strongest internal contrast, so
  *it* wins the first fixation — decoration outcompeting content (same failure as Pair
  2).

FIX: date/time set enormous as the poster's focal element, what/where as second and third
levels flush-left, supporting prose cut to one line or deleted.

Principle: a poster is a hierarchy diagram that happens to contain words — design the
fixation order, not the paragraph.

---

## Business card

### Pair 9 — Too many fonts + spacing chaos on a card `[archetypal]`

BAD: A 3.5×2" card set in three families (logo display face, decorative script name, a
third sans for contact details), six type sizes, all edges filled to a 3mm margin,
items touching the trim line, and lines of contact info at inconsistent leading.

Why it fails:

- **Scale excision by trim**: content closer than the safe margin gets cropped at
  print tolerance; "full" cards fail physically before aesthetically (material
  constraint — the same discipline NASA's manual encodes as numbers, see
  `award-exemplars.md`).
- **Family count vs area**: at card scale, one family with weight contrast carries all
  hierarchy; three families produce maximum entropy in minimum area — the ransom-note
  mechanism (Pair 6) at its most concentrated.
- **No grid**: six sizes and inconsistent leading means the 12 info items have no
  alignment relationships; the eye cannot group name/title/contacts.

FIX: one family (logo face excepted), name dominant, title secondary, contact block on a
single alignment axis with uniform leading, ≥5mm margins, generous negative space
(the space *is* the premium signal on a card).

Principle: at small formats, restraint scales up to clarity — every additional family
spends area you don't have.

---

## Packaging

### Pair 10 — Stock-photo cringe `[archetypal]`

BAD: A food-product box fronted by a glossy stock image of a model eating the product
unnaturally, beside clip-art wheat sheaves, with the brand name in a fifth-hand
overused display face and a burst-sticker "NEW!" at 40% of panel width.

Why it fails:

- **Semantic mismatch**: the mechanism behind "stock-photo cringe" is *genericity* —
  the image is chosen for availability, so it matches no specific product, farm, or
  person; viewers detect the mismatch (staged smile, wrong demographics, lighting that
  contradicts the package's own palette). Authenticity fails because signifier and
  signified disagree.
- **Decoration competing at the focal zone**: the burst sticker and wheat clip-art sit
  at the visual center, outshouting the brand name — the Pair 2 mechanism again, at
  retail-shelf distance where the panel gets under one second of attention.
- **Overused display face**: a "designed" look assembled from defaults signals
  commodity product; shelf differentiation requires a distinctive, owned type treatment.

FIX: replace the stock scene with honest product photography or illustrated brand
equity (pattern, color field, wordmark-dominant front panel); push ingredients/claims to
side panels; one focal device per front.

Principle: retail packaging is read in glances — one authentic focal device beats five
generic signals.

### Pair 11 — Label hierarchy inversion `[archetypal]`

BAD: A supplement bottle where the flavor (small fact) is the largest element, the
product name is mid-size italic, and legally required facts crowd the front while the
differentiating claim ("3rd-party tested") is set in 8px on the side.

Why it fails:

- **Inverted hierarchy**: visual weight allocated by internal politics rather than by
  the shopper's decision order (what is it → why this one → flavor/size). The biggest
  type answers the shopper's least important question.
- **Front panel misallocation**: regulatory text on the front spends the most valuable
  surface on mandatory-but-unpersuasive content.

FIX: front = product name dominant + one differentiating claim; flavor and size as
secondary; regulatory detail to back/side panel.

Principle: assign weight in the order the audience decides, not the order the
organization thinks.

---

## Presentation slide

### Pair 12 — The document-on-a-slide `[archetypal]`

BAD: A slide with a 90-word bullet list in 14px, six of those words underlined as fake
links, a chart pasted small in the corner with an illegible legend, and the talk's title
repeated as the slide headline.

Why it fails:

- **Medium mismatch**: a slide is read from meters away in seconds while the speaker
  talks; document density (designed for reading at arm's length) fails both distances.
  The audience reads ahead of the speaker and stops listening.
- **Focal competition**: the chart — the actual evidence — is the smallest element;
  weight is inverted relative to argumentative importance (Pair 11's mechanism in
  presentation form).
- **14px as default**: font size set by content volume instead of viewing distance;
  distance dictates a display-size floor (≈24pt+).

FIX: one claim per slide as a full-sentence headline at display scale; the chart full
frame with direct labels (no legend); supporting detail moved to a leave-behind document.

Principle: slides carry assertions, documents carry archives — never both at once.

---

## Email

### Pair 13 — The newsletter ransom note `[archetypal]`

BAD: A marketing email with five font families (web + fallbacks clashing), banner image
with baked-in headline text, centered intro paragraph, left-aligned body, right-aligned
CTA, each section in a different background color, and dark-mode-blind styling (fixed
light-gray text on transparent background).

Why it fails:

- **Client + dark-mode fragility**: hardcoded light-theme colors on transparent
  backgrounds invert under forced dark mode — light gray on light gray becomes invisible.
  This is Pair 5's mechanism arriving through the mail client.
- **Text baked into images**: the headline disappears when images are blocked (default
  in many clients) — the message's most important content has no text fallback.
- **Alignment and palette chaos**: alternating section backgrounds plus three alignment
  axes means every scroll-stop is a new composition; the ransom-note mechanism
  (Pair 6) stretched vertically.

FIX: one family, live-text headline, single alignment axis, one background, colors that
survive both modes (mid-luminance text, solid panels), single CTA repeated at consistent
position.

Principle: email is the least-controlled medium — design for its failure modes (image
blocking, dark-mode forcing, narrow viewports) and restraint is what survives.

---

## Failure-class index

| Failure class | Covered in | Core mechanism |
|---|---|---|
| Ransom-note typography | Pair 6, 13 | variation without a constraint system |
| Kerning failures at display size | Pair 7 | metric vs optical spacing at scale |
| Low-contrast gray-on-gray | Pair 4 | luminance delta below perception floor |
| Spacing chaos / no grid | Pair 3, 9 | alignment absent → no grouping |
| Decoration over communication | Pair 2, 8, 10 | ornament outcompeting content for fixation |
| Stock-photo cringe | Pair 10 | semantic mismatch via genericity |
| Centered wall-of-text | Pair 8, 12 | no entry point; uniform mass |
| Too many fonts | Pair 6, 9, 13 | family count vs hierarchy capacity |
| Dark-mode color inversion | Pair 5, 13 | polarity swap instead of hierarchy re-map |
| Logo soup / no focal point | Pair 1 | uniform weight → no figure/ground resolution |
| Misaligned baselines in forms | Pair 3 | per-row independent compositions |

All principles referenced above are defined in `design-principles.md`; canonical positive
instances of the fixes appear in `award-exemplars.md`.
