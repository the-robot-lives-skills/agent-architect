# Design Theory Foundations

Perceptual mechanics that make layouts legible: Gestalt grouping laws, line/shape psychology, visual weight, scanpaths, and a semiotics primer. Mechanism-level claims only — each entry states what the eye does and why, not aesthetic opinions.

## Gestalt Laws

The visual system pre-attentively groups elements before conscious recognition (~100-200ms). Grouping is computed from specific image signals; each law below names one signal. Violating a law does not merely look "off" — it causes viewers to group elements into the wrong objects, which produces wrong task behavior (clicking the wrong thing, misreading a table row).

### Proximity

| Aspect | Content |
|---|---|
| Definition | Elements near each other are perceived as one group; distance dominates over shape, color, or content when computing groups. |
| Design application | Space related controls together and insert larger gaps between unrelated groups. Spacing ratio is the signal: intra-group gap should be roughly half or less of inter-group gap (e.g. 8px inside a group, 24px between groups). Forms: label belongs to its field, not the field above it. |
| Failure mode | Uniform spacing everywhere → groups dissolve into an undifferentiated field; users can't tell if a label describes the input above or below it. Fieldset padding equal to item spacing collapses the fieldset boundary. |
| Quick test | Squint or blur the layout: do clusters still read as correct groups? If all gaps are equal, proximity is saying nothing — the design has no grouping signal. |

### Similarity

| Aspect | Content |
|---|---|
| Definition | Elements sharing visual properties (color, size, shape, orientation) group together even when far apart — color is the strongest similarity signal, then size, then shape. |
| Design application | Style all interactive elements of one kind identically (all links same color, all primary buttons same fill). Use consistent fill to mark "these rows are the same category" in tables and legends. |
| Failure mode | Restyling one instance of a repeated element (one button in a different color with no meaning attached) splits the class; users hunt for a reason the odd one differs. Two same-colored elements that have unrelated meanings create a false group. |
| Quick test | List every distinct visual style in the design; each must map to exactly one meaning. Any style with two meanings, or any meaning with two styles, is a similarity bug. |

### Closure

| Aspect | Content |
|---|---|
| Definition | The visual system completes interrupted contours — it perceives a whole shape from partial evidence, because completing familiar forms is cheaper than encoding fragments. |
| Design application | Logos and icons can omit contour segments; the viewer supplies them (e.g. broken-outline animals, negative-space logos). Dashed/dotted borders still read as continuous rectangles. Data viz: slight gaps in a bar chart's bars don't prevent reading bars as bars. |
| Failure mode | Too little evidence: if gaps exceed roughly the shape's local feature size, the brain stops completing and the mark reads as noise or as unrelated fragments. Closure also makes viewers "see" shapes you didn't intend (a C-shaped logo reads as a broken ring, not a C, if the gap is wide). |
| Quick test | Delete 10-20% of an outline; if the identity survives, you were riding closure — if not, the identity was carried by full contour and closure isn't buying you anything. |

### Continuity (Good Continuation)

| Aspect | Content |
|---|---|
| Definition | Elements arranged on a line or smooth curve are grouped, and the eye follows the smoothest path through intersections — a crossing of two lines is seen as two lines, not four segments or an X-shape. |
| Design application | Align elements along shared edges and baselines; aligned columns read as one object spanning vertically. Connectors in diagrams: smooth curves survive crossing better than right-angle segments. Carousels/overlapping cards: continuity lets a card's edge "continue under" the next card. |
| Failure mode | Slightly broken alignment (2-4px off) is worse than no alignment: the eye follows the near-collinear edge and trips at the break, reading it as sloppiness or as a deliberate step. Sharp-angle zigzag connectors encourage mis-grouping at each vertex. |
| Quick test | Overlay straight edges across the layout: elements that almost touch an edge but miss by a few pixels are continuity violations. Nudge them onto or clearly off the line. |

### Common Fate

| Aspect | Content |
|---|---|
| Definition | Elements moving together, in the same direction at the same speed, group — motion is the strongest grouping signal of all, overriding proximity and similarity. |
| Design application | Animate grouped items as a unit (a menu slides in with all its items; rows of a list stagger by tiny offsets, not independent paths). Hover states: move/scale a whole card, not its text separately. Loading skeletons should shimmer in one direction. |
| Failure mode | Per-element animations with different easings/directions shatter perceived groups — a card whose icon bounces while its label fades reads as three objects. Also: parallax effects that move foreground/background differently deliberately exploit this; overuse splits the page into ungrouped layers. |
| Quick test | Play the animation with sound off at 0.25x: does everything that "belongs together" move as one rigid or coherently-transforming unit? Any element moving on its own trajectory is a common-fate violation or a deliberate separation — decide which. |

### Figure-Ground

