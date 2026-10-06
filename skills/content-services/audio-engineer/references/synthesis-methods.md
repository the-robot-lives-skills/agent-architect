# Synthesis Methods — The Six Routes

Every synthesized sound you will ever build comes from one of six generation strategies (or a mix of them). This document maps each route: its signal flow, its core modules, *why* it produces the spectral character it does, its classic instruments, and its characteristic failure modes. Use it to choose a route before touching a synth; use `sound-design-recipes.md` for concrete starting values once the route is chosen.

## Route Selection — Decision Table

| Target timbre | Route | Why this route | Classic exemplar |
|---|---|---|---|
| Fat, body-filled lead or bass | Subtractive | Start harmonically rich (saw/square), sculpt with filter | Minimoog, Prophet-5 |
| Bell-like, metallic, glassy, electric-piano | FM / PM | Inharmonic sidebands from non-integer ratios mimic struck metal | Yamaha DX7 |
| Morphing, motion-filled, "alive" tones | Wavetable | Position sweeps re-spectrum the note continuously | PPG Wave, Waldorf, Serum, Vital |
| Airy, evolving, unbounded pads/textures | Granular | Thousands of micro-samples blur into clouds of sound | Granulator, Mutable Clouds |
| Plucks, strings, pipes, wood/metal hits | Physical modeling | Delay-line resonators behave like real resonating bodies | Karplus-Strong, Yamaha VL1 |
| Realistic acoustic instruments | Sample-based | Recording > simulation for known timbres; route for playback, layering, and granular source material | Romplers, samplers |
| Additive (bonus route) | Additive | Any target spectrum, drawn explicitly | Hammond organ, Kawai K5000 |

Rules of thumb: if the sound must *sustain and evolve forever*, granular or wavetable; if it must *ring and decay* with an inharmonic shimmer, FM or physical modeling; if it must be *warm and thick*, subtractive; if it must be *identical to a real instrument*, start from a sample.

---

## 1. Subtractive Synthesis

The historical default and still the workhorse: generate a harmonically rich waveform, then remove spectral content with a filter.

```
 [OSC 1: saw]        amp
 [OSC 2: square] --> MIX --> VCF (LPF) --> VCA --> OUT
 [OSC 3: sub]          ^          ^
 [NOISE]          FILTER ENV     AMP ENV
                  (ADSR)         (ADSR)
                     ^
                  LFO (optional: cutoff wobble)
```

### Core modules and parameters

| Module | Parameters | Musical role |
|---|---|---|
| Oscillators | waveform, octave, detune (cents), level | Chooses the raw harmonic stack; saw = all harmonics, square = odd harmonics, triangle = odd, fast rolloff |
| Mixer | per-osc level, sub-osc level | Balances richness; sub at -12 dB under the saws keeps bass audible on small speakers |
| Filter (VCF) | cutoff (Hz), resonance (Q), type, slope | The primary timbre shaper; lowpass for warmth, bandpass for hollow, highpass to thin |
| Filter envelope | ADSR + **env amount** | Time-varying brightness: pluck vs. swell vs. static drone |
| Amp envelope | ADSR | Time-varying loudness: percussive vs. sustained |
| LFO | rate (Hz), depth, destination | Motion: vibrato (pitch), wah (cutoff), tremolo (amp) |

### Spectral character — why it sounds the way it does

A sawtooth contains every harmonic at `-6 dB/octave` (amplitude ∝ 1/harmonic number). Subtractive synthesis never adds harmonics — it only removes them. The result: sounds that are *full at the bottom and controllable at the top*, which is why subtractive dominates bass and lead design. The **filter envelope amount is THE timbre knob**: a fast, deep filter envelope gives a pluck; a slow, shallow one gives a pad; none gives a static drone.

### Filter slope — the 12 vs. 24 dB musical difference

