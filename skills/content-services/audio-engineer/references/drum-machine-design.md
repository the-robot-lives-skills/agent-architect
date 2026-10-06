# Drum Machine Design

Reference for designing drum voices from scratch (synthesis, not samples), tuning them for a mix,
and building the sequencer/kit architecture around them. For plugin/code integration see
plugin-development.md; for preset persistence see preset-formats.md.

---

## 1. Voice recipes — the 808/909 canon

Every classic drum voice is a short recipe of oscillators + noise + envelopes + filtering.
The parameter tables below are starting points (typical value ranges, tuned by ear).

### 1.1 Kick

Signal recipe:

1. Sine oscillator, base pitch ~50–60 Hz (E1–B1 territory).
2. Pitch envelope: starts 2–5 octaves above base, exponential glide down to base in 5–40 ms.
   This glide **is** the body "thump".
3. Amplitude envelope: fast attack (<1 ms), exponential decay 150 ms (909-style) to 800 ms+
   (808-style sub booms).
4. Click transient: a short noise burst (1–5 ms, highpassed ~1–5 kHz) or a click sample layered
   on the front. Without it the kick disappears on small speakers.

| Parameter        | 808-style (long/tuned)     | 909-style (punchy)         |
|------------------|----------------------------|----------------------------|
| Base pitch       | 50–55 Hz (tune to key)     | 55–65 Hz                   |
| Pitch env depth  | 3–5 octaves                | 2–3 octaves                |
| Pitch env time   | 20–40 ms                   | 5–15 ms                    |
| Amp decay        | 400–1000 ms                | 100–250 ms                 |
| Decay curve      | Exponential (log taper)    | Exponential, faster        |
| Click            | None or subtle             | Prominent noise burst      |
| Drive stage      | Optional mild tape         | Often clipped/distorted    |

Implementation notes:

- Use an **exponential** decay on both pitch and amplitude envelopes; linear decay sounds wrong.
- For long 808-style booms, clamp the sine so negative excursions don't dip DC — or apply a
  DC blocker / highpass at ~20 Hz after the voice.
- Pitch env time shorter than ~5 ms collapses into the click; longer than ~50 ms sounds like a
  laser zap.

### 1.2 Snare

Signal recipe:

