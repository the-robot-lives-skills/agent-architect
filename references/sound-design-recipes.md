# Sound Design Recipes — Musical Intent to Concrete Parameters

The bridge layer: a described *intent* ("warm pad behind a vocal", "aggressive bass that survives a club system") translated into real starting values on real synths. Route theory lives in `synthesis-methods.md`; filter/envelope math in `dsp-fundamentals.md`.

## How to Use

1. Read the intent line of each recipe; pick the closest match (or two to layer).
2. Enter the parameter table as-is — values are calibrated starting points, not guesses.
3. Adapt using the Variations lines and your mix's needs.
4. Translate to your ecosystem with the per-recipe translation rows; for synths missing a module, use the adaptation checklist at the end.

All envelope times are in ms/s; detune in cents (100 cents = 1 semitone); cutoffs in Hz. Values assume a 44.1 kHz+ context and typical 4/4 material unless noted.

---

## R1 — 808-Style Punch Bass (pitch-glide kick bass)

**Intent:** Long, pitched, gliding kick/bass hybrid that anchors trap and hip-hop low end.
**Route:** Subtractive — a sine with an aggressive pitch envelope is the entire archetype; the filter is optional.

| Module | Param | Value | Why |
|---|---|---|---|
| OSC 1 | waveform | sine | Clean fundamental, no harmonics to muddy the glide |
| OSC 1 | pitch env | +24 st → 0 st, decay 60–120 ms | The signature "droop"; shorter = punchier, longer = lazier glide |
| VCA env | ADSR | 0 / 500–1200 / 0 / 300 | Long decay = the 808 "sustain tail"; gate length is the musical length |
| Drive | amount | 20–40% (soft/tube) | Generates 2nd harmonic so it's audible on small speakers |
| Click layer | noise burst or HPF'd square, 5–15 ms | −12 dB under the sine | Attack definition without losing the sine body |
| Master | HPF | 20–25 Hz | Remove inaudible DC-rumble energy, recover headroom |

**Ecosystem translation**

| Ecosystem | Mapping |
|---|---|
| Vital | Osc 1 sine, Envelope 2 → pitch, depth 24 st, decay 80 ms; amp env decay ~800 ms; FX slot 1 = distortion |
| Serum | Same shape; use the built-in "Drive" from distortion FX; Warp → "Bend" can replace the pitch env on a static sine |
| Generic subtractive | Any sine + VCO pitch CV from an envelope; if no pitch env, use portamento from a higher note (workaround, less punchy) |
| Custom plugin params | `pitchGlideSemitones=24`, `pitchDecayMs=80`, `ampDecayMs=800`, `drive=0.3` |

Variations: *darker:* glide from +12 st, tail through a 300 Hz LPF. *for dense mix:* shorten decay to 300 ms and layer a separate sine sub. *melodic 808:* raise release so gate-off adds a final pitch fall (via env-release on pitch, −3 st).

## R2 — Warm Analog-Style Pad

**Intent:** Wide, slow, supportive pad that sits behind a vocal without stealing 1–4 kHz.
**Route:** Subtractive — warmth is detuned saws + a slow filter envelope; nothing exotic needed.

| Module | Param | Value | Why |
|---|---|---|---|
| OSC A + B | 2 saws | detune ±7 cents | Slow, warm beating (~0.7 Hz at middle C region) |
| OSC C | triangle, −12 st | level −9 dB | Body without square-wave buzz |
| Filter | LPF 24 dB | cutoff 900 Hz static → env opens to 2.5 kHz | 24 dB keeps the top "lacquered"; modest sweep = breathing, not wah |
| Filter env | ADSR | A 1200 ms / D 2000 ms / S 60% | Swells in over a bar — the "warm" cue |
| Amp env | ADSR | A 600 ms / R 1500 ms | Soft edges on chords |
| LFO 1 | ±3 cents pitch, 0.4 Hz | both oscs | Ensemble-style micro-drift |
| Chorus | rate 0.6 Hz, depth 15–25% | 2-voice | Width; analog-chorus character |

**Ecosystem translation**