| Aspect | Content |
|---|---|
| Definition | The visual system partitions the field into an object (figure) and its surroundings (ground), driven by cues: smaller area, convexity, surround, contrast, and familiarity tend to become figure. Ambiguous stimuli flip between readings. |
| Design application | Modals: dim the page behind (weaken ground contrast/texture) so the dialog wins figure status. Overlapping elements: the one on top with a shadow reads as figure; add shadow strength to win ambiguity. Logos exploiting reversible figure-ground (FedEx arrow, negative-space marks) hide the secondary figure in ground. |
| Failure mode | Equal-area, equal-contrast compositions have no stable figure — the image "vibrates" between readings and feels agitating. A drop shadow on a background pattern puts the pattern in competition with content. Watermarks placed mid-content compete for figure. |
| Quick test | Ask: for each region, what is object and what is backdrop? If two answers are equally plausible for any region, strengthen one side (contrast, shadow, area) or the composition flickers. |

### Symmetry / Prägnanz

| Aspect | Content |
|---|---|
| Definition | Prägnanz (the master law): the visual system settles on the simplest, most regular interpretation available — symmetry, in particular, is detected fast and groups mirrored elements even across a gap. Simplicity = fewest elements, fewest angles, most regular contours. |
| Design application | Mirrored layouts, symmetric icon sets, and evenly weighted headers are parsed quickly and read as stable, finished objects. Symmetry communicates "one object / balanced state"; asymmetry communicates "process / tension / direction." Use symmetric compositions for states of rest (hero, logo lockups), asymmetric for momentum (landing flows, CTAs with implied direction). |
| Failure mode | Near-symmetry: mirror a layout and then differ one side by a small amount — the eye detects the broken symmetry harder than either pure symmetry or clear asymmetry. Over-applying Prägnanz (forcing everything circular/regular) erases needed information distinctions. |
| Quick test | Reflect the layout horizontally (or vertically): if it doesn't match, the asymmetry should be load-bearing (carrying hierarchy, direction, or meaning). Cosmetic near-asymmetry should be snapped to symmetry. |

## Line, Shape, Form

### Line weight psychology

| Weight | Perceptual effect | Typical use |
|---|---|---|
| Hairline (≤1px) | Precision, quietness; recedes; at small sizes risks sub-pixel rendering shimmer | Dividers, table rules, minimal chrome |
| Regular (1-2px) | Neutral structure; the default voice | Icon strokes, card borders, charts |
| Bold (3px+) | Assertiveness, mass; advances toward the viewer | Emphasis strokes, active states, posters |
| Variable/contrast (thick-thin, e.g. didone stems) | Formality, editorial elegance — mimics broad-pen calligraphy | Display serif faces, luxury branding |
| Uniform stroke (monolinear) | Technical, systematic, friendly-neutral — reads as "drawn by one tool" | UI icons, geometric logos |

- Stroke consistency within a family: icons sharing one nominal weight (e.g. all 1.5px at 24px box) read as a set; mixed weights read as mixed sources.
- Weight vs. scale: a heavy small element can outweigh a large light one — weight is an independent axis of emphasis.

### Geometric vs. organic

- **Geometric** (circles, squares, exact polygons): constructed, stable, artificial; signals precision, systems, technology. Circles read as soft/complete/infinite; squares as stable/orderly; triangles as directional/tension (point implies motion).
- **Organic** (irregular curves, blobs, hand-drawn contours): natural, human, imperfect; signals warmth, craft, approachability. Slightly-wavering lines carry evidence of a hand and lower perceived corporate distance.
- Mixing registers: one dominant register with small doses of the other gives contrast (geometric UI + organic illustration humanizes it); 50/50 mixes read as unresolved.

### Form

- Form = shape given depth cues (shading, perspective, overlap). Flat design removed form cues; the return of soft shadows/neumorphism re-added them at the cost of contrast semantics (shadows that carry both "depth" and "disabled" meanings conflict).
- Consistent light source: shading direction must agree across all elements in a composition; two light sources read as collaged from different scenes.

## Visual Weight & Perceptual Hierarchy

Visual weight = how strongly an element pulls the eye. Weight is computed from (roughly in influence order):

| Factor | High weight | Low weight |
|---|---|---|
| Contrast against surroundings | Isolated dark on light | Blends into background |
| Size | Large | Small |
| Density / ink | Solid fill, bold text | Outline, thin text |
| Color | Warm hues (red/orange), saturated | Cool, desaturated |
| Position | Upper region of composition, center | Lower region, edges |
| Isolation | Surrounded by whitespace | Packed among neighbors |
| Motion | Animated | Static |

Hierarchy construction: assign exactly one element the maximum total weight (the entry point), then order remaining elements in descending pull. Hierarchy fails when two unrelated elements tie (the eye oscillates) or when the intended entry point is out-pulled by incidental heavy elements (e.g. a large dark image out-pulling the headline).

Aim for 3 discernible levels (primary / secondary / tertiary). Fewer = flat; more than 4-5 = hierarchy noise where distinctions fall below notice.

## Scanpath Basics

Eye-tracking regularities worth knowing as constraints:

