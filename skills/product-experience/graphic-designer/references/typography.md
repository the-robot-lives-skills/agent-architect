# Typography

Typeface classification with named examples, anatomy, pairing mechanics with worked pairings, modular scales, body-text rules, spacing/kerning, and the common failure modes. All claims mechanism-level.

## Classification

| Class | Anatomical signature | Named typefaces | Voice / use |
|---|---|---|---|
| Old-style serif | Angled stress, bracketed serifs, moderate contrast; eave/axis tilts left | Garamond, Bembo, Palatino, Minion | Bookish, humane, warm; long-form reading, literary |
| Transitional serif | Vertical stress, higher contrast than old-style, sharper brackets | Baskerville, Times New Roman, Georgia, Freight Text | Rational, neutral-professional; bridging old/new, editorial |
| Didone (modern) | Extreme thick-thin contrast, hairline serifs, vertical stress | Didot, Bodoni, Playfair Display | Fashion, luxury, drama; display sizes only — hairlines vanish small |
| Slab serif | Rectangular, unbracketed (mostly) serifs, low contrast | Rockwell, Museo Slab, Roboto Slab, Archer | Sturdy, earnest, friendly-industrial; headings, marketing, badges |
| Humanist sans | Based on handwriting/calligraphic skeleton; open apertures, varied stroke | Gill Sans, Optima, Frutiger, Source Sans, Open Sans | Warm, approachable, highly legible; UI and wayfinding |
| Geometric sans | Built from circles/lines, single-stroke feel, closed apertures | Futura, Avenir, Montserrat, Circular, Poppins | Clean, systematic, brand-forward; headlines, logos, posters |
| Neo-grotesque sans | Neutral, closed apertures, near-monolinear, minimal personality | Helvetica, Arial, Inter, Roboto, Univers | Invisible default; UI, corporate, everything |
| Monospace | Fixed advance width, exaggerated differentiation (0 with slash/dot) | Courier, IBM Plex Mono, JetBrains Mono, SF Mono | Code, tabular data, technical voice, terminals |
| Display | High personality, optimized for large sizes only | Cooper Black, Impact, Clarendon (at size),lobster-class scripts | Posters, hero moments; never body text |

Selection mechanics: match *optical size to actual size*. High-contrast faces (didones) lose hairlines below ~24px; wide humanist faces survive small sizes; text faces designed for 9-12pt print reproduce poorly as 14px screen text unless hinted/web-optimized.

## Anatomy Essentials

Terms needed to reason about fit and spacing:

- **x-height**: height of lowercase (vs. **cap height**). High x-height (Inter, Verdana) = better small-screen legibility; low x-height (Garamond) = elegant but shrinks badly.
- **Aperture**: opening of letters like c, e, a. Open apertures (humanist) resist blur and small sizes; closed apertures (geometric, Helvetica) look tighter but mush at small sizes.
- **Stress**: axis of thick-thin transition. Angled = calligraphic origin (old-style); vertical = rationalized (transitional/didone). Stress consistency is what "harmonizes" two serifs.
- **Serif bracket**: the curve joining serif to stem. Brackets soften; absence reads sharper/constructed (slab, didone).
- **Counters**: enclosed white spaces (inside o, e). Generous counters = legible at small sizes; this is the white space that does the parsing, and it's the first thing lost when condensed faces shrink.
- **Ascender/descender**: stroke extents beyond x-height; they define the *line gap* feel and constrain safe line-height minimums.
- **Terminal**: stroke ending (ball, beak, sheared). Terminal style is a strong class marker and a quick way to see whether two faces share a design sensibility.

## Pairing Rules

1. **Pair by contrast, not by similarity**: combine classes with an articulable structural difference (serif + sans; mono + humanist sans; didone + geometric sans). Two faces that are almost alike (two neo-grotesques, Georgia + Times) read as an accident — the eye registers mismatch without a reason.
2. **Share one structural trait**: same x-height region, similar stroke weight at body size, or a shared era/stress logic. Contrast provides the differentiation; the shared trait provides the harmony.
3. **Assign roles, keep them fixed**: Face A = headings, Face B = body, forever. Role-swapping mid-design destroys the learned vocabulary.
4. **Cap at 2-3 families** (rare third: mono for code/data, or a display face for the hero). Each added family is another voice the page must reconcile.
5. **Weight does work families shouldn't**: before adding a family, ask whether a weight change in the existing one answers the need. It usually does.

### Five Worked Pairings