| Slope | Character | Classic character | Use when |
|---|---|---|---|
| 12 dB/oct (2-pole) | Gentle, retains body and midrange, softer knee; characteristically "buzzy-warm"; self-oscillation absent or mild | Oberheim SEM, Korg MS-20, Roland Jupiter-8 (switchable) | Pads, strings, sounds that must sit *behind* the vocal |
| 24 dB/oct (4-pole) | Steeper, "lacquered" top end, squelchy under resonance, classic bass/lead bite | Moog ladder, Prophet-5 (Curtis) | Basses, leads, anything that must cut forward |

Resonance at high Q emphasizes the cutoff frequency itself; pushed further, 4-pole designs characteristically self-oscillate into a sine — a free oscillator for 808-style kicks (→ recipe R1 in `sound-design-recipes.md`).

### Strengths and failure modes

| Strengths | Failure modes |
|---|---|
| Intuitive, few parameters, huge payoff per knob | Upper harmonics limited by the source waveform — can't get bell/metal shimmer |
| Excellent for bass, leads, pads | Everything starts sounding like "a filter" — static, plastic sameness across a track |
| Cheap to implement (VST-friendly) | No natural inharmonicity: every osc is exactly harmonic |

### Typical starting points

- Lead: 2 saws, detune ±7 cents, LPF 24 dB, cutoff 2–4 kHz, resonance 20–40%, filter env amount +2 oct, env A 5 ms / D 400 ms.
- Pad: saw + triangle, LPF 12 dB, cutoff 800 Hz, filter attack 1–2 s, LFO ±0.3 octave at 0.1 Hz.
- Bass: single saw + sub sine, LPF 24 dB, cutoff 300–700 Hz, keytracking 30–50% so high notes don't go muddy.

---

## 2. FM / Phase Modulation (PM)

One oscillator's output modulates another's frequency (FM) or phase (PM). The Yamaha DX7 is strictly phase modulation; the sonic difference from true FM at audio rates is subtle, and the two terms are used interchangeably in practice.

```
 MODULATOR (ratio r, INDEX) --\
                               o--> CARRIER (ratio 1:1) --> VCA --> OUT
 LFO (vibrato) ---------------´
 feedback: MOD --> itself (adds brightness/noise)
```

Each carrier:modulator ratio pair produces sidebands at `f_carrier ± n·f_mod`. Integer ratios stay harmonic; non-integer ratios go inharmonic — that single fact explains the whole route's palette.

### Carrier:modulator ratio table

| C:M ratio | Spectral result | Sound | Classic use |
|---|---|---|---|
| 1:1 | Sidebands at harmonics, strong fundamental | Warm, saxophone-adjacent, thick | Bass, brass, warm leads |
| 2:1 | Full harmonic series incl. sub-octave partials | Warm, thick, deep | FM bass, warm leads |
| 3:1 and up | Widely spaced sidebands | Bright, cutting, bell-adjacent | Bells, EPs, leads |
| 1:2 (and 2:3 etc.) | Odd-harmonic emphasis, gaps in the series | Hollow, clarinet-like | Reed patches, flutes, woody plucks |
| √2, 1:1.41, 1:7.3 non-integer | Inharmonic sidebands | Metallic, clanging, unpitched | Cymbals, metal hits, FM noise |

### Index → brightness

Modulation index (roughly `Δf / f_mod`) controls sideband amplitude spread: **index is the brightness knob of FM**, the analogue of filter cutoff in subtractive. Index 0 = pure sine; index 1–2 = mild brightness; index 3–6 = aggressive, brassy; index >8 = clangorous/noisy. Because sideband energy appears *above and below* the carrier, high indices can push energy below 0 Hz, which folds back as aliasing in digital implementations — keep index sane or enable oversampling.

### Feedback operators and algorithms

- A modulator feeding itself (feedback ≥ 0) adds progressively noisy upper content: feedback 0 = clean, ~30–50% = reedy/edgy, →100% = sine-collapse into noise (useful for cymbals and "digital growl").
- The DX7's 32 **algorithms** are just fixed routings of 6 operators: carrier counts (1–6) trade voices for complexity. The concept, not the specific list, is what transfers: "stack modulators in series for sharp metallic attacks (e.g. 1←2←3), in parallel for rich musical voices."

