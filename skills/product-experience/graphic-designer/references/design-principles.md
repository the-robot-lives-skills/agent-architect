# Design Principles

CRAP (Contrast, Repetition, Alignment, Proximity) plus the supporting canon: hierarchy, emphasis, unity vs. variety, proportion/scale, movement, restraint. Each principle: application, violation cost, checklist question. Ends with a summary table for fast audits.

## CRAP

### Contrast

| Aspect | Content |
|---|---|
| Application | Make different things *clearly* different: vary size (≥1.5x jump), weight (regular vs. bold, not medium vs. semibold at small sizes), color lightness (aim ≥ 3:1 contrast for intentional distinctions), or shape — on at least one axis, applied to the whole element class. Contrast creates hierarchy (what's biggest/darkest is read first) and figure-ground separation. |
| Violation cost | Near-miss contrast ("almost the same") is worse than none: the viewer perceives a difference exists but can't resolve which is primary, so they re-scan and attention churns. Flat contrast = no reading order = the page is skimmed randomly and the primary message loses. |
| Checklist question | Can I rank every element on the page in a strict first-to-last reading order? If two unrelated elements tie on every visual axis, contrast has failed. |

### Repetition

| Aspect | Content |
|---|---|
| Application | Repeat visual decisions deliberately: same corner radii, same button anatomy, same heading treatment, same accent color, same spacing steps, same photo treatment. Repetition builds the visual vocabulary that makes later pages/components parse faster (each repeated pattern is learned once and reused). Systematic repetition = a design system; casual repetition = consistency debt. |
| Violation cost | Every element styled uniquely forces fresh parsing — the eye re-learns each component, pages feel incoherent, and the brand reads as amateur because nothing accumulates. Also raises build cost: unique styles can't share tokens/components. |
| Checklist question | For each styled element: does this exact treatment exist elsewhere in the design? If not, is the uniqueness load-bearing (emphasis, state, special meaning) or accidental? |

### Alignment

| Aspect | Content |
|---|---|
| Application | Every element shares an edge or axis with something else — nothing is placed by eye alone. Choose one alignment scheme per axis (left-ragged text almost always; centered text only for symmetric/isolated compositions) and express structure through shared edges. Alignment lines create the invisible rails that continuity groups around. |
| Violation cost | Off-by-a-few-pixels placement is the single most visible amateur signal: the eye detects broken collinearity (good continuation) before conscious inspection, and reads it as error rather than intent. Mixed alignment schemes on one axis (some centered headings, some left) silently split the page into unrelated zones. |
| Checklist question | For any element, can I name the *other* elements it aligns to on both axes? If an edge answers "nothing," snap it to a rail or move it decisively off the grid as a deliberate break. |

### Proximity

| Aspect | Content |
|---|---|
| Application | Group by meaning with space: related items sit close, unrelated items separate. Gap size encodes relationship depth (spacing hierarchy in negative-space-and-composition.md). Captions with images, labels with fields, metadata clusters, action-button pairs — the space *is* the grouping statement. |
| Violation cost | Wrong spacing asserts wrong relationships: a label equidistant between two fields is ambiguous, and users resolve ambiguity by guessing (and act on the wrong field). Uniform spacing erases all structure — the page becomes an undifferentiated inventory that must be read in full. |
| Checklist question | Squint: does every cluster still read as one unit, and is the space between clusters visibly larger than within them? |

## Hierarchy

- Hierarchy = the pre-computed reading order of a composition. Built from contrast (weight/size/color), position (reading gravity), and isolation (whitespace). Details: design-theory-foundations.md.
- **Three levels is the working target** (primary / secondary / tertiary); every additional level must be distinguishable from its neighbors or it merges and adds noise.
- Hierarchy must be *consistent in kind across pages*: if the H1 is always the entry point, a page where an image out-pulls the H1 breaks the learned system.
- Violation cost: no hierarchy = no skim. Users under time pressure skim; a page that demands full linear reading loses everyone in a hurry.
- **Checklist question:** After a single 500ms glance, can you name what you read first, second, and third — and would a second viewer give the same order?

## Emphasis

- Emphasis is hierarchy applied once: choose the single most important element and *spend contrast on it* — one accent color, one larger size, one isolation pocket.
- Budget rule: if everything is emphasized, contrast is spent and nothing is emphasized (contrast is relative; uniform loudness = flatness).
- Emphasis via deprivation works: surround the emphasized element with quiet (whitespace, muted neighbors). The cheapest way to highlight is to de-emphasize everything else.
- **Checklist question:** Does exactly one element hold the composition's maximum contrast (largest size, only accent color, or only isolation pocket), and does its coverage stay a small fraction of the total area?

## Unity vs. Variety

| Force | Mechanism | Provides |
|---|---|---|
| Unity | Repeated motifs, shared grid, shared palette, consistent styling | Coherence, trust, "one system" perception |
| Variety | Deliberate breaks: one accent image, one color intrusion, one scale jump | Interest, attention direction, memorability |

- They are a ratio, not a choice: unity as the base state (~80%+ of decisions), variety as the signal (a few deliberate breaks). The break is only perceivable *because* the base is uniform — variety spending unity as fuel.
- All unity → monotonous, institutional, skimmable-but-forgettable. All variety → collage, exhausting, incoherent.
- Rule of thumb per composition: 1-3 variety moves, each mapped to something that matters (the CTA, the hero, one surprise). Variety that isn't attached to meaning reads as randomness.
- **Checklist question:** Can you list the deliberate breaks as 1-3 named elements, each mapped to something that matters — with everything else repeating the system?

## Proportion & Scale

- Proportion = size relationships *within* the design; scale = size relative to expectation (a huge button, a tiny footer).
- Internal proportion should come from a fixed ratio ladder (modular scale — typography.md) so all sizes are relatable multiples; arbitrary sizes break the interval prediction.
- Extreme scale contrast (a giant numeral, a tiny caption) is a reliable hierarchy device because it's recognizable at any squint level — but it reserves the top of the size range for exactly one element.
- Functional scale errors: interactive targets below ~44px touch / ~24px pointer; body text below 16px on the web; secondary text below 12px (unreadable at arm's length on mobile).
- Violation cost: proportion without a system reads as arbitrary jitter (near-miss sizes everywhere); scale violations of platform conventions read as broken (users blame the device, then leave).
- **Checklist question:** Does every distinct size sit on the ratio ladder (no two sizes near-missing each other), and do interactive targets, body text, and secondary text each clear their floor (~44px / 16px / 12px)?

## Movement

- In static design, movement is *implied*: diagonals, directional gaze, repeated elements in progression, leading lines, cropping that suggests continuation beyond the frame.
- In motion design (UI): motion carries semantics —
  - **Entrance** = "new information arrived" (slide/fade in, ~200-300ms, ease-out);
  - **Exit** = "removed, but the space it leaves is accounted for" (faster, ~150-200ms, ease-in);
  - **Transform** = "this thing became that thing" (shared-element morph preserves identity across states — common-fate at work);
  - **Feedback** = "the system registered your action" (button press scale, ~100ms).
- Durations: perceptible-but-instant range is roughly 100-300ms for UI transitions; past ~500ms users perceive lag. Stagger list items 20-50ms each, not more — beyond that, sequential animation becomes a waiting experience and common fate dissolves.
- Violation cost: motion without semantic mapping (decorative loops, parallax everywhere) spends attention as pure tax and, worse, teaches users that movement means nothing — so the meaningful transitions stop being noticed.
- **Checklist question:** For every transition or implied-motion device, can you name its semantic job (entrance / exit / transform / feedback — or the direction the eye should travel)? Any motion you can't map fails.

## Restraint

- Restraint = refusing to deploy a technique where it doesn't buy meaning. The mechanism of most principles is *contrast against a quiet base* — so the base must actually be quiet.
- Concrete forms: 1-2 typefaces; 1 accent color; one shadow recipe per elevation; one corner-radius value per size class; 1-3 variety moves per composition; no effect without a semantic job.
- The additive failure mode: each element is defensible in isolation ("premium shadow here, gradient there, another accent") and the sum is noise, because the design's contrast budget was spent N times over.
- Audit move: delete-or-dim each decoration; if nothing measurable gets worse (hierarchy, grouping, affordance clarity), it was cost without function.

## Restraint Under Client/Feature Pressure

Practical forms restraint takes when pressure pushes the other way:

- **Trade, don't add**: a requested decoration is allowed by removing a previous one — keeps the contrast budget constant.
- **Concede at lower amplitude**: if a gradient must ship, one gradient on one element at low delta reads as intent; gradients on everything read as noise. Scale of concession matters more than the concession itself.
- **Name the cost**: "adding a second accent color reduces the first accent's click-through salience" — restraint objections land when framed as measurable contrast budget, not taste.
- **Checklist question:** Dim or delete each decoration one at a time: does only the emphasized element degrade? Anything whose removal is invisible was noise — remove it.

## When Principles Conflict

Principles collide regularly; the resolutions below are the standard priority calls:

| Conflict | Resolution | Reasoning |
|---|---|---|
| Consistency (repetition) vs. emphasis | Keep the system; emphasize via the *parameters* the system already varies (size, weight, spacing), not via new one-off styles | A one-off style spends repetition to buy one emphasis; scaled emphasis preserves both |
| Contrast vs. accessibility minimums | Contrast ratios are a floor, not the contrast principle — hierarchy contrast should come *on top of* compliant lightness differences | 4.5:1 compliance and strong hierarchy use different headroom; compliant-but-flat palettes are fixable via size/weight |
| Symmetry (unity) vs. direction (variety) | Symmetric page shell, asymmetric content within it | The shell carries the system; the content carries the moment — resolves at the layer level, not the element level |
| Whitespace vs. density demands | Reduce element count or increase grouping sharpness before shrinking gaps | Shrinking gaps uniformly destroys the proximity signal that makes density parseable; fewer, tighter groups beat many loose ones |
| Alignment vs. optical adjustment | Snap to the grid, then optically overhang (round glyphs, punctuation) — optically compensate *from* an alignment line, not instead of one | Mechanical alignment without optical compensation makes edges look misaligned; optical moves without a base line have nothing to compensate against |

## Worked Audit Sequence

A fixed audit order prevents the most common failure (tuning details before structure):

1. **Grouping first** (proximity, alignment): squint test, rail test. Fix structure before styling — restyling can't repair wrong grouping.
2. **Reading order second** (contrast, hierarchy): strict-rank test. Assign weights from primary down.
3. **System third** (repetition): reuse test; collapse one-off styles into tokens or justify each.
4. **Interest last** (unity vs. variety, emphasis budget): 1-3 deliberate breaks, each mapped to a meaning.
5. **Subtract at the end** (restraint): deletion test on every decoration added during passes 1-4.

Reason for the order: each later pass depends on the earlier one's decisions (emphasis choices presuppose groups; variety breaks presuppose the uniform base). Running them out of order produces decorative corrections to structural problems.

## Anti-Pattern Catalog

Recurring agent-generated failure modes, each traced to the principle it violates:

| Anti-pattern | Principle violated | Why it fails |
|---|---|---|
| Gradient-everything (buttons, text, backgrounds all gradient) | Contrast/restraint | No flat base exists for accents to contrast against; hierarchy collapses to texture noise |
| Five font sizes within 2px of each other | Proportion/contrast | Near-miss sizes read as inconsistency, not hierarchy — steps must be perceptually distinct |
| Card grids with random gap sizes | Proximity/repetition | Uneven gaps assert spurious groupings and read as layout bugs |
| Icon set mixed from different sources (mixed stroke weights/styles) | Repetition | Similarity breaks — icons read as scavenged, not designed; the set never becomes a learned vocabulary |
| Shadow on flat elements + border on floating elements (semantics swapped) | Depth language / unity | The elevation metaphor decays; users can't infer stacking or affordance |
| Centered everything | Alignment/hierarchy | No shared rails, no scan anchor; every block must be parsed independently |
| Accent color at >20% coverage | Emphasis budget | Contrast is relative — overspending makes the accent inert and the page loud |
| Decorative animation on load (loops, bounce-ins past 500ms) | Movement semantics | Motion means nothing when everything moves; meaningful transitions lose their signal value |

## Summary Table

| Principle | Question it answers | Fast test |
|---|---|---|
| Contrast | In what order should this be read? | Strict-rank test: can you order all elements first→last without ties? |
| Repetition | Is this one system or many? | Reuse test: does each treatment appear ≥2x or carry unique meaning? |
| Alignment | What holds the page together? | Rail test: can every element name its shared edges/axes? |
| Proximity | What belongs to what? | Squint test: clusters survive blur; inter-group gap > intra-group gap |
| Hierarchy | Where does the eye go first, second, third? | 500ms test: one look, then name the primary message |
| Emphasis | What is the one thing that matters here? | Budget test: exactly one element holds maximum contrast |
| Unity vs. variety | Coherent but alive, or monotone / collage? | Ratio test: mostly repeated motifs with 1-3 deliberate breaks |
| Proportion & scale | Are sizes systematic and usable? | Ladder test: sizes sit on a ratio scale; targets ≥44px touch |
| Movement | What does motion (or implied motion) communicate? | Semantic test: every transition maps to entrance/exit/transform/feedback |
| Restraint | What can be removed with no loss? | Deletion test: dim/delete each decoration; keep only what degrades |

Usage: run the fast tests in audit order (structure → order → system → interest → subtraction, per the worked audit sequence above). A design that passes grouping, ranking, and budget tests but fails one system test is closer to shippable than one that passes styling checks with broken structure — the tests are ordered by how expensive their failures are to fix.