| Ecosystem | Mapping |
|---|---|
| Vital | 2 saw oscs, detune 7 cents; Filter 1 LPF ladder; FX = chorus then reverb (small hall, 30% wet) |
| Serum | Same; use Hyper dimension on osc for extra width, chorus FX |
| Generic subtractive | Any 2-VCO analog-style synth: detune, LPF slow attack; no chorus? double-track the part, pan L/R, detune one take |
| Custom plugin | `osc=[saw,saw,tri]`, `detuneCents=7`, `filterEnvAttackMs=1200`, `chorusRateHz=0.6` |

Variations: *darker:* cutoff static at 700 Hz, env amount 0. *for dense mix:* drop the triangle, HPF the pad at 200 Hz. *slower:* all attack/release ×2.

## R3 — Glassy FM Pluck

**Intent:** Bright, crystalline, short melodic accent (synthwave arps, house plucks).
**Route:** FM — 1:2 ratio with a collapsing index gives glass without subtractive harshness.

| Module | Param | Value | Why |
|---|---|---|---|
| Carrier | sine, ratio 1 | — | Fundamental carrier |
| Modulator | sine, ratio 2, → carrier | index env 3.5 → 0 over 180 ms | Index = brightness that dies like a struck glass |
| Feedback | mod self-feedback | 10–15% | Slight edge on the attack |
| Amp env | ADSR | 0 / 400–900 / 0 / 200 ms | Pluck body |
| Filter | LPF | 5 kHz, gentle | Anti-alias safety, tames stray sidebands |
| FX | short delay 1/8 dotted, 15% wet | — | Classic glass-arp space |

**Ecosystem translation**

| Ecosystem | Mapping |
|---|---|
| Vital | FM osc (mod ratio 2, mod index env); or two oscs, osc B → FM A |
| Serum | OSC A sine; operator-style via "FM from B", B ratio 2, envelope on B level |
| Generic subtractive (no FM) | Nearest: triangle + HPF sweep + fast LPF env — admit it's an approximation, or use a free FM voice |
| Custom plugin | `modRatio=2.0`, `indexStart=3.5`, `indexDecayMs=180`, `ampDecayMs=600` |

Variations: *darker:* ratio 1:1, index 2. *bell-like:* ratio 1:3.5, longer amp release. *wetter:* parallel shimmer reverb, 20% wet, highpassed at 800 Hz.

## R4 — Aggressive Reese Bass

**Intent:** Moving, menacing, mid-rich bass for DnB/dubstep — beats and squelches internally.
**Route:** Subtractive — two detuned saws through a resonant, slowly-swept LPF, then distortion.

| Module | Param | Value | Why |
|---|---|---|---|
| OSC A + B | 2 saws | detune +18 / −18 cents | Strong slow beating = the reese "motion" |
| Filter | LPF 24 dB | cutoff 250–900 Hz, resonance 55–75% | Sweep range is the growl; resonance makes it vocal |
| LFO 1 | 0.05–0.15 Hz on cutoff, ±1 octave | — | Slow movement so the timbre never sits still |
| Distortion | hard clip / foldback, 30–60% | pre-filter optional | Fuses the beating saws into harmonics that keep moving |
| Sub layer | sine −1 oct, −6 dB, *post*-distortion path | — | Undistorted fundamental weight |
| EQ | HPF 30 Hz | — | Headroom |

**Ecosystem translation**

| Ecosystem | Mapping |
|---|---|
| Vital | 2 saw oscs detune 18 cents; LFO 1 → cutoff; FX = distortion then compressor |
| Serum | Same; try "Analog" BD-style wavetable for extra grit, distortion FX on bus |
| Generic subtractive | Any 2-osc + resonant LPF; external distortion pedal/DAW plugin after |
| Custom plugin | `detuneCents=18`, `lfoRateHz=0.1`, `lfoDepthOct=1.0`, `clip=0.45` |

Variations: *more violent:* raise resonance to 85%, add a second LFO at 3 Hz small depth. *darker:* cutoff ceiling 500 Hz. *for dense mix:* mono below 200 Hz, widen only the distorted mids.

## R5 — Clean Sub Bass

**Intent:** Pure weight — the note you feel, not hear; foundation under any genre.
**Route:** Subtractive (single sine) + saturation — one oscillator done right.