1. Two detuned triangle/sine tone oscillators (~180–200 Hz), detuned a few Hz apart (or two
   oscillators tuned ~a minor third apart at the classic 909 snare's two pitches).
2. Filtered noise: white or pink noise through a bandpass/highpass (~1–8 kHz) with its own decay.
3. Tone body: short decay 80–150 ms. Noise tail: 150–350 ms.
4. Mix control = the snare's character: tone-dominant (fat, retro) vs noise-dominant (tight, crack).

| Parameter       | Typical value                    |
|-----------------|----------------------------------|
| Tone pitch      | 180–200 Hz (909), 330–370 Hz (fat retro) |
| Tone detune     | 2–8 Hz between the two oscillators |
| Tone decay      | 80–150 ms                        |
| Noise filter    | Bandpass, 1.5–8 kHz center       |
| Noise decay     | 150–350 ms                       |
| Tone:noise mix  | 30:70 (tight) … 70:30 (fat)      |

Velocity usually maps mostly to the noise level; keep the body more constant so quiet hits keep
pitch identity.

### 1.3 Clap

Signal recipe: 3–4 delayed noise bursts (bandpass ~1–2 kHz) into a longer reverb-like tail
(the 4th burst or a noise decay of 100–250 ms).

| Burst | Offset from hit (ms) | Purpose          |
|-------|----------------------|------------------|
| 1     | 0                    | Attack transient |
| 2     | 8–12                 | "Flam" body 1    |
| 3     | 18–25                | "Flam" body 2    |
| 4     | 28–35                | Tail trigger / longest decay |

- The **spacing** between bursts (8–12 ms) is what reads as "many hands"; too even = machine-gun,
  too wide (>20 ms) = flam.
- Bandpass the whole voice at ~1–2 kHz; add a second highpass ~400 Hz to keep it out of the
  kick's lane.
- Classic 909 clap uses the burst pattern above with each burst retriggering a shared decay.

### 1.4 Hi-hats (closed / open)

Metallic recipe (808/909 style):

1. 6 square oscillators at inharmonic ratios of a master frequency (~40 Hz master in the 808;
   the ratios are fixed and inharmonic on purpose — this is the "metal").
2. Ring-modulate / bandpass the summed squares (808: two bandpass stages ~10 kHz).
3. Highpass ~7–10 kHz.
4. Short env (closed: 30–60 ms) vs long env (open: 200–500 ms), plus a "decay" control.

Simpler modern alternative: one or two filtered noise sources through a highpass + short env,
plus a faint metallic square layer for "glint". Cheaper, less authentic, very controllable.

| Parameter      | Closed           | Open              |
|----------------|------------------|-------------------|
| Env decay      | 30–60 ms         | 200–500 ms        |
| Highpass       | 7–10 kHz         | 7–10 kHz          |
| Choke group    | Shared with open hat | Shared with closed |

**Choking matters:** closed hat must cut off a ringing open hat (and vice versa on many
machines). Implement via voice-steal groups — see §4.3.

### 1.5 Toms

Two detuned sine oscillators (or one sine + slight FM), per tom pitch roughly:

| Tom   | Base pitch  |
|-------|-------------|
| Low   | 90–110 Hz   |
| Mid   | 140–170 Hz  |
| High  | 200–260 Hz  |

- Detune 3–10 Hz between the pair, or apply a shallow pitch env (a semitone or two, 30–60 ms)
  for the "falling" 808-tom character.
- Noise: very low level, bandpassed near the tom pitch, adds attack only.
- Decay: 150–400 ms, longer for low toms.

### 1.6 Cowbell / metallic perc

Two detuned square oscillators (~540 Hz and ~800 Hz in the classic 808 cowbell), both through a
bandpass (~700 Hz–1 kHz), short-ish decay 150–300 ms. Character is the interval: the two squares
are a non-octave, slightly dissonant pair — that beat/ring is the cowbell.

### 1.7 Rimshot / cymbal (outlines)

- **Rimshot:** very short (20–40 ms) burst — two closely-tuned short tones + a click of noise,
  heavily bandpassed ~1.5–3 kHz. Almost no tail.
- **Cymbal:** the hardest voice. Stack the hat's metallic oscillator bank at much longer decays
  (1–3 s), spread partials further inharmonically, add noise through multiple bandpass bands,
  shape with a long attack-free decay. Good enough for pop; real cymbals usually want samples.

---

## 2. Tuning & character knobs (per voice)

Expose these as the kit-wide voice editor; they cover ~90% of what distinguishes a good kit:

| Knob               | Range            | Effect                                          |
|--------------------|------------------|-------------------------------------------------|
| Base pitch         | 30–300 Hz (Hz or MIDI note) | Voice's tonal center                  |
| Pitch env depth    | 0–5 octaves      | Attack "bloom" (kick, toms)                     |
| Pitch env time     | 1–100 ms         | Thump vs zap                                    |
| Decay time         | 10 ms–2 s        | Body length                                     |
| Transient sharpness| click level, 0–1 | Presence on small speakers                      |
| Drive/saturation   | 0–100%           | Weight, glue, digital-clip grit                 |
| Tone/body balance  | per voice (snare, clap) | Fat retro vs tight modern                 |
| Filter cutoff/res  | per voice        | Brightness, self-osc squelch                    |

Rules of thumb:

- Pitch env depth and time interact: halve the time ⇒ reduce depth or it clicks.
- Drive stage placement matters: drive before the filter (warms the body) vs after (grits the
  whole voice including the transient).
- Give every voice a global "kit pitch offset" so a whole kit transposes together.

---

## 3. Designing for the mix

- **Headroom:** single kit hits should peak around −12 to −6 dBFS; a full pattern (kick+snare+
  hats stacked) lands near −6 to −3 dBFS before master processing. Leave the master alone.
- **Tune the kick to the song's key** (root or fifth). On synthesized kicks this is free — set
  base pitch in Hz. E1 ≈ 41 Hz, G1 ≈ 49 Hz, A1 ≈ 55 Hz.
- **Layered kicks** (trap/modern pop standard):

| Layer  | Content                          | Crossover               |
|--------|----------------------------------|-------------------------|
| Sub    | Sine, long decay, tuned to key   | Everything below ~100 Hz comes from here |
| Punch  | Mid-saturated kick body, 200 Hz–1 kHz | Kick's mid "knock" |
| Click  | Highpassed noise/click, 2–8 kHz  | Attacker on phones/laptops |

  Highpass each upper layer at the crossover so the sub owns <100 Hz exclusively — otherwise
  the low end sums to mud. Phase-align by ear (nudge layer start times by 1–5 ms).

- Spectral lane discipline: kick owns <100 Hz, snare/clap live 200 Hz–2 kHz + 5–10 kHz crack,
  hats own >8 kHz. A voice bleeding into a neighbor's lane is a design bug, not a mix problem.

---

## 4. Kit organization

### 4.1 Voice selection by genre

| Genre      | Kick              | Snare          | Hats            | Extra                  |
|------------|-------------------|----------------|-----------------|------------------------|
| Trap       | 808 sub boom, 30–60 Hz, 500 ms–1 s | Tight noise-dominant, or none (rim/perc) | Fast closed rolls + open accents | 808 slides (pitch-glide on the kick itself) |
| House      | 909-style punch, 55–60 Hz, 100–200 ms | Clap (909) | Closed on every 8th, open on off-beats | Shakers, rides |
| Boom-bap   | Punchy, mid-tuned, dusty (drive + lowpass) | Fat tone-dominant snare | Closed, swung, sparse | Rimshots, shaker |
| DnB        | Two-kick: sub sine + tight reese-ish punch | Tight snare, 150–250 ms noise | Fast 16th/32nd closed | Ride ghosting, breaks |

### 4.2 Velocity layers & round-robins

- **Velocity layers:** 2–4 sampled/rendered variants per voice (soft/med/hard), switched by
  lovel/hivel-style ranges. For synthesized voices, map velocity to decay time, drive, and
  pitch-env depth rather than just volume.
- **Round-robins:** 2–4 variations per voice that alternate per hit so repeated 16ths don't sound
  machine-gunned. For synthesized voices: micro-randomize decay (±5–10%), starting phase, and
  transient level per trigger.
- Keep velocity→parameter curves in kit data, not baked into voices, so kits stay editable.

### 4.3 Choke groups

Assign voices a choke group ID; a new hit in the same group kills (with a fast ~5–10 ms fade,
never an instantaneous cut — that clicks) any voice still sounding in that group.

| Group    | Members                          |
|----------|----------------------------------|
| hats     | closed hat, open hat, pedal hat  |
| cymbals  | crash, ride (optional: ride-bell chokes ride) |
| toms     | sometimes shared with kick       |

### 4.4 Output routing

Expose per-voice (or per-choke-group) routing to: master, a drum-bus, or individual DAW outputs.
Standard split for mixing: kick / snare+clap / hats+cymbals / toms+perc. Give every voice its own
volume + pan inside the kit, pre-routing, so the kit is mixable without the DAW.

---

## 5. Groove

### 5.1 Swing

Swing delays every 2nd of a pair (8th-note swing delays the 2nd 8th; 16th-note swing delays the
2nd 16th). Implement as per-step delay: with `swing=n` (0–100% of the pair's duration), odd
positions stay, even positions shift by `n/2 * step_duration`.

| Feel              | Swing amount | Placement | Notes                          |
|-------------------|--------------|-----------|--------------------------------|
| Straight          | 0%           | —         | House, trap, pop               |
| Light swing       | 50–54%       | 16ths     | Modern boom-bap, lo-fi         |
| Classic MPC       | 54–58%       | 16ths     | The "golden" hip-hop range     |
| Heavy shuffle     | 60–66%       | 8ths      | Blues, shuffle, some garage    |
| DnB broken feel   | 0% swing + micro-timing instead | — | See §5.3                  |

(50% = no swing by the MPC convention; the MPC's 50–75% maps to 0–66.7% of pair duration.)

### 5.2 Velocity humanization

| Style        | Velocity range on repeated hits | Accent pattern        |
|--------------|--------------------------------|-----------------------|
| Trap hats    | 60–90 base, rolls up to 110–127 | Downbeat accents     |
| House        | 90–110, ±5 random              | Every 4th beat        |
| Boom-bap     | 70–100, ±10 random             | 2-and-4 on snare      |
| DnB          | 80–110, ±8 random              | Snare accents, ghost hats |

### 5.3 Micro-timing

- Per-step nudge in ±1–15 ms. Push (ahead of the grid, −2 to −8 ms) = urgency/drive;
  pull (behind, +2 to +10 ms) = laid-back.
- Common feel presets: snare +3 to +5 ms behind grid (backbeat pocket); hats −2 to −4 ms
  (on top of the beat); kick on-grid.
- DnB and modern trap often use micro-timing instead of swing entirely.
- Apply humanization as a non-destructive offset layer over the pattern, never baked in.

### 5.4 Ghost notes

Low-velocity (roughly 1–30) unaccented hits on the snare, filling between main hits. They carry
groove more than audibility — mix them 15–25 dB under the accented hits. Boom-bap and DnB rely
on them; trap mostly replaces them with hat rolls.

---

## 6. Step-sequencer design (for builders)

### 6.1 Pattern data model

Core model: **pattern → lanes → steps**.

```
Pattern
  ├── length: 16 | 32 | 64 steps          (step = 16th note by default)
  ├── lanes[]                              (one per voice)
  │     ├── voice_id
  │     ├── steps[length]
  │     │     ├── on: bool
  │     │     ├── velocity: 0–127
  │     │     ├── prob: 0–100%             (trigger probability)
  │     │     ├── roll: n repeats          (n-tuple / roll)
  │     │     ├── ratchet: n subdivisions  (n hits within the step)
  │     │     ├── nudge: ±ms               (micro-timing)
  │     │     └── choke/flags
  │     └── mute/solo, output route
  └── swing: % + placement (8th/16th)
```

Song level: **chain** = ordered list of patterns with repeats (`intro[1], A[4], B[4], A[4]…`),
or a song-mode grid (pattern per section). Keep chains as data, not baked into patterns.

### 6.2 Probability / roll / repeat (modern trap toolkit)

- **Probability (prob):** each trigger fires with p%. Randomize per pattern pass; seed it if you
  want reproducible renders.
- **Roll:** step triggers n times, evenly spaced within the step's duration (16th step + roll 4
  = 64th-note burst). Trap hat staple: roll values 2, 3, 4 with velocity ramps up or down.
- **Ratchet:** like roll but with fixed per-hit decay (Moroder-style machine-gun) — same data field
  as roll for most implementations; distinguish only if you also vary decay per ratchet hit.
- **Fill generator:** a per-pattern fill lane or "every N bars, substitute fill pattern" rule.

### 6.3 UI patterns worth stealing (x0x workflow)

- 16 (or 32) step buttons in a row per lane; steps double as toggles; shift+click for velocity
  cycling, right-click for step menu (prob/roll/nudge).
- **Step pages** (1–4, ×16 steps) with a page indicator; pattern select as a bank of 4–16
  pattern buttons with copy/paste/clear per pattern.
- **Per-step accent** (velocity up) as a second-row button under each step (classic TR-808).
- **Solo/mute per lane** reachable in one click; choke groups visualized by lane grouping.
- **Swing knob global to the pattern**, with an 8th/16th placement toggle.
- **Scale/length per pattern** (16 vs 32 steps), not global — fills want 16 while the main
  groove runs 64.
- Master transport: tap tempo, and per-pattern tempo offsets stored in the chain for song mode.

---

Cross-refs: voice DSP implementation details → plugin-development.md; persisting kits and
patterns → preset-formats.md.
