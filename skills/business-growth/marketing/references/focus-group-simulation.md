# Name/Domain Focus-Group Simulation (Synthetic Personas)

Test domain names, product names, and feature names for gut-feel reaction before
committing branding, placeholder content, or registrations. A panel of synthetic
personas — one per agent instance — reacts to a randomized sequence of stimuli using
a fixed impression form; an aggregator converts the forms into per-name branding notes.

This is **relative comparison, not market validation**. It answers "which of these
names flinches the least, and for whom?" — not "will this name succeed?"

## When to Use

| Situation | Fit |
|-----------|-----|
| Choosing a domain from a shortlist/portfolio before building the site | Yes — primary use |
| Naming a product, feature, or command-line tool | Yes |
| Deciding which placeholder name to keep vs. replace before content investment | Yes |
| Ranking names by audience segment (dev-credible vs. consumer-friendly) | Yes — aggregation clusters do this |
| "Will this name be legally clear / SEO-dominant / trademark-safe?" | No — out of scope |
| "Is this niche worth building for?" | No — **market-intelligence** |
| Validating the name's *positioning* after it's chosen | Downstream — `positioning-and-messaging.md` |

Use before spending on registrations, landing copy, or OG creative. Use for ranking
and flinch-detection; do not present results as market research.

## Persona Construction

Personas vary along the axes that actually drive name perception:

| Axis | Range | Why it matters |
|------|-------|----------------|
| Technical depth | none → hobbyist → practitioner → expert | `.dev`/`.sh`/`.io` credibility flips sign across this axis |
| Age/generation | 19 → 65+ | TLD-era exposure, pun tolerance, `.com` trust baseline |
| Brand-sensitivity | indifferent → luxury-brand aware | Short-name/premium-TLD reactions |
| Risk posture | conservative → early-adopter | Novel TLDs, made-up words, hyphenation |
| Cultural/linguistic background | varies | Pronounceability, accidental meanings, transliteration |
| Profession | designer, nurse, accountant, farmer, SRE… | Vocabulary the name accidentally collides with |

Rules:

- **8–12 personas** per panel. Below 8, aggregation is noise; above 12, coverage cost grows without new signal.
- **One persona per subagent instance. No blending.** A blended persona converges to the model's average taste, which is exactly the prior you're trying to escape.
- **Bios must include quirks and stated biases** (" distrusts any name with an X in it", "still types .com reflexively") so responses diverge rather than converge. A quirk that never fires is fine; a bio with no quirks is a failed bio.
- **Include at least 1–2 non-technical personas.** An all-dev panel approves every `.sh` and calls everything else confusing.
- Give each persona a name, occupation, age, and a sample voice line — template in `../assets/focus-group-form.md`.

## The Impression Form

Every persona fills one form per stimulus using the exact schema in
`../assets/focus-group-form.md`: first-glance color, animal/creature metaphor,
texture (sharp↔lumpy), strength/trustworthiness/prestige/memorability (1–5),
expected product, expected price tier, pronounceability, one-word gut reaction.

**Why a fixed schema:** comparability. Freeform reactions can't be averaged across
personas or across batches. The color/animal/texture fields force concrete sensory
responses that resist the model's polite-default ("sounds professional!") — it's much
harder to say "cerulean heron" about every name than "sounds solid". The 1–5 scales
give per-name means and variance; the one-word reaction gives a frequency profile.

## Randomized Stimulus Batching

- **Batches of ~5 stimuli per sitting.** Fatigue and anchoring degrade forms beyond that.
- **Each persona shuffles the full stimulus list independently** — a different order per persona. Order effects (a name judged after three premium names reads differently than after three joke names) are real; independent shuffles average them out.
- **Reset between sittings:** the persona re-immerses in character at the start of each batch and carries no commentary between batches beyond their stable quirks and biases.
- **Set-composition effects are a feature, not a bug** — you *want* to know a name reads premium next to premium names — but you don't want it confounded with the name. Randomization across personas handles this.
- **Track coverage:** every stimulus needs a form from every persona. Maintain a simple (persona × stimulus) grid and spawn next batches to fill gaps, not to re-fill cells.

## Aggregation

A separate aggregator agent reads the raw form files and produces:

| Output | How |
|--------|-----|
| **Per-name means** | Mean of each 1–5 scale across personas; also min/max spread |
| **Dominant metaphors** | Modal color and animal per name; near-ties reported as both |
| **One-word frequency** | Grouped reactions (e.g. "crisp/sharp/sleek" cluster) |
| **Polarization flags** | High variance on any scale = divergent personas = **polarizing name** — fine for a niche product, wrong for a broad one |
| **Profile clusters** | Names grouped by who likes them: "dev-credible" (tech personas high, non-tech indifferent), "consumer-friendly", "confusing" (low memorability + hard pronounceability + split metaphors) |
| **Branding notes** | 2–3 lines per name: voice, price tier it implies, hazards (mispronunciation, unfortunate metaphor), best-fit segment |

Feed winning names' branding notes into `../assets/messaging-worksheet.md` positioning.

## Limitations and Honesty

Synthetic panels echo LLM naming priors. Known ones:

- **Tech-TLD halo** — `.dev`/`.sh`/`.io` get a credibility bonus from technical personas that real laypeople do not confer.
- **`.com` trust bias** — personas over-weight `.com` trustworthiness relative to actual consumer behavior on modern alt-TLDs.
- **Family coherence** — names resembling known product families (e.g. `therobot*`) inherit warmth they haven't earned on their own.
- **Polite-mean collapse** — without the concrete sensory fields, all names trend toward "professional, memorable". That's why the form exists.

Consequently:

- Treat all numbers as **directional and relative**, never absolute.
- Use for **ranking within the stimulus set** and **flinch detection** (which names actively repel which segments).
- **Never present as market research.** Disclose the method whenever results leave the room: "simulated focus group of N synthetic personas, directional signal only."

## Execution Notes for Agents

- **Main thread stays a coordinator**: build the roster and stimulus list, spawn persona agents, track coverage, hand off to the aggregator. It does not fill forms itself.
- **Persona agents write raw completed forms to a scratchpad file** (one file per persona) and return only a short summary (e.g. "12 forms written, strongest reaction: distaste for hyphens"). This keeps the coordinating context frugal.
- **The aggregator is a separate agent** that reads the scratchpad files and writes the aggregation deliverable. Main thread receives its summary, not the raw forms.
- Deliverable: `marketing/{product}/focus-group-{yyyy-mm-dd}.md` — roster, coverage grid, aggregated tables, branding notes, methodology disclosure line.