| Module | Param | Value | Why |
|---|---|---|---|
| OSC | sine | −1 or −2 oct relative to part | Fundamental at 30–60 Hz |
| Amp env | ADSR | A 5 ms / D ∞(S 100%) / R 60 ms | Near-instant on, clean off; 5 ms attack kills clicks |
| Portamento | 30–50 ms, legato | — | Glides between notes only in legato lines |
| Saturation | gentle tanh, 10–25% | — | Adds 2nd/3rd harmonic at −18 dB-ish: audible on phones |
| EQ | HPF 20 Hz, LPF ~120 Hz optional | — | Keeps the sub out of the kick's click zone |

**Ecosystem translation:** Vital/Serum: one sine osc, FX = saturator. Generic: any sine; a triangle works at −3 dB if no sine. Custom: `osc=sine`, `attackMs=5`, `sat=0.18`.

Variations: *acid-house sub:* add +7 cents pitch wobble at 0.1 Hz. *for phone speakers:* crossfade to an octave-up sine at low level as the sub fades from audibility. *dub:* longer release 400 ms.

## R6 — Brass-Style Stab

**Intent:** Punchy "section hit" — house/disco/funk chord stabs that speak immediately and leave.
**Route:** Subtractive — saws + a fast, deep filter envelope is the synthesized-brass idiom.

| Module | Param | Value | Why |
|---|---|---|---|
| OSC ×3 | saw | detune ±5, ±9 cents, +7 st chord via unison-mod or held voicing | Section width |
| Filter | LPF 24 dB | env from 350 Hz → 3 kHz, attack 30 ms, decay 250 ms, S 35% | The brightness "blat" that reads as brass |
| Amp env | ADSR | A 5 ms / D 300 ms / S 40% / R 150 ms | Tight stab shape |
| Resonance | 15–25% | — | Keeps it round, not squelchy |
| EQ/comp | bus compressor 2–4 dB GR, fast attack | — | Glue and "blown" attack |

**Ecosystem:** Vital/Serum: 3 saw unison 3, detune 9; env 2 → cutoff. Generic: 2-osc saw brass patch (any Juno/Prophet preset structure): filter env amount high, fast attack. Custom: `filterEnvFromHz=350`, `toHz=3000`, `attackMs=30`.

Variations: *louder-blower:* raise filter sustain to 50% and add 10% drive. *softer (sec-style):* 12 dB filter, detune 4 cents. *for dense mix:* HPF at 150 Hz, sit under the vocal.

## R7 — Hollow Log-Drum / Perc Pluck

**Intent:** Wooden, hollow tuned-percussion hit (log drum, techno-tom, organic perc).
**Route:** FM or subtractive-with-bandpass — hollow = strong single resonance with little 2nd harmonic.

| Module | Param | Value | Why |
|---|---|---|---|
| OSC | sine | pitch env +5 st → 0, decay 40 ms | Tuned "skin" drop |
| Modulator (FM) | ratio 2.3–2.7, index 1.2, index decay 120 ms | — | Adds woody, slightly inharmonic knock without going metallic |
| Filter | BPF | center = fundamental, Q 8–12 | Isolates the hollow resonant body |
| Amp env | 0 / 150–400 ms decay | — | Percussive tail; longer = more log, shorter = more clap-adjacent |
| Layer | noise burst 8 ms through same BPF, −9 dB | — | Stick/mallet attack |

**Ecosystem:** Vital/Serum: FM setup as above + BPF. Generic subtractive: triangle + pitch env + high-Q BPF at the note. Custom: `fmRatio=2.45`, `indexDecayMs=120`, `bpq=10`, `ampDecayMs=300`.

Variations: *deeper log:* pitch env from +3 st, decay 600 ms. *metallic (hang-drum-ish):* ratio 3.1, index 2. *drier:* shorten BPF tail, raise Q to 14.

## R8 — Supersaw-Style Lead

**Intent:** Big, bright, wide-trance/rave lead that carries a top line over everything.
**Route:** Subtractive/wavetable — the sound *is* unison: many detuned saws panned wide.