### Strengths / failure modes / starting points

| Strengths | Failure modes |
|---|---|
| Bells, EPs, metallic and glassy timbres nothing else reaches | Hard to program intuitively — tiny ratio/index changes flip the timbre |
| Extremely CPU-cheap per voice | Alias-prone without oversampling; inharmonic settings go sour fast |
| Envelope-per-operator = deep internal motion | DX7 patch libraries exist partly because from-scratch FM is punishing |

Starting points: pluck = C:M 1:2, index env 4→0 over 200 ms; bass = 1:1, index 1.5, feedback 20%; bell = 1:3.5 or 1:7, index 3, long release.

---

## 3. Wavetable Synthesis

A library of single-cycle waveforms ("tables"); the **position** parameter scans through them. Distinct from sample playback: a wavetable is single-cycle and loops, so it sustains indefinitely at any pitch, while a sample is a one-shot recording with its own internal timeline.

```
 [WAVETABLE BANK: wav0 ... wavN]
        |
     POSITION (0..N) <--- LFO / ENV / VELOCITY / WHEEL
        |
     [3D position: spectral morph + wave morph]
        |
   PER-VOICE UNISON (detune + stereo spread) --> FILTER --> VCA --> OUT
```

### Position as spectral morph

Consecutive slots in a well-designed table form a brightness/morph axis (e.g. sine → saw → square → formant → noise). Sweeping position *is* sweeping the spectrum — but unlike a filter it can add, remove, and reshape harmonics arbitrarily, including formant peaks a lowpass could never make. This is why wavetables excel at "morphing motion": a 0.1 Hz LFO on position produces a pad that never repeats.

### Waveshape design

Serum/Vital-style editors expose time-domain drawing, spectral morphing between hand-drawn waveshapes, and per-table harmonic editing. Design guidance: keep adjacent slots similar (big jumps = audible zipper/click on sweep); end tables in bright/noisy shapes so position reads as "opening up."

### Unison/spread — the modern width trick

| Parameter | Typical range | Effect |
|---|---|---|
| Unison count | 3–16 voices | Stack of detuned copies; 7 ≈ classic "supersaw" |
| Detune | 5–30 cents | Width and beating rate; above ~40 cents sounds out-of-tune |
| Stereo spread / width | 50–100% | Voices panned across the field; the default width of modern wavetable synths |
| Blend / detune-curve | linear vs. power | Keeps center voice prominent (clearer pitch) vs. even wash |

### Strengths / failure modes

| Strengths | Failure modes |
|---|---|
| Continuous spectral motion no static synth matches | Position wander without intent = seasick, muddy mixes |
| Single-cycle loop = infinite sustain at any pitch | Cheap tables alias badly at high MIDI notes (check oversampling) |
| Modern UI makes it the most visual, agent-friendly route | Temptation to stack 3 LFOs, 2 envelopes, and an MPE map per patch — unmaintable presets |

Starting points: motion pad = position LFO 0.05–0.2 Hz, depth 20–40% of table, unison 5, detune 12 cents, spread 80%; growl bass = position on an LFO synced 1/4 note across a vowel-formant table.

---

## 4. Additive Synthesis

Specify every harmonic's amplitude (and ideally phase) explicitly. The Fourier flip side of subtractive: instead of removing harmonics, you place them.

```
 H1 amp --\
 H2 amp --\
 H3 amp --+--> SUM --> [optional per-harmonic ENV] --> VCA --> OUT
 ...      |
 H64 amp -/
```

| Aspect | Benefit | Cost |
|---|---|---|
| Any target spectrum, including formants and inharmonic partials | Ultimate precision; resynthesis of analyzed sounds | Harmonic count explodes: 64 harmonics × envelope each = thousands of parameters |
| Per-harmonic envelopes possible (Kawai K5000 style) | Timbre can evolve in ways filters can't (moving formants) | CPU and UI load; programming by ear is slow |
| Phase control | Controls transient shape/attack character | Audible only in transients; most implementations ignore it |

### The drawbar organ model

