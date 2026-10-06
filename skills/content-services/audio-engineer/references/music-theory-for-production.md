# Music Theory for Production

Reference for sound-design and arrangement decisions. Every concept here is framed as a production lever — what to change, and what it does to the sound — not as musicology. For concrete sound-design patches built on these pitches, → see sound-design-recipes.md. For where these elements sit in the mix, → see production-mixing-mastering.md.

---

## 1. MIDI Note Numbers ↔ Frequencies

Formula: **f = 440 · 2^((n − 69) / 12)** where `n` = MIDI note number (A4 = 69 = 440 Hz).

An agent can compute any note directly from this formula. Useful mental shortcuts:

- Each octave = MIDI number +12 = frequency × 2.
- Each semitone up = frequency × 2^(1/12) ≈ ×1.0595.
- A4 = 440 Hz anchors everything; middle C (C4) = MIDI 60 ≈ 261.63 Hz.

### Producer reference octaves

| MIDI | Note | Hz (approx) | Typical production role |
|------|------|-------------|------------------------|
| 21–35 | A0–B1 | 27.5–61.7 | Sub-bass root zone (808s, sub sine) |
| 36–47 | C2–B2 | 65.4–123.5 | Bass guitar / bass synth body |
| 48–59 | C3–B3 | 130.8–246.9 | Low chords, bass melodic movement |
| 60–71 | C4–B4 | 261.6–493.9 | Lead melodies, piano mid register, vocal range core |
| 72–83 | C5–B5 | 523.3–987.8 | Bright leads, arp tops, ear candy |
| 84–95 | C6–B6 | 1046.5–1975.5 | FX sweeps, shimmer layers, hats (when pitched) |

Rule of thumb: **sub content below MIDI ~36 (E2 ≈ 82 Hz) should be one monophonic line**; anything above ~MIDI 48 can be polyphonic safely. See §5 Bass Writing.

### Frequency-region map (producer shorthand)

| Region | Range | Producer name | What belongs there |
|--------|-------|---------------|-------------------|
| Sub | 20–60 Hz | sub | One note at a time; kick + sub-bass share this |
| Bass | 60–250 Hz | bass | Bass fundamentals, kick punch body |
| Low-mid | 250–500 Hz | low-mids | Chord body, warmth; mud accumulates here |
| Mid | 500 Hz–2 kHz | mids | Melody identity, vocal core |
| High-mid | 2–6 kHz | presence | Snare crack, vocal intelligibility, harshness zone |
| High | 6–20 kHz | highs / air | Cymbals, sibilance, sparkle |

Full mixing treatment → see production-mixing-mastering.md §3.

---

## 2. Keys & Scales — Quick Tables

Intervals are semitone steps from the root. An agent builds any scale by adding these offsets to the root MIDI number.

### Scale interval table

| Scale | Steps (semitones) | Intervals from root | Example in C |
|-------|-------------------|---------------------|--------------|
| Major | W W H W W W H | 0 2 4 5 7 9 11 | C D E F G A B |
| Natural minor | W H W W H W W | 0 2 3 5 7 8 10 | C D Eb F G Ab Bb |
| Harmonic minor | W H W W H WH H | 0 2 3 5 7 8 11 | C D Eb F G Ab B |
| Dorian | W H W W W H W | 0 2 3 5 7 9 10 | C D Eb F G A Bb |
| Phrygian | H W W W H W W | 0 1 3 5 7 8 10 | C Db Eb F G Ab Bb |
| Major pentatonic | W W WH W WH | 0 2 4 7 9 | C D E G A |
| Minor pentatonic | WH W W WH W | 0 3 5 7 10 | C Eb F G Bb |

(W = whole tone = 2 semitones, H = half = 1, WH = 3 semitones.)

### Scale → production use

| Scale | Sonic character | Genre fit |
|-------|-----------------|-----------|
| Major | Bright, resolved, pop-safe | Pop, uplifting trance, gospel, house |
| Natural minor | Neutral dark, versatile | Nearly everything; default for electronic |
| Harmonic minor | Exotic, tense, dramatic | Trap melodies, metal, cinematic, hard dance |
| Dorian | Cool, modal, slightly hopeful minor | Lo-fi, jazz-influenced house, chillwave |
| Phrygian | Dark, flat-2 flavor, aggressive | Metal, hard techno, dark trap, MENA-flavored EDM |
| Major pentatonic | Foolproof melodies — no avoid-notes | Pop toplines, whistle hooks, koto/pluck melodies |
| Minor pentatonic | Gritty, riffy, always works over minor chords | Rock riffs, bluesy leads, trap melodies |