| Module | Param | Value | Why |
|---|---|---|---|
| Unison | count 7 | detune 15–20 cents | Classic supersaw density; 7±2 is the sweet spot before mush |
| Spread/width | 100% stereo | blend curve: center voice −3 dB | Full field, pitch stays readable |
| Sub osc | sine −1 oct, −10 dB | mono | Restores fundamental the detune wash erodes |
| Filter | LPF 24 dB | cutoff 6–10 kHz, res 10% | Tame alias/harsh only; brightness comes from unison |
| Amp env | A 3 ms / S 100% / R 200 ms | — | Sustaining lead |
| FX | delay 1/8, chorus-lite; EQ boost +2 dB @ 3 kHz | — | Air and glide between notes |

**Ecosystem:** Vital: unison 7 on osc 1, detune 18, width 100%. Serum: same (unison engine). Generic subtractive without unison: stack 3 saw parts, ±0/±12 cents, pan L/C/R — 6 voices not 7, fine. Custom: `unison=7`, `detuneCents=18`, `spread=1.0`.

Variations: *harder (rave):* add square layer, +1 oct at −12 dB. *softer:* detune 8 cents, LPF 5 kHz. *for dense mix:* cut 3 kHz boost, widen only above 1 kHz (multiband width).

## R9 — Evolving Granular Texture

**Intent:** Airy, endless, non-repeating bed under a scene (film, ambient, end-of-track).
**Route:** Granular — the source's micro-variation supplies evolution for free.

| Module | Param | Value | Why |
|---|---|---|---|
| Source | 2–10 s sample: bowed string, field recording, vocal | — | Textural monophonic sources cloud best |
| Grain size | 80–150 ms | Hann window | Texture regime: recognizable but time-blurred (→ `synthesis-methods.md` §5) |
| Density | 12–25 grains/s | 30–50% overlap random | Dense wash without full mush |
| Position | scan 0→100% over 30–60 s *or* freeze + jitter ±30 ms | — | Slow scan = evolution; freeze = infinite sustain |
| Pitch | base −5 st; random spread ±7 st | quantize to scale if harmonic bed needed | Cloud chord from one source |
| Filter | HPF 300 Hz; LPF 6 kHz | — | Keep it out of the bass and the vocal band |
| FX | reverb 40–60% wet, 6–10 s decay | — | Glue grains into one atmosphere |

**Ecosystem:** Vital (sample osc + granular mode): grain 120 ms, randomization high. Granulator/Clouds-style: as table. Generic sampler: chop by hand into 16 slices, random-trigger — laborious but works. Custom: `grainMs=120`, `densityHz=18`, `pitchSpreadSt=7`, `freeze=1`.

Variations: *darker:* pitch −12 st, LPF 2.5 kHz. *more rhythmic:* quantize grain trigger to 1/16, size 60 ms. *vocal-choir-ish:* source = single vowel "ah", spread ±5 st, formant-lock if available.

## R10 — Riser / Impact FX

**Intent:** Transition energy — a sweep that lifts into a drop, plus the hit that lands.
**Route:** Subtractive + noise — risers are ramps of pitch, cutoff, and volume over 2–8 bars.

| Module | Param | Value | Why |
|---|---|---|---|
| OSC A | saw, pitch +12 st over 4 bars (or 1 per bar) | — | Rising tonal core |
| OSC B | noise (pink) | volume ramp −18 dB → 0 dB | Air rush |
| Filter | LPF | cutoff 200 Hz → 10 kHz over the same ramp, res 30% | Opening = tension |
| Amp env | linear ramp to full, cut at the drop | — | The classic "everything arrives" shape |
| Impact layer (separate patch) | sub sine 50 Hz burst 300 ms + reversed cymbal into beat 1 | — | Landing weight |
| FX | tempo-synced delay that *rises in feedback* toward the end; limiter on master | — | Accelerating chaos cue |

**Ecosystem:** Vital/Serum: env times in bars via right-click tempo-sync. Generic: any saw+noise+LPF; automate pitch/cutoff/volume in the DAW if envelopes can't span 4 bars. Custom: `riseBars=4`, `cutoffFromHz=200`, `toHz=10000`.

Variations: *shorter (2 bars):* double the LFO/automation slopes. *darker riser:* saw → square, LPF ceiling 4 kHz. *reverse-riser outro:* invert all ramps, end in silence.

## R11 — Tape-Soaked Lo-Fi Keys