The Hammond tonewheel organ is additive synthesis with 9 fixed sine "drawbars" at pedal-style harmonic footages: 16' (sub, 0.5×f), 5⅓' (1.5×f), 8' (1×f), 4' (2×f), 2⅔' (3×f), 2' (4×f), 1⅗' (5×f), 1⅓' (6×f), 1' (8×f). Pulling drawbars 8'+4'+2⅔' ≈ a hollow clarinet-ish sine stack; adding 16'+5⅓' ≈ full organ body. Key insight for the agent: a "recipe" in additive is literally a harmonic amplitude vector — compact, inspectable, and directly translatable (→ `sound-design-recipes.md` adaptation checklist).

Failure mode: static additive stacks sound organ-like by default (all-harmonic sine sums *are* an organ). Additive earns its keep only with per-partial motion or analyzed-source resynthesis.

---

## 5. Granular Synthesis

Slice a sample into short grains (1–500 ms), replay many of them with randomized or patterned position/pitch/density, and overlap them. Samplers form a continuum: a normal sampler is granular with grain = whole sample and density = 1; a granulator is the general case.

```
 [SOURCE SAMPLE]
       |
   POSITION (scan or freeze+random)
       |
   GRAIN CLOCK (density: grains/sec)
       |         \
   GRAIN: size(ms), pitch(±st), pan, env (window)
       |         /
   SUM of overlapping grains --> FILTER --> OUT
```

### Grain size regimes — the defining control

| Grain size | Perceived result | Why |
|---|---|---|
| < 30 ms | Smearing into a continuous cloud; pitch becomes grain-pitch, not source-pitch | Grains shorter than a perceptual event fuse; hearing follows the grain rate |
| 30–150 ms | Texture: source is recognizable but time-blurred; clouds, washes, pads | Grains are events that overlap heavily |
| 150–500+ ms | Chopped/stuttered sample; rhythm enters | Grains become discrete heard events |

### Other core parameters

| Parameter | Typical range | Effect |
|---|---|---|
| Density / overlap | 1–40 grains/s | Sparse = pointillist ticks; dense = continuous wash. Above ~16/s with 100 ms grains, output is effectively a sustained drone |
| Position | 0–100% or frozen point | Scanning = time through the sample; freeze + jitter = infinite sustain of one moment |
| Pitch / spread | ±12 st, random spread ±7 st | Chord-like clouds from a monophonic source |
| Grain envelope/window | Hann/Tukey vs. rectangular | Rectangular edges = clicks (sometimes desired as texture); shaped windows = smooth clouds |

### Freeze techniques

Freeze locks position; combining freeze with jitter (±5–20 ms), long grains (100–250 ms), and high density sustains any instant of any recording indefinitely — the standard trick for turning a 2-second violin note into a 2-minute pad. Classic instruments span the sampler continuum: from conventional samplers through Robert Henke's Granulator, Mutable Instruments Clouds/Beads, and Tempophone-style tape emulations.

Failure modes: density + size too low = insect tick-fest; too high = mush with no definition; pitched grains on speech produce the classic "chipmunk choir" cliché.

---

## 6. Physical Modeling (PM)

Simulate the instrument instead of describing its spectrum. Two parts: an **exciter** (bow, breath, mallet, pick — the energy input) and a **resonator** (string, tube, membrane — the thing that rings).

### Karplus-Strong string

The canonical algorithm — a short delay line with a lowpass filter in the feedback loop:

```
 [BURST NOISE (exciter, 1 period long)]
        |
   DELAY LINE (length = 1/freq) --> OUT
        |                            |
        +------[LOWPASS DAMPING]-----+   (feedback loop)
```

The delay length sets pitch; the loop filter absorbs highs each cycle, so harmonics decay from the top down — exactly what a plucked string does. Brightness of the burst and loop damping are the entire timbre interface. Extensions: a fractional-delay filter for exact tuning, a second pole for stiffness (metal strings have inharmonic stiff partials), body/resonator filtering after the loop.

