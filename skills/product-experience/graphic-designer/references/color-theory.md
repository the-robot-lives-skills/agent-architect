# Color Theory

Color models and which to work in, harmony schemes, palette construction, WCAG 2.2 contrast numbers, colorblind-safe practice, cultural meaning (with caveat), and dark mode mechanics. Numbers over vibes.

## Models

| Model | Structure | Strengths | Failure modes for design work |
|---|---|---|---|
| RGB | Additive; 3 channels of emitted light | The device truth; what screens actually output | Geometric distance ≠ perceived difference; "equal RGB steps" look unequal to the eye; averaging RGB gives muddy results |
| HSL/HSV | Hue / Saturation / Lightness cylinder over RGB | Familiar dial-and-slider mental model | Perceptually broken: yellow at L=50 looks far brighter than blue at L=50; rotating hue at constant S/L produces inconsistent apparent saturation and contrast; same S values look wildly different across hues |
| CMYK | Subtractive; ink coverage | Print production reality | Device-dependent (profiles), smaller gamut than screen RGB; never design *in* it — convert to it and proof |
| OKLCH | Perceptual: Lightness / Chroma / Hue, derived from OKLab | Uniform perceived lightness (L tracks actual brightness); equal L = equal apparent contrast across hues; predictable lightness ramps for dark mode; P3-wide, CSS-native (`oklch()`), gamut-checked (can't specify out-of-gamut unknowingly) | Newer/less familiar; hue lines curve slightly (fine in practice); some legacy tooling lacks support |

**Recommendation: build and manipulate palettes in a perceptual space (OKLCH preferred), render in RGB.** Mechanism: the operations you actually perform — "make a 5-step neutral ramp," "darken this button 15%," "pick an accent with the same lightness as the brand color" — are lightness operations, and only perceptual spaces have a lightness axis that corresponds to what eyes see. In HSL these operations silently change apparent brightness, which is why HSL-built ramps need manual per-swatch fudging and OKLCH ramps don't.

Practical consequences:

- A neutral ramp = fixed hue and chroma (small nonzero chroma, e.g. oklch chroma 0.01-0.03 toward a brand hue for "warm grays"), varying L in even steps — comes out visually even by construction.
- Matching lightness across accents: fix L, vary H (and C within gamut). This is impossible to do reliably by eye in RGB/HSL.
- Dark mode becomes arithmetic: same hue/chroma, re-stepped L (see Dark Mode below).

## Harmony Schemes

All schemes are hue relationships; lightness/chroma still must be managed separately (this is the most common reason textbook schemes "don't work" — equal-saturation swatches from a color wheel fight each other in apparent intensity).

| Scheme | Structure | Use when | Watch for |
|---|---|---|---|
| Monochromatic | One hue, varied L/C | Calm, unified, safe; dashboards, docs, dense UI | Can go flat — add contrast via lightness spread and one neutral, not another hue |
| Analogous | 2-3 adjacent hues (~≤60° apart) | Natural, cohesive, low-tension; environmental/organic brands | Low distinctness — don't use for categorical data; adjacent hues converge at small sizes |
| Complementary | Opposite hues (~180°) | Maximum separation; CTA vs. background, sports/team contrast | Vibrating at full chroma when large and adjacent (simultaneous contrast pushes both); resolve by mutating one side to a neutral role and keeping the complement for the single focal element |
| Split-complementary | Base + the two neighbors of its complement (~150-210° total) | Complementary energy with more usable variety and less vibration | Three hues invite over-use; keep base dominant |
| Triadic | 3 hues at 120° | Playful, balanced variety; illustrations, kids' products, multi-category branding | Hardest to keep unified — must dominate one hue (60/30/10) or reads as a carousel |

Selection heuristic: fewer hue relationships = more unified but less informational range. Data/UX surfaces lean monochromatic+neutral with one accent; brand/marketing moments can spend a complementary or triadic relationship on the hero.

## Palette Construction

1. **Neutral ramp first** (5-9 steps, near-zero chroma, even L steps): page background, surface, border, text-primary, text-secondary. Neutrals are ~90% of pixels; get this ramp right and most contrast problems disappear. Tint the ramp with a whisper of brand chroma (C ≈ 0.01-0.02) for cohesion without calling it color.
2. **One accent** carrying the brand/CTA meaning, chosen for enough chroma to survive at UI sizes and with L placed to clear its contrast obligations against the surfaces it sits on.
3. **At most a second accent** reserved for a distinct *meaning* (success/error/warning are semantic, not decorative — see below), not for variety.
4. **60-30-10 allocation**: ~60% neutral/background, ~30% secondary structure (surfaces, muted elements), ~10% accent. The ratio works because accent value comes from scarcity — attention is drawn by contrast against a quiet field, and 10% is about the ceiling before "accent" stops meaning anything.
5. **Semantic colors get fixed slots** (success green, error red, warning amber, info blue) with their own L/C tuned per theme; never borrow the brand accent to also mean danger.

Anti-patterns: palette-by-swatch-picking (no ramp, no L discipline); accents used at 30%+ coverage (spends the contrast budget); five accent hues in one product (unity dies, similar to the type-family cap).

## WCAG 2.2 Contrast Numbers

Computed as relative-luminance ratio, (L1+0.05)/(L2+0.05), range 1:1 to 21:1 (black on white).

| Requirement | Ratio | Applies to |
|---|---|---|
| Normal text (AA) | **4.5:1** | Body and most text below large-text threshold |
| Large text (AA) | **3:1** | ≥18pt (24px) regular, or ≥14pt (≈18.5px) bold |
| AAA text | 7:1 (normal) / 4.5:1 (large) | Aspirational for long-form reading |
| UI components & graphical objects (AA, 1.4.11) | **3:1** | Button borders, input borders, focus indicators, icons carrying meaning, chart elements — states (disabled excepted) |

WCAG 2.2 additions relevant to color work:

- **Focus appearance (2.4.11/2.4.13 AA)**: focus indicator must be ≥2px perimeter area change and 3:1 contrast between focused/unfocused states.
- **Target size minimum (2.5.8 AA)**: interactive targets ≥24×24px (WCAG's floor; platform guidance like 44px is still the better default).

Non-negotiables: contrast can never be satisfied by hue difference alone — it is a *lightness* difference, which is exactly why perceptual-space palettes make compliance checkable by formula. Disabled controls are exempt from 4.5:1 but still shouldn't fall below ~2:1 or "disabled" becomes "invisible."

Verification: compute, don't eyeball. Gray-on-white that "looks fine" is routinely 2.8:1; light-gray placeholder text fails habitually (aim: placeholders still ≥4.5:1, or use labels instead of placeholders).

## Colorblind-Safe Practice

- Prevalence: ~8% of men, ~0.5% of women have congenital color-vision deficiency (red-green types dominate: deuteranomaly most common, protanomaly, then rare tritanomaly blue-yellow). A red/green-only status system fails ~1 in 12 male users.
- **Never encode meaning in hue alone.** Every color signal needs a redundant channel: icon/shape (▲ warning, ✓/✗), text label, position, or lightness ordering. The palette then only needs to survive *distinguishability*, not carry semantics solo.
- Categorical palettes: vary lightness and saturation between neighbors, not just hue; test in a deuteranopia simulation (most simulators default to it). Blue-orange is the deuteranopia-safe complementary axis (blue is nearly always preserved; the red-green axis collapses).
- Sequential data ramps: lightness-monotonic ramps (dark→light) work for all CVD types; hue-only rainbow ramps do not (and distort perceived order — lightness is read as magnitude).
- Errors/success: pair red/green with icons and text universally, not "for accessibility" as an afterthought — the redundancy helps sighted users scanning fast, too.

## Cultural Color Meaning

| Color | Common Western reading | Notable divergences |
|---|---|---|
| Red | Danger, urgency, passion, sales | Luck/celebration/prosperity in China (weddings); mourning in parts of Africa; purity in India |
| White | Purity, weddings, cleanliness | Mourning/death in much of East and South Asia |
| Blue | Trust, corporate, calm, tech | Mourning in some Middle East contexts; generally low-divergence and safest global hue |
| Green | Go, nature, success, eco | Sacred in Islam (use care with casual/decorative use); exorcism/unlucky connotations in some contexts |
| Yellow | Caution, optimism, cheap attention | Royalty/imperial in China; mourning in some Latin American and African contexts |
| Purple | Luxury, royalty, creativity | Mourning in Thailand/Brazil contexts; historically dye-expensive → luxury is itself a convention |
| Orange | Energy, affordability, autumn | Sacred/saffron in Hinduism and Buddhism; Netherlands national identity |
| Black | Sophistication, death, formality | Age/honor in parts of Africa; formality nearly universal |
| Gold | Wealth, premium | Luck/divinity across many Asian contexts (consistently positive) |

**Caveat — against essentialism**: these are statistical tendencies from marketing research and convention, not laws of perception or universal psychology. Divergences wash out with: (a) context (a red "Sale" badge in China reads as sales, not celebration), (b) globalization exposure, (c) the element's other signals (shape, text, position dominate meaning). Practical rule: don't build a *load-bearing* meaning on a hue with a known hard conflict for your audience (white as the celebratory color in a wedding product for East Asian markets); otherwise design with your palette's internal semantics and let copy and iconography carry the rest.

## Dark Mode

The goal is comfortable low-ambient-light reading, not inverted photos. Mechanisms:

1. **Never pure hue inversion** (inverting a light design swaps every semantic: red↔cyan, blue↔yellow; photos become negatives; white text on black causes halation — light text bleeds perceptually against dark ground for astigmatic readers, ~30-50% of people). Build dark mode as its own mapping from your palette tokens.
2. **Surface elevation via lightness steps, not shadows**: shadows are invisible on dark backgrounds. The dark-mode ladder: background ≈ oklch L 0.13-0.18 (not #000), raised surfaces step lighter (L 0.18 → 0.22 → 0.25...). Mechanism: more light = closer to viewer is the inverted lighting metaphor dark mode actually uses.
3. **Desaturate and lighten accents**: saturated accents at full chroma on dark ground vibrate and read louder than the same color on white (simultaneous contrast against a dark field). Reduce chroma ~10-20% and raise L so accents hold their role without shouting. A brand accent that passes 4.5:1 on white often *over*-passes on dark and needs stepping.
4. **Text is not pure white**: #FFFFFF body text on pure dark maximizes halation; ~oklch L 0.90-0.95 reads as white with less glare. Secondary text keeps ≥4.5:1 against *its own surface*, not the page background.
5. **Never reuse light-mode grays**: a light-mode border gray (L≈0.7) is unreadable as a border on dark; every neutral needs a dark-mode counterpart token.
6. **Semantic colors**: warning amber and success green shift hue slightly (amber→gold, green→mint) to hold contrast and avoid muddiness on dark; error red lightens toward coral.
7. **Images/media**: provide dark variants or dim via overlay; a full-brightness photo in dark mode is the brightest thing on screen and hijacks the elevation hierarchy.
8. **Test in both themes at every contrast obligation**: a token pair that passes 4.5:1 in light mode has no guarantee in dark — contrast is computed per-theme per-surface, and the failure is silent (dark-mode secondary text ported unchanged from light mode routinely lands at 3-4:1).

## Worked Example: Building a Neutral Ramp in OKLCH

Fixed hue (e.g. H = 260 toward the brand blue) and chroma (C = 0.015), varying L in even steps:

| Token | OKLCH | Role |
|---|---|---|
| bg | `oklch(0.98 0.015 260)` | Page background |
| surface | `oklch(0.955 0.015 260)` | Cards, panels |
| border | `oklch(0.90 0.015 260)` | Hairlines, dividers (verify ≥3:1 where borders carry meaning — this one is decorative-weight; interactive borders lighten) |
| text-muted | `oklch(0.55 0.02 260)` | Secondary text (check ≥4.5:1 against its surface) |
| text | `oklch(0.25 0.02 260)` | Primary text |

Two mechanisms to note: (1) the ramp reads as even gray with a faint temperature because L and C are held constant per step — the same construction in HSL (`hsl(260, 15%, N%)`) produces steps of visibly uneven lightness that require per-swatch manual correction; (2) contrast ratios are monotone and predictable in L, so text tokens can be tuned numerically against surface tokens without trial and error.

## Brand Color Integration

When handed one brand color:

1. Convert to OKLCH and read its L. The L value decides its role, not the marketing intent: L ≥ 0.75 can't carry white text (fails 4.5:1) — use it as background/tint with dark text; L ≤ 0.45 works as a button fill under white text; the middle band (0.5-0.7) typically needs a darker shade generated for interactive fills.
2. Generate the interactive set from the brand color by L-steps, not by "similar-looking" hex picks: hover ≈ L+0.03, active/pressed ≈ L-0.04, focus ring ≈ same L at chroma reduced ~30%. Consistent L-deltas make state changes perceptually uniform across every color in the system.
3. If the brand color is mid-L and must do double duty (logo + button), generate a *shade ladder* (3-5 L steps down) and reserve the original for the logo — buttons using the exact logo color usually sit in the contrast failure band.

## Data-Viz Color Basics

| Need | Practice | Mechanism |
|---|---|---|
| Categorical (unordered) | 5-8 max distinct hues, spaced in *perceived* color space (not RGB), each also differing in lightness | Viewers must re-identify the series at every glance; hue-only spacing collapses under CVD |
| Sequential (ordered) | Monotonic lightness ramp, single or dual-hue | Magnitude is read from lightness; hue rotation without L order produces unreadable orderings |
| Diverging (centered on a value) | Two ramps meeting at a neutral mid; equal L-extent both sides | Asymmetric lightness makes one direction look dominant and biases reading |
| Accent/highlight | Gray everything else; highlight one series in brand color | The gray context does the emphasizing — no loud multi-hue default needed |

## Gamut & Rendering Notes

- `oklch()` with high chroma can specify colors outside sRGB (CSS Color 4 clamps via gamut mapping — the browser picks the nearest in-gamut color, which can shift hue). Keep UI chroma values moderate (C ≤ ~0.2) and the issue is moot.
- RGB hex has no notion of "same apparent lightness"; any pipeline that only stores hex tokens must still compute contrast per-pair. Storing OKLCH tokens (or L/C/H alongside hex) makes ramps and contrast maintainable as formulas.
- Wide-gamut displays (P3) will show saturated accents more intensely than sRGB screens — another reason not to push chroma to gamut edges: the design reads different across devices.

## Quick Tests

- **Grayscale test**: palette in grayscale should still show hierarchy; if two functional colors collapse to the same gray, they will fail for CVD users.
- **Squint test**: blur your eyes — the accent should still pop, the neutrals should recede in the right order. Vibrating complementary pairs announce themselves as shimmer.
- **Ratio audit**: measure actual pixel coverage — accent roughly ≤10%, neutrals ≥60%. Over-accenting is the most common palette failure in agent-generated UIs.
- **Contrast lint**: compute 4.5:1/3:1 for every text/border pair programmatically at build time; eyeballing is how 2.9:1 ships.
- **Halation check (dark mode)**: pure-white body text on near-black ground — if the page "shimmers" when read in a dark room, drop text L to 0.90-0.95 and background above pure black.
- **Semantic collision test**: for each accent, name its single meaning. Any hue carrying two meanings (brand + danger), or any meaning split across hues, fails palette construction.