**Intent:** Dusty, nostalgic keys — memory-of-a-memory Rhodes/piano for chillhop/lo-fi.
**Route:** Sample/FM base + degradation chain — the character is in the *post*-processing.

| Module | Param | Value | Why |
|---|---|---|---|
| Source | EP/piano patch (FM EP works well) | — | Harmonically familiar base |
| Wow | pitch LFO 0.4–0.8 Hz, ±8–15 cents | — | Slow warble = tape mass imbalance |
| Flutter | pitch LFO 6–10 Hz, ±2–3 cents | — | Faster scrape warble on top |
| Noise | pink noise −28 to −22 dB + occasional crackle | — | Tape floor |
| Filter | LPF 4.5–6 kHz; HPF 120 Hz | — | Removes "modern" air and sub rumble |
| Bitcrush/reduce | 12-bit / 24 kHz, gentle | −6 dB parallel | Soft digital grime, not destruction |
| Saturate | tape-style drive 20% | — | Compression + 3rd harmonic warmth |

**Ecosystem:** Vital/Serum: wow/flutter via LFO→pitch (two rates); FX chain: bitcrush → saturator → eq. Generic: any keys patch + DAW tape-emulation plugin. Custom: `wowHz=0.6`, `wowCents=12`, `flutterHz=8`, `crushBits=12`.

Variations: *worse-is-better:* wow ±25 cents, LPF 3 kHz, wow rate drifts (add a 0.05 Hz LFO on the LFO rate). *cleaner:* drop bitcrush, keep wow+LPF. *for dense mix:* remove noise layer entirely, keep warble.

## R12 — Motion Pad via LFO'd Wavetable Position

**Intent:** A pad whose *timbre* (not just filter) evolves continuously — alive, cinematic.
**Route:** Wavetable — position is a spectral control no subtractive synth has.

| Module | Param | Value | Why |
|---|---|---|---|
| OSC 1 | wavetable: soft → bright → formant table | position 25% base | Choose a table whose ends differ strongly |
| LFO 1 | 0.05–0.15 Hz, triangle/sampled-random | → position, depth 25–35% of table | Slow spectral sweep; never completes a cycle per phrase |
| Unison | 5 voices, detune 10 cents, spread 75% | — | Width under the motion |
| Filter | LPF 12 dB, cutoff 3.5 kHz | keytrack 40% | Gentle ceiling; let the *table* do brightness |
| Amp env | A 800 ms / R 2000 ms | — | Blurred chord edges |
| LFO 2 | ±4 cents on pitch at 0.3 Hz, slight phase offsets per voice if available | — | Organic drift |

**Ecosystem:** Vital: WT osc + LFO 1 → wavetable position (click the position knob). Serum: identical routing. Generic subtractive: nearest equivalent = slow filter-env + PWM — a *different, weaker* effect; consider R2 instead. Custom: `wtPosBase=0.25`, `lfoHz=0.1`, `lfoDepth=0.3`, `unison=5`.

Variations: *darker:* LPF 1.8 kHz, position base 15%. *faster motion (lead-adjacent):* LFO 0.8 Hz, depth 15%. *vowel pad:* use a formant/vowel table, sync LFO to tempo 2 bars.

## R13 — Hoover-Style Rave Lead

**Intent:** That detuned, falling, aggressive late-80s rave motif — instantly dated, instantly fun.
**Route:** Subtractive — PWM saws + pitch drop; the recognition lives in two envelopes.

| Module | Param | Value | Why |
|---|---|---|---|
| OSC A + B | saw/pulse, PWM static 30% | detune ±11 cents | Thick mid-focused core |
| Pitch env | +7 st fall to 0 over 250–400 ms on note start | — | The hoover's "swoop-down" signature |
| Filter | LPF 24 dB | cutoff 1.2 kHz → 2.8 kHz env, decay 300 ms, res 35% | Opens as pitch falls — opposite axes = the gnarl |
| Amp env | A 5 ms / S 70% / R 250 ms | — | Staccato-ish riffs |
| Unison | 3–5 voices, detune 8 cents, spread 60% | — | Rave width |

**Ecosystem:** Vital/Serum: env 2 → pitch (7 st), env 3 → cutoff. Generic: 2-osc PWM synth (Alpha Juno idiom) + pitch env; if absent, play the riff with a fast downward bend in the DAW. Custom: `pitchEnvSt=7`, `pitchDecayMs=300`, `cutoffEnvToHz=2800`.