| Parameter | Range | Effect |
|---|---|---|
| Damping / loop filter cutoff | 2–10 kHz | High = bright long ring (guitar), low = muted thud (dampened string) |
| Exciter noise length | 0.2–1 period | Longer/brighter = harder pick attack |
| Tension/decay | 0.5–1.0 | Overall ring time |
| Body filter | resonant peaking ~100–300 Hz | Wood body character |

### Waveguide brass/woodwind

A bidirectional delay tube with a **nonlinear reed/lip exciter** at one end. The nonlinearity is the point: harder blowing pushes the exciter into stronger regimes whose overtones *grow* with dynamics — the played-louder-gets-brighter behavior that samples can't do and that made the Yamaha VL1 (and Korg's waveguide plugins) notable. Woodwinds add a tone-hole model (variable effective tube length); the whole family maps naturally to breath-controller expressiveness.

Strengths: expressive control (dynamic brightness, pitch bends, natural vibrato), extremely cheap per voice (two delay lines + a filter). Failure modes: parameter blows up into chaotic instability (exciter gain too high); plastic "Karplus-Strong default pluck" cliché if excitation isn't varied.

---

## Route Mixing — Layering

No rule says one route per sound. Layer when each layer does a job the other route can't:

| Target | Layer split | Why |
|---|---|---|
| Modern bass | FM pluck (attack, character) + subtractive sub (fundamental weight) | FM gives the identifiable transient; sine sub keeps 60 Hz solid on club systems |
| Cinematic pad | Subtractive warm base + granular air layer (highpassed) | Sub carries harmony; granular supplies the "expensive" evolving top |
| Hybrid lead | Wavetable body + sampled real-instrument layer (−10 dB) | Sample sells realism; wavetable adds motion and sustain |

**When mixing is right:** the layers serve separate frequency/temporal roles (sub + mid, transient + sustain, clean + dirty) and can be mixed/processed independently.

**When it's wrong-route compensation:** stacking routes to fix a sound that is simply the wrong construction — e.g. layering three pads because the pad lacks motion (the actual fix: granular or wavetable route), or distorting a bell because the FM index was too low. If two layers fight for the same spectral niche, back up and re-choose the route rather than equalizing harder.

## Cross-Route Modulation

| Combination | Recipe | Character |
|---|---|---|
| Filter FM | Audio-rate osc (sub, −12 st) into a subtractive LPF cutoff | Gritty, vocal, aggressive — the classic "filter FM bass" rasp |
| Wavetable position mod | ENV or LFO (0.05–2 Hz) → position | Slow = evolving pad; audio-rate = inharmonic growl/diode-ish snarl |
| Ring mod | Osc A × osc B (interval of a 5th or non-integer ratio) | Metallic sidebands at fA ± fB — bell and clang territory without an FM patch |
| Filter as modulator | LPF output (heavy resonance near self-osc) → PM modulator input | A cheap route to noisy, characterful "vocal" FM formants |

Cross-modulation is the cheapest way to get a third route's character without a second synth: filter FM approximates PM's brightness-with-index behavior using only a subtractive architecture.

## Quick Failure-Triage Table

| Symptom | Likely route mistake | First fix |
|---|---|---|
| Sound is warm but boring/static | Subtractive with no motion | LFO on cutoff/detune, or switch to wavetable/granular |
| Bell patch sounds like an organ | FM ratio 1:1 with static index | Non-integer ratio (1:3.4, 1:7.1) + index envelope decay |
| Wavetable pad is queasy | Position sweep too wide/fast | Depth < 30% of table, rate < 0.2 Hz |
| Granular is all clicks | Grain size < 15 ms with low density | Size 30–100 ms, shaped window, density up |
| Pluck is "plasticky" | Karplus-Strong with constant exciter | Vary exciter brightness per note (velocity), add body resonator |
| Bass vanishes on phones | No fundamental layer | Add sine sub −1 oct, or LPF the character layer at ~150 Hz |

→ For concrete per-sound parameter sets built on this document, see `sound-design-recipes.md`. For the DSP underneath (filters, envelopes, interpolation), see `dsp-fundamentals.md`.