| Pairing | Roles | Why it works mechanically |
|---|---|---|
| Playfair Display + Source Sans Pro | Display/heading + body | Didone's extreme contrast and hairline serifs are maximally different from a low-contrast open-aperture humanist sans — unambiguous contrast; both have generous x-heights at their working sizes, so the shared trait holds |
| Montserrat + Merriweather | Headings + body | Geometric closed-form caps vs. sturdy open-aperture slab-ish text serif; Montserrat's wide, even widths give headings a poster rhythm while Merriweather's large x-height matches Montserrat's vertical proportions at body size |
| Inter + IBM Plex Mono | UI/body + code/data | Both neo-grotesque-derived with matching x-height and weight ranges, so inline mono snippets align visually; the mono's fixed rhythm supplies the contrast axis (technical voice) without a second proportional voice |
| Futura + Garamond | Headings + body | Geometric constructed vs. calligraphic old-style — maximally different construction; historically a canonized combination (Vogue) because Futura's circles echo the round forms of Garamond's bowls while the stress axis differs |
| Avenir + Freight Text | Headings + body | Geometric-humanist hybrid sans over a transitional text serif; Freight's slightly angular serifs answer Avenir's geometric terminals, and their weight curves run parallel at comparable optical sizes |

## Modular Scales

Pick a base body size and multiply by a fixed ratio for each step. The ratio choice trades density against drama:

| Ratio | Value | Steps feel | Fits when |
|---|---|---|---|
| Minor third | 1.200 | Tight, many usable levels | Dense UIs, dashboards, docs — needs fine hierarchy without huge jumps; screens where vertical space is scarce |
| Major third | 1.250 | Moderate, comfortable | Default for marketing/product sites; balanced |
| Perfect fourth | 1.333 | Punchy, few levels | Posters, editorial, hero-driven layouts — bold section jumps |
| Augmented fourth / tritone | 1.414 | Very dramatic, 2-3 levels only | Display-heavy art direction; oversized numerals |
| Perfect fifth | 1.500 | Extreme | Posters, covers; rarely more than title/sub/body |
| Golden ratio | 1.618 | Largest jump; same drama tier as 1.5 | Anywhere 1.5 would work — the value itself is not magic (see negative-space-and-composition.md); prefer 1.5 for cleaner math |

Working practice: generate the ladder down as well as up (body ÷ ratio for captions, small print); round to whole pixels but never round two different steps into the same value — collapsing steps destroys the scale's whole purpose. Screen UIs often blend a 1.2 type scale with an 8pt spacing scale (typography and space are independent systems; keep them in sync only where they touch, e.g. heading margins).

## Numerals & Figures

An often-forgotten axis when choosing faces for data or UI:

| Style | Behavior | Use |
|---|---|---|
| Lining (titling) figures | All cap-height; uniform height | Headings, most modern UI — but columns of them don't align vertically by width |
| Old-style (text) figures | Ascend/descend like lowercase (3, 4, 5, 7, 9 vary) | Flowing prose — blend into lowercase texture; bad in tables |
| Tabular (monospaced) figures | All equal advance width | Tables, timers, prices, any column that must align — digits swap without layout shift |
| Proportional figures | Width varies per digit | Body text; tighter setting than tabular |

Check when picking a UI/numbers-heavy face: does it ship tabular figures (`font-variant-numeric: tabular-nums`)? Inter, IBM Plex, and most system UI faces do; many display faces don't. A price list set in a proportional-figure face jitter-aligns — one of the clearest amateur tells in data UIs.

## Vertical Rhythm

- Set body line-height as the rhythm unit (e.g. 24px at 16px/1.5); make margins between text elements multiples of that unit so baselines land on a shared grid across columns.
- Mechanics: heading margins follow the pattern space-above > space-below (typically 2:1 or greater) — the heading must bind to the text it introduces (proximity), not the section it ends.
- `text-box-trim`/cap-height trimming (where supported) removes the leading baked above cap-height and below baseline, which is why CSS-trimmed headings align flush to cards while default headings float a few pixels low — the font's internal leading, not a margin, causes the gap.

## Body-Text Rules

| Rule | Value | Mechanism |
|---|---|---|
| Measure (line length) | 45-75 characters; ~66 ideal | Short lines force excessive return sweeps (eye travel), tiring the reader; long lines cause return-sweep overshoot to the wrong next line (double-reading/skipping). Fix with max-width, not smaller text |
| Line-height | 1.4-1.6 × font size for body | Below ~1.4 ascenders/descenders collide visually (lines merge); above ~1.6 the eye loses track of which line is next. Headings: 1.0-1.2 (large sizes have internal air) |
| Web body floor | 16px (≈12pt) | Browser default; below it, x-heights at typical viewing distances fall under comfortable fixation size. Secondary text ≥ 12-14px, never below 12px |
| Paragraph separation | Spacing between paragraphs ≥ line-height gap, or first-line indent — never both weakly | The paragraph boundary must be signaled by exactly one mechanism, or it's invisible; half-hearted signals read as sloppiness |
| Line height × measure interaction | Longer measure → slightly more line-height | The extra leading helps the return sweep land on the correct line over a longer horizontal travel |
| Alignment | Left-ragged (left-aligned) for Latin body text | Ragged-right preserves natural word spaces; justification creates rivers and uneven word spacing without hyphenation; centered body text destroys the left scan anchor |

## All-Caps Tracking