- **F-pattern** (text-heavy pages, skim reading): two horizontal sweeps near the top, then a vertical scan down the left edge. Consequence: front-load the informative words of headings and list items — later words in a line may never be fixated on a skim. Left-aligned text beats centered/justified for skimmable content because the left edge anchors the downward scan.
- **Z-pattern** (sparse pages, ads, landing heroes with little text): top-left → top-right → diagonal to bottom-left → bottom-right. Consequence: place logo top-left, primary nav/CTA top-right or bottom-right, and put the key message on the diagonal.
- These are scan *defaults under low commitment*, not laws of nature: with a strong visual entry point and clear hierarchy, you can drive the path deliberately.
- Fixation reality: readers fixate content words and skip function words; nothing at the far right of a wide line gets a first-pass fixation. Saccades land near the center of text blocks — slightly ragged edge starts are invisible, so justified text's even edge buys little.

## Semiotics Primer

A sign = signifier (the perceivable form) + signified (the concept). Three sign classes matter for interface and graphic work:

| Type | Mechanism | Design examples | Failure when misused |
|---|---|---|---|
| Icon | Resembles what it signifies (picture/simulation) | Magnifier for search, folder for directory, thumbnail previews, a printer icon | Over-abstraction breaks resemblance — a "save" icon of a floppy disk for users who never saw one still works as a *learned symbol*, but an invented abstract glyph claiming to be an icon fails |
| Index | Physically/causally connected to what it signifies (evidence, pointing) | Cursor arrow, underlines indicating links, red "recording" dot, smoke→fire, a progress bar as evidence of work, redlining/margin marks | Indexes are read as *reports of state*; a decorative element that looks like an index (fake underline on non-link text) creates false affordances |
| Symbol | Arbitrary conventional link, learned | Checkmarks, hearts, logos, flags, traffic-light semantics, £/$ glyphs | Symbols require the audience to know the convention; cross-cultural or cross-generation symbol drift (thumbs-up = offensive in some regions; checkmark ≠ approval everywhere) |

Practical use: prefer icons for stable visual referents, indexes for live state, symbols for compact learned vocabulary — and be consistent about which class an element belongs to. The most common semiotic bug in UI is a symbol masquerading as an icon (e.g. a star meaning "favorite" is arbitrary — it works by learning, so it must be used consistently everywhere or the learning doesn't transfer).

Arrows are indexes of direction (pointing is near-universal), which is why they survive icon-abstraction better than most marks.

## Grouping Interactions & Conflicts

The laws run simultaneously and can disagree. When they conflict, approximate precedence (strongest first):

1. **Common fate** — motion overrides everything else
2. **Proximity** — the default workhorse; wins over similarity in static layouts
3. **Similarity (color)** — dominates over similarity of size/shape
4. **Continuity** — governs paths and edges rather than whole-object grouping
5. **Closure/Prägnanz** — the completion layer on top

Classic conflicts to design around:

- **Proximity vs. similarity**: a row of differently-styled items spaced tightly will group by position even when you styled them to look unrelated — if the styles are unrelated but the position groups them, either the styles are wrong or the position is.
- **Closure vs. figure-ground**: negative-space logos (panda in the gap between letters) require the viewer to hold two figure assignments at once; this is why they delight at poster size and fail at favicon size — resolution must be high enough to support the secondary contour.
- **Prägnanz vs. accuracy**: the simplest reading is not always the correct one. A search bar drawn as a bare rounded rectangle may be read as a button (simplest = single object); adding a placeholder text and an icon forces the "input field" interpretation. When the simplest interpretation is the wrong one, add evidence until the intended reading is the cheapest one.

## Preattention & Salience

Properties the visual system registers in a single fixation, before attention (~<250ms): color, orientation, size, motion, curvature, and — in limited combos — their conjunctions.

- **Single preattentive feature pops**: one red dot among blue dots is found in parallel regardless of count (pop-out). Searching for a *conjunction* (red AND circle among red circles and blue dots) requires serial attention — time grows with item count. Design consequence: differentiate states by one feature change, not two coordinated changes; and never differentiate by conjunction alone (a "danger" state marked by red+outline+small can be missed where red alone pops).
- **Salience map**: the visual system precomputes a salience ranking (local contrast on each feature dimension). The strongest salient point captures the first fixation regardless of task. Unwanted salient points (a saturated decorative element, a high-contrast patterned background) steal first fixations from your focal point — this is the mechanism behind "loud background, unreadable page."

## Cross-Cutting Quick Tests

- **Blur test**: gaussian-blur the layout ~4-6px. Groups, hierarchy, and balance remain visible; details vanish. What survives should match your intended structure.
- **Grayscale test**: convert to grayscale. If hierarchy collapses, you were relying on hue contrast instead of lightness contrast (also the colorblind failure mode).
- **One-look test**: show the layout for 500ms. The single thing remembered should be the intended primary message. If it's anything else, weight is misassigned.