Variations: *harder:* add distortion 35%, res 50%. *slower (dubstep hoover):* pitch fall 700 ms. *for dense mix:* HPF 200 Hz, keep the swoop in the mids only.

## R14 — Glass Bell / Metallic Pad (Inharmonic FM Stack)

**Intent:** Shimmering, tuning-fork-blanket pad for ambient intros and soundtracks.
**Route:** FM — inharmonic ratios are the only clean way to metallic shimmer that stays soft.

| Module | Param | Value | Why |
|---|---|---|---|
| Carrier ×2 | ratios 1 and 1.005 (or 1 / 2.01) | slight carrier detune = slow shimmer beating | Two "identical" bells phasing |
| Modulator | ratio 3.47, index 1.5, index env decay 3–6 s | — | Inharmonic partials, gently decaying |
| Modulator 2 | ratio 7.1, index 0.6 | — | Upper sparkle |
| Amp env | A 200 ms / D 8–15 s / R 4 s | velocity → index +30% | Long natural decay; harder hits = brighter |
| Filter | none, or LPF 12 kHz | — | Do not lowpass the shimmer away |
| FX | shimmer reverb (pitch +12 st feedback), 35% wet | — | Extends the metallic tail upward |

**Ecosystem:** Vital/Serum: two FM voices as table. Generic FM (DX-style): alg with 2 carriers + 2 mods; ops 1&2 carriers detuned 5 cents. Custom: `ratios=[1,3.47,7.1]`, `indices=[0,1.5,0.6]`, `indexDecayS=4`.

Variations: *darker bell:* ratio 3.02 (near-harmonic), index 1. *glassier:* ratio 5.4, LPF 9 kHz. *for a mix:* HPF at 500 Hz and let the reverb carry only.

---

## Adaptation Checklist — Translating to a Synth Missing a Module

Walk the recipe top to bottom; for each parameter with no direct home, substitute the nearest equivalent, then re-check by ear against the recipe's *intent line* (the intent is the spec, the values are the implementation).

| Recipe module missing | Nearest equivalent | Acceptable loss |
|---|---|---|
| Pitch envelope | Portamento/glide from a held higher note, or DAW pitch automation | Loses per-note retrigger snap |
| FM / operator section | Wavetable with a bell/metal table; ring mod two oscs; sample of an FM hit | Loses index-envelope expressiveness |
| Wavetable position | PWM + filter env sweep; layering two static oscs and crossfading on velocity/modwheel | Loses true spectral morph (adds vs. subtracts) |
| Unison/spread | Manual voice-stacking: duplicate track ±cents, pan L/C/R; or ensemble/chorus FX | Fewer effective voices, more CPU in DAW |
| Chorus | Doubletracked takes; short modulated delay 10–20 ms ±5 ms at 0.5 Hz | Less tight, sometimes better |
| Granular engine | Hand-chopped slices random-triggered; or vinyl-style scratch/loop of a 100 ms slice | Loses density/continuum control |
| Wow/flutter | Slow pitch LFO ±10 cents at 0.6 Hz; DAW tape plugin | Misses flutter's fast component |
| Resonant BPF | LPF + HPF in series tuned around the target resonance | Broader, less "ringing" |
| Bitcrush | Sample-rate reduce, distortion at low drive, or AM by noise at low depth | Different grain texture, same role |
| Noise layer | Filtered, enveloped white/pink noise burst, or a short noise sample | None meaningful |
| Shimmer reverb | Long hall + pitched feedback delay (+12 st) in loop | Slightly grainlier shimmer |
| Sub osc | Separate sine track/knob at any octave, mixed −6 to −10 dB | None |

Two final rules: (1) when a substitution changes the *route's* core mechanism (e.g. wavetable morph → filter sweep), say so — do not present the approximation as the original sound; (2) prefer removing elements over approximating all of them: an R2 pad missing its chorus is still warm; an R2 pad with three botched chorus stand-ins is a mess.

→ Route selection rationale: `synthesis-methods.md`. Filter/envelope/LFO math and implementation notes: `dsp-fundamentals.md`.