Production lever: **choosing the scale = choosing the pitch palette before any sound design happens.** Pentatonics remove dissonance risk entirely (no avoid-notes); harmonic minor's raised 7th creates the tension that dark genres exploit.

### Enharmonic / key-picking levers

- Choose the key from the **vocal range** first if a vocal exists (most pop vocals sit MIDI 55–72; match the chorus's highest comfortable note).
- Choose key from **sample root pitch** second — pitched samples drift in quality; keep timestretch within ±3 semitones when possible.
- Dark-genre convention: keys with many flats (F, Bb, Eb minor, F# minor) sit low and heavy on piano-roll ergonomics; purely cosmetic but affects workflow.

---

## 3. Chords as Timbre

Chord choice is a **density and character** decision, not just harmony.

### Chord type → sonic character

| Chord type | Intervals | Sonic character | When it fits |
|-----------|-----------|-----------------|--------------|
| Triad (maj/min) | 0-4-7 / 0-3-7 | Clean, defined, punchy | Stabs, plucks, anything rhythmic; genres with busy drums (DNB, techno) |
| 7th (maj7/min7/dom7) | 0-4-7-11 / 0-3-7-10 | Smooth, jazzy, ambiguous | Lo-fi, house, neo-soul, chillwave; pads wanting warmth |
| 9th | 0-4-7-14 or 0-3-7-10-14 | Rich, lush, floating | Deep house pads, R&B, ambient |
| 11th / 13th | +17 / +21 semitones | Very dense, washy, unresolved | Ambient, jazz-fusion, cinematic beds — rarely for rhythmic elements |
| sus2 / sus4 | 0-2-7 / 0-5-7 | Open, suspended, unresolved | Intro pads, transitions; "neither happy nor sad" neutral color |
| add9 | 0-4-7-14 | Major brightness without jazz flavor | Pop pads, uplifting EDM supersaws |

Rule: **the denser the chord, the softer the sound.** A 13th chord as a square-wave stab is mud; as a filtered pad it's lush. Triads carry rhythm; extended chords carry atmosphere.

### Voicings & inversions as frequency-slotting tools

- **Closed voicing** (notes stacked within one octave, e.g. MIDI 60-64-67): dense, unified — use for **stabs, plucks, rhythmic chord hits**.
- **Spread/open voicing** (notes across 2+ octaves, e.g. MIDI 48-64-72): wide, transparent — use for **pads and beds**, letting each note occupy a different frequency slot (reduces masking; → see production-mixing-mastering.md §4).
- **Drop voicings**: take the second-highest note down an octave for a warmer, less "keyboardist" spread — standard for cinematic and lo-fi pads.
- **Inversions** (bass note ≠ root): production use is **bass movement control** — see slash chords below and §5.

### Slash chords & bass movement

A slash chord (e.g. C/E = C major with E in the bass) is a lever for **stepwise bass lines under static harmony**: C – C/E – F walks the bass C→E→F instead of jumping C→F. Use when:

- The progression feels static but the chords are right.
- You want smooth bass motion without adding new chords.
- Building tension before a drop (walk the bass up through inversions).

---

## 4. Progression Patterns

Roman numeral shorthand: uppercase = major chord, lowercase = minor, built on scale degrees (i = minor tonic in minor keys, I = major tonic in major keys). Communicate progressions this way; it's key-transposable.

### Common loops

| Progression | Character | Genre associations |
|-------------|-----------|--------------------|
| I – V – vi – IV | Anthemic, complete, the "pop axis" | Pop, rock, uplifting trance |
| vi – IV – I – V | Same chords, melancholy-first | Pop ballads, emotional EDM drops |
| i – VI – III – VII | Dark but driving; the minor axis | Trap, hardstyle, dark techno, phonk |
| i – iv – v | Bare, modal, ominous | Techno, industrial, horror cues |
| i – VII – VI – V | Descending tension, cinematic | DNB, cinematic electronic |
| ii – V – I | Jazz resolution engine | Lo-fi, jazz house, bossa |
| I – vi – ii – V (or IV) | Smooth 50s/jazz-adjacent motion | Lo-fi, chillhop, city pop |
| i – bVI – bIII – bVII (i.e. iv–VI–III–VII of relative major) | Epic minor loop | Epic trailer, melodic dubstep |
| iv – i – V – vi (in minor: iv–i–VII–III family) | Loopable, hypnotic | House, progressive |

**Character levers within a loop:**
- Loop **length**: 2-chord loops = hypnotic/static (techno); 4-chord = standard; 8-chord = narrative/songlike.
- **First chord** = the ear's anchor; starting on vi (rather than I) instantly reads "sad pop" with identical chords.
- **Cadence placement**: ending the loop on V or v creates pull back to the start; ending on IV or VI creates a floating, loop-forever feel.

### Dark-genre contexts

- **Harmonic minor contexts**: use V (major) in a minor key (e.g. E major chord in E minor) for dramatic, classical-adjacent tension — or its bII (Neapolitan, e.g. F major in E minor) for menace.
- **Modal darkness**: phrygian's flat-2 chord (bII) is the fastest route to "dark" without changing sound design at all.
- **Atonal-adjacent trick**: power chords (root + 5th only, no 3rd) remove major/minor identity — the riff's rhythm and timbre carry everything. Standard in industrial and hard techno.

---

## 5. Bass Writing

### Root locking vs movement

- **Root locking** (bass = root of each chord, one note per chord): maximum weight and clarity. Default for sub-heavy genres (trap, dubstep, hardstyle). The bass is felt, not heard as melody.
- **Root movement** (bass walks between roots, or uses inversions per §3): adds motion without new chords. Use for house, DNB, funk-influenced genres where the bassline is a lead instrument.

Decision lever: **if the sub carries the drop's weight, lock it; if the bassline is the hook, move it — but then move melody/pads out of its way.**

### Octave discipline in sub bass

**One note at a time below ~80 Hz (MIDI ~40).** Reasons (production, not aesthetics):

1. Two simultaneous sub notes = **beating/phase interaction** — the waveform sums and cancels unpredictably depending on note interval; some intervals nearly cancel the fundamental.
2. Two sub notes = **two fundamentals competing for the same speakers**; both get quieter and muddier (the low end has no room to "slot" — see frequency map).
3. Sub energy doubles the perceived loudness cost of the mix budget (LUFS is dominated by low end).

Rules:
- Sub line = **monophonic**; overlap notes only via legato glide (portamento), never stacked.
- Keep sub in one octave (e.g. MIDI 28–40 for 808 work); octave jumps are allowed only as momentary accents, not sustained.
- If the bassline needs melodic range, split: **sub layer** (sine, root only, monophonic) + **mid-bass layer** (saw, can be melodic, high-passed above ~80–100 Hz). → see sound-design-recipes.md.

### Passing tones

Between chord roots, use scale tones (prefer stepwise: root → 7th-below → next root) as short passing notes. Levers:
- **Chromatic passing tones** (e.g. G→G#→A): tension, funk, drive — but against a static sub, use in the **mid-bass layer**, not the sub.
- **Passing note length**: 1/16–1/8 duration; sustain destroys the "passing" function.

---

## 6. Melody & Counterpoint (Production-Lite)

### Call-response

Alternate phrases between two registers/instruments (e.g. lead plays bars 1–2, answer in bars 3–4 an octave up or in a different timbre). Production use: creates conversation in a static loop and fills arrangement space without adding layers. Standard technique for making an 8-bar loop feel like a song.

### Rhythmic displacement

Play the same melody but shift it by a 1/16, 1/8, or half-beat. Production uses:
- **Buildup tension**: displace the motif progressively (bar 1 straight, bar 2 +1/16, bar 3 +1/8) before the drop.
- **Groove variation**: alternate straight/swung displacement between A/B sections so loops don't fatigue.
- Zero new notes, zero new sounds — pure arrangement lever.

### Tension curves

| Section | Melodic lever |
|---------|---------------|
| Intro | Sparse, high register or pentatonic, long notes |
| Build | Ascending contour, shorter note values (denser rhythm), rising pitch transposition per bar |
| Drop | Motif at peak register, shortest note values, or conversely a single long held note against busy drums |
| Break | Strip to one voice, drop an octave, suspend resolution (sus chords) |
| Outro | Return to intro material, thin out |

Rule: **tension ≈ pitch height × rhythmic density × dissonance**. Move any one to build or release.

### Mode color guide (for toplines)

| Mode | Flavor in a melody | Use when the track needs |
|------|--------------------|--------------------------|
| Ionian (major) | Bright, resolved | Pop lift, euphoria |
| Dorian | Cool, modal, minor-but-hopeful | Lo-fi melancholy with warmth |
| Phrygian | Dark, exotic, aggressive | Menace, hard drops |
| Lydian | Bright, floating, dreamlike | Uplifting trance, wonder, "floaty" sections |
| Mixolydian | Major with bluesy edge | Funk, groove-based house |
| Aeolian (natural minor) | Neutral dark | Default melancholy |
| Locrian | Unstable, never resolves | Avoid — unusable tonic; borrow its b5 color instead |

---

## 7. Arrangement by Theory

### Register planning (octave ownership)

In a dense section, assign each element an octave band and enforce it in the piano roll:

| Element | Octave owner (MIDI) | Notes |
|---------|---------------------|-------|
| Sub bass | 21–40 | Monophonic, root notes only |
| Bass melodic | 40–52 | Or omit if sub covers it |
| Chord bed | 48–67 (spread voicing) | Keep the chord's lowest note ≥ 1 octave above sub root |
| Lead/arp | 67–84 | Crossing into chord territory only at tension peaks |
| Ear candy / FX | 84+ | Non-harmonic or pentatonic to avoid clashes |

Register clashes (two elements forced into the same octave both playing chords) are the #1 fixable cause of muddy dense sections — fix by **transposing one element ±12 or re-voicing**, before touching EQ. → see production-mixing-mastering.md §2 (fix-upstream pattern).

### Voice-leading to reduce mix work

Move chord tones by the **smallest available interval** between consecutive chords (common-tone retention). Effect on the mix: fewer large melodic leaps = fewer wideband transients = less masking and fewer corrective EQ moves. Practical rule for pads: keep at least one common tone per chord change; voice the rest stepwise.

### Harmonic rhythm as an energy lever

Harmonic rhythm = how often the chord changes.

- **1 chord per 2–4 bars**: hypnotic, static — techno, drone, buildups.
- **1 chord per bar**: standard loop energy — house, trance.
- **2 chords per bar**: forward drive — DNB drops, pop choruses.
- **Acceleration trick**: same loop but change chords at 2× rate in the last 4 bars before a drop — instant tension with no new material.

Combine with rhythm-section density: fast harmonic rhythm + sparse drums = tension; slow harmonic rhythm + dense drums = groove.

---

## 8. Ear-Free Theory Tools (Agent-Computable Recipes)

### Scale detection from a note set

1. Convert notes to pitch classes: `pc = midi mod 12`.
2. Sort, dedupe, rotate the set through all 12 rotations.
3. Match each rotation against the interval sets in §2. Exact match = that scale with that root. No exact match = closest match (fewest differing pitch classes); report the best 2–3.

### Chord identification from notes

1. Take pitch classes; enumerate all rotations as candidate roots.
2. Compare each rotation's intervals against the chord table in §3 (allowing octave reduction: all intervals mod 12).
3. Ties (e.g. sus2 vs add9-without-3rd): report both with the ambiguity noted — in production terms, ambiguous chords are ambiguous *color*, which is often intended.

### MIDI number math recipes

| Task | Computation |
|------|-------------|
| Note → Hz | `440 * 2 ** ((midi - 69) / 12)` |
| Hz → nearest MIDI | `round(69 + 12 * log2(f / 440))` |
| Transpose a scale | Add root MIDI to each interval in the scale table |
| Chord from symbol | root + intervals from §3 table |
| Sub root range check | `28 <= midi <= 40` for 808-style sub |
| Frequency region of a note | Compare `f` against the region table in §1 |
| Common tones between two chords | Intersect pitch-class sets |
| Slash chord bass | Lowest-sounding pitch class = bass note; name `X/Y` |

### Quick sanity checks before writing MIDI

- Any two simultaneous notes below MIDI 40? → sub mud; fix per §5.
- Chord lowest note within an octave of the sub root? → slot it higher or thin it.
- Melody notes outside the track's scale? → intentional chromatic color, or typo — flag, don't silently "fix".
- Everything in one octave? → apply the register plan in §7.

---

## Cross-references

- Patch/sound-design decisions built on these pitches → see sound-design-recipes.md
- Frequency regions, slotting in the mix, register-clash diagnosis → see production-mixing-mastering.md