- Add letter-spacing to all-caps text: roughly **+0.05em to +0.1em** for short labels, up to **+0.15-0.2em** for long all-caps lines. Mechanism: caps lack ascenders/descenders, so their rectangular silhouettes merge without extra air; uniform-height shapes have fewer differentiation cues, and tracking restores word-boundary parsing.
- Conversely, never add meaningful tracking to lowercase body text — it breaks the word-shape recognition lowercase readers rely on (mixed-case words have distinctive outlines; caps all have the same outline).
- All-caps + tight tracking (below 0) is a display-only move at large sizes where counters stay open; at small sizes it fuses.

## Kerning: Optical vs. Metric

- **Metric kerning**: the font's built-in pair tables. Correct for 95% of text settings; use it as the default everywhere.
- **Optical kerning**: algorithmic spacing computed from glyph shapes; rescues pairs missing from the table (unusual ligatures, mixed sizes, display settings). Costs: can fight the designer's intended rhythm in text faces.
- Practice: metric for body, optical (or manual) for display/logotype where pairs are huge and idiosyncratic (AV, To, Wa, ry). Problem pairs to check in headlines: AV, AT, AW, Ay, Ta, Va, We, Yo, r., ff, ft, and any period/quote adjacency.
- Tracking ≠ kerning: tracking is uniform spacing applied across a range; kerning is pair-specific. Set tracking first, kern after.

## Common Failures

| Failure | Why it's wrong | Fix |
|---|---|---|
| Fake bold / fake italic (synthetic styling of a face lacking that weight) | Rendering engines slant-shear or smear strokes; letterforms lose construction, counters close, spacing breaks — visibly wrong at display sizes, mushy at text sizes | Load real weights/styles (or a variable font axis); if unavailable, use a face that has the weights you need |
| Centered body paragraphs | Ragged both edges removes the left scan anchor; return sweep has no fixed target; skimming fails | Center only short, isolated, symmetric elements (pull quotes, buttons, hero lines) |
| Orphans / widows (single lines stranded at paragraph/column ends/starts) | Breaks the paragraph block visually; a widow at a column top appears to belong to the previous column's context | CSS `orphans`/`widows`, text-wrap: balance on headings, non-breaking spaces before the last word or in the two-three word tail of headings |
| Rivers (diagonal white channels through justified/loose text) | Word spaces aligning across lines form a contour the eye follows instead of the line of type | Enable hyphenation, adjust measure, or switch to ragged-right; tighten word-space variance |
| Too many type families | Each new voice restarts parsing; similarity between "almost matching" families reads as error; weight/size vocabulary becomes unreconcilable | Cap at 2-3; get weights/widths from a variable font before adding a second family |
| Headings too tight vertically (line-height ~1.4 on huge display text) | Large sizes carry their own internal leading; extra line-height disconnects multi-line headlines | Line-height 1.0-1.2 for display sizes; scale line-height inversely with size |
| Contrast-typeface at small sizes (didone body text) | Hairlines drop below pixel/rendering threshold; strokes flicker or vanish | Restrict high-contrast faces to ≥24px; use a text face for body |
| ALL CAPS for long body passages | Word outlines identical, reading speed drops, effective noise level rises | Caps for labels/short emphasis only, with tracking |

## Responsive / Fluid Type

- Fixed breakpoints with fixed sizes cause visible jumps; `clamp(min, preferred, max)` with a viewport-relative preferred term gives linear interpolation between floors and ceilings — e.g. `clamp(2rem, 5vw + 1rem, 3.5rem)` for an H1.
- Mechanism to respect: reading size is set by the *eye and device*, not the viewport — body text should NOT scale with viewport width (keep the 16px floor at every breakpoint); only display sizes scale. Fluid body text on desktop reaching 20px+ inflates measure past the 75ch ceiling.
- Scale the ratio, not just the sizes: small screens often need a *tighter* modular ratio (1.2) because dramatic jumps waste scarce vertical space; large screens can afford 1.25-1.333.

## System-Level Type Setup

A minimal, safe type system for a product or site before any aesthetic choice:

1. One text family with a full weight range (or a variable font) + optionally one display/mono voice.
2. A modular scale generating 5-7 sizes: caption, small, body, large-body, H3, H2, H1 (screen UIs rarely need more).
3. Fixed role mapping: every text node in the product resolves to exactly one of those sizes/weights — if a design calls for a size off the scale, the scale changes once, globally, or the design is wrong.
4. Line-height pairs fixed per role at definition time (body 1.5, headings 1.1-1.2, captions 1.3-1.4) so spacing tokens and typography stay coupled where they touch.
5. Numeric style decided once (`tabular-nums` for data contexts, proportional for prose).

The value of fixing these five decisions first: every later layout decision inherits them, repetition is automatic, and review conversations shift from "what size is this?" to structural questions.

## Quick Tests

- **9-point test**: at thumbnail size, can you still distinguish heading/body/caption? If not, size steps are too close.
- **X-ray test**: turn text to gray boxes (or blur). The gray masses should show a clean rhythm and consistent left edge — bumps reveal orphans, bad rag, and uneven spacing.
- **Read-aloud test at arm's length**: any line you can't comfortably track on the first pass fails the measure/line-height contract.
- **Family census**: count distinct families and orphan styles. More than 3, or any style used exactly once with no unique meaning, fails the pairing rules.
