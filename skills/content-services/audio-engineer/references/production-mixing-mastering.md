# Production, Mixing & Mastering

Signal-flow and processing reference for production advice with numbers. Complements → see music-theory-for-production.md for the pitch/arrangement side; → see sound-design-recipes.md for patch-level choices. The running principle: **most mix problems are arrangement problems** — fix upstream before processing.

---

## 1. Signal Flow & Gain Staging

### dBFS and headroom

Digital full scale = 0 dBFS (absolute ceiling). Conventions:

| Point in chain | Target level | Why |
|----------------|--------------|-----|
| Individual tracks, average | −18 to −12 dBFS | Leaves room for summing; plugins model analog sweet spots near here |
| Individual tracks, peaks | ≤ −6 dBFS | Prevents bus clipping when layers stack |
| Mix bus (stereo out), average | −18 to −14 dBFS | Plugin headroom |
| Mix bus, peak headroom before master | ≥ −6 dBFS | Room for mastering limiter to work (6–10 dB is ideal) |
| Master output (after limiting) | −1.0 dBTP (−1.5 to −1.0 dBTP for lossy destinations) | See §9 |

A track averaging −6 dBFS with peaks at −1 is **not louder or better** — it just has nowhere left to go. Loudness is decided at mastering (§9), not by pushing faders up.

### Where distortion actually comes from

- **Clipping** (hard): signal exceeds 0 dBFS at a digital point — converter, bus, or plugin input. Sounds like crackle/breakup.
- **Plugin overs**: many plugins emulate analog and distort on hot input even below 0 dBFS. If a compressor/clipper "sounds different at two gain levels", it's this — gain-match the output when A/Bing.
- **Intersample peaks (ISPs)**: reconstruction between samples can exceed 0 dBFS even when the file itself never clips — dense, brick-limited masters are prone. Fix: true-peak limiting to −1 dBTP, never just sample-peak 0.0.
- Intended saturation (tape/tube/drive) is a sound-design choice, distinct from all of the above. → see sound-design-recipes.md.

### Gain-staging recipe

1. Set each track's fader so its average sits around −18 to −12 dBFS *before* inserting plugins.
2. After any plugin chain, re-trim output so the chain is roughly unity gain (level-matched).
3. Sum groups into buses (§7); keep the stereo mix bus peaking ≤ −6 dBFS.
4. Never use the master fader to "make it louder" — that's mastering's job.

---

## 2. Arrangement-First Diagnosis

Before any EQ/compression advice, run this checklist. The verdict pattern is always: **fix upstream (arrangement/sound choice) → then sound selection → then processing.**

| Symptom | Upstream check | Verdict pattern |
|---------|----------------|-----------------|
| Muddy low-mids | 3+ melodic layers below MIDI 60? Chords too close to bass? (→ see music-theory-for-production.md §7) | Re-voice/transpose before EQ |
| Sub is weak | Two notes stacked in sub, or sub layer + bass layer both below 80 Hz | Monophonic sub; split layers |
| Kick and bass fight | Same fundamental zone, no arrangement space | Sidechain or EQ carve (§4) — but first try ducking the bass note rhythm off the kick |
| Mix sounds small/thin | Layer count too low in mids; leads in wrong octave | Add a mid-register layer before boosting EQ |
| Everything loud but nothing pops | Too many elements playing at once | Mute half the layers in the drop — density comes from arrangement, not compression |
| Vocals buried | Melody/instruments occupy 1–4 kHz region | Re-slot instruments (§4) before vocal EQ surgery |
| Loops sound fatiguing | Same 8 bars full-density throughout | Automate layer count, not just volume |

Layer-count rule of thumb per section: intro 3–5 elements, verse 5–8, chorus/drop 8–12, breakdown 2–4. Beyond ~12 simultaneous significant elements, masking is structural and no mix fixes it.

---

## 3. Frequency Map & Problem Sounds

| Band | Range | What lives there | Problem sounds when wrong |
|------|-------|------------------|---------------------------|
| Sub | 20–60 Hz | 808 tails, sub bass, kick rumble | "Rumble", inaudible on small speakers, wasted headroom |
| Bass | 60–120 Hz | Bass fundamentals, kick punch | "Muddy" low end; kick disappears |
| Low-mids | 120–350 Hz | Chord body, warmth, snare body | **"Mud"** (~200–350 Hz), "boxy" (~250–500) |
| Mids | 350 Hz–2 kHz | Melody identity, vocal body, guitar | **"Boxy/honky"** (~400–800), "veiled" (~1–2k) |
| High-mids | 2–6 kHz | Snare crack, vocal intelligibility, attack transients | **"Harsh"** (~2–4 kHz), "piercing" (~3–5 kHz) |
| Highs | 6–20 kHz | Cymbals, air, sibilance, sparkle | **"Sizzly/harsh sibilance"** (~6–9 kHz vocals), "dull" when missing |

Diagnosis shorthand: client says "muffled" → energy missing above 5 kHz or excess 200–500 Hz. "Harsh" → excess 2–5 kHz. "Muddy" → excess 150–350 Hz. "Thin" → missing 100–250 Hz. "Small" → missing sub AND 3–6 kHz together.

---

## 4. EQ Strategy

### Subtractive-first

Cut problem bands before boosting anything. Boosting adds energy, eats headroom, and raises noise; cuts create contrast that makes the target element *seem* louder. A typical corrective move: **cut 2–6 dB, Q 2–4, at the identified band** (§3), versus a typical sweetening boost: **+1–3 dB, Q 0.7–1.5**.

### Kick/bass relationship

The standard electronic-music problem. Options, in order of preference:

1. **Arrangement**: kick and bass note rarely overlap (bass rests on kick hits). Free and best.
2. **Sidechain compression on bass** (triggered by kick): fastest reliable fix — values in §5.
3. **EQ carving**: HPF bass at ~30 Hz; cut bass 2–4 dB where kick's fundamental sits; cut kick 2–3 dB where bass fundamental sits (e.g. kick 60 Hz ↔ bass 100 Hz — slot them apart). Use narrow-ish Q (2–4) on cuts.
4. Both 2 and 3 together for heavy genres.

### Shelf vs peak choice

| Move | Tool | Typical values |
|------|------|----------------|
| Fix a specific resonance | Peak (bell) | Q 3–8, −2 to −10 dB |
| General warmth/air | Shelf | ±1–3 dB, below 150 Hz or above 8 kHz |
| Mud cleanup on a bus | Peak or low-shelf cut | −2 to −4 dB around 200–300 Hz, Q ~1.5 |
| High-pass non-bass instruments | HPF | 80–120 Hz for pads/keys; 200–500 Hz for hats/FX; 18 dB/oct |

### Q musicality

- **Narrow cuts, broad boosts**: surgical Q (4–10) for removing resonances; musical Q (0.7–1.5) for tonal shaping. A narrow boost always sounds ringy/artificial.

---

## 5. Dynamics

### Compressor parameter guide

| Use | Ratio | Attack | Release | Notes |
|-----|-------|--------|---------|-------|
| Punch up a kick (peak control) | 4:1 | 10–30 ms | 50–150 ms | Fast attack kills punch — 10–30 ms lets the transient through, then clamps the body |
| Snare smack | 4:1–8:1 | 5–15 ms | 80–200 ms | Pair with EQ, not instead of it |
| Vocal leveling | 2:1–4:1 | 10–30 ms | auto or 100–300 ms | 2–4 dB gain reduction; often two compressors in series doing 2 dB each |
| Bus glue | 1.5:1–2:1 | 30 ms | 0.3–0.5 s (or ~2× tempo-synced) | 1–2 dB reduction on mix bus / drum bus |
| Parallel/NY drum smash (on the parallel path) | 8:1–20:1 | fast | fast | Blend 20–50% under the dry bus — see §7 |
| Sidechain pump (EDM, obvious) | 4:1–10:1 | <1 ms | 100–300 ms | 6–12 dB reduction; release timed to groove (release ≈ gap until next kick) |
| Sidechain duck (subtle glue) | 2:1–4:1 | 1–5 ms | 150–400 ms | 2–4 dB reduction; audible as "tightness", not pumping |

Attack/release intuition: **attack = how much transient survives** (slow attack → punchy); **release = how fast the compressor "breathes back"** (release matched to tempo = pump in time; too-fast release on bass = distortion).

### Serial compression

Two compressors doing 3 dB each sound smoother than one doing 6 dB. Standard on vocals (1176-style fast into LA-2A-style slow) and on heavy buses. Default advice for anything needing >4 dB reduction.

### Limiting vs clipping

- **Limiter**: transparent ceiling control; slow-ish movement of many dB = pumping. Good for final ceiling, gentle peak reduction (1–3 dB).
- **Clipping**: shaves peaks hard; transparent for short transients (kick/snare peaks) even at several dB, *before* the limiter — a common modern chain: clipper (2–4 dB on peaks) → limiter (1–2 dB ceiling work).
- Rule: **clip transients, limit sustain.**

### Multiband dynamics — when needed

Only when one band misbehaves while others are fine (e.g. bass jumps in level only below 120 Hz; vocal sibilance). Otherwise it's complexity without benefit. De-esser on vocals is the everyday exception (band ~5–8 kHz, 3–6 dB reduction on sibilants).

---

## 6. Space (Reverb & Delay)

### Reverb types & starting times

| Source | Type | Size | Decay | Pre-delay |
|--------|------|------|-------|-----------|
| Lead vocal | Plate | medium | 1.2–2.0 s | 20–40 ms |
| Snare | Room or plate | small–medium | 0.8–1.5 s | 10–20 ms |
| Drum bus (subtle glue) | Room | small | 0.5–1.0 s | 5–10 ms |
| Pads / chord bed | Hall | large | 2.5–4 s | 20–30 ms |
| Lead synth (large genre) | Hall | large | 2–3 s | 30–50 ms |
| Vocal throw / FX | Cathedral | huge | 4–8 s | 40–80 ms |
| Dry/punchy genres (techno kick, trap 808) | none | — | — | — |

**Pre-delay is the clarity lever**: 20–40 ms on vocals separates the dry voice from the wash, so reverb adds depth without burying the words. Rule: bigger reverb = longer pre-delay.

### Delay as width

- **Haas/mono-compat width**: duplicate a mono source, delay one copy 10–30 ms, pan hard L/R. Instant width; check in mono — comb filtering if too long (>~25 ms reads as an echo, not width).
- **Tempo-synced delay throws**: 1/8 or 1/8-dotted on vocals/leads; automate feedback up at phrase ends.
- **Stereo delay (ping-pong)**: widens mono synths; keep feedback ≤ 40% to avoid clutter.

### Mono compatibility & width strategy

- Check the mix **in mono** at every stage. If an element vanishes or thins in mono → phase cancellation (often from double-miking, layer detune, or Haas tricks). Fix by nudging timing or mono-ing the low end.
- **Keep everything below ~120 Hz mono** (sub + kick + bass fundamental). Stereo bass = phase roulette across systems.
- **Mid/Side concept**: a stereo signal = Mid (center sum) + Side (L−R difference). Widening = boosting Side (EQ shelf on side above 2 kHz is a common +1–3 dB move); narrowing = boosting Mid. Any M/S EQ move on the sides can break mono — always re-check.
- Practical widths: kick/sub/snare/vocal/lead = center or near-center; pads, reverbs, delays, arps = wide.

---

## 7. Bus Architecture

### Typical electronic-track grouping

| Bus | Contents | Typical processing |
|-----|----------|--------------------|
| Drum bus | Kick, snare, hats, percussion | Clip peaks, glue comp (§5), subtle room reverb |
| Bass bus | Sub + mid-bass layers | Sidechain (from kick), mono below 120 Hz, saturator for audibility on small speakers |
| Music/synth bus | Pads, chords, arps | Glue comp light, EQ slotting |
| Vocal bus (if any) | Lead + background vocals | Serial compression, de-esser, plate send |
| FX bus | Risers, impacts, sweeps | Wide, mostly no compression |
| Mix bus | All of the above | See §9 chain |

### Parallel processing (NY compression)

Duplicate the drum bus (or a send), crush the duplicate (8:1–20:1, fast attack/release, 6–12 dB reduction), blend it **under** the dry bus at −10 to −20 dB relative. Effect: density and sustain without losing transients. Same trick works on vocals (blend ~−15 dB) and bass.

### Sends vs inserts

- **Insert** (inline on the track): processing that affects the whole signal — EQ, compression, saturation, pitch correction.
- **Send** (shared bus): effects that *add* to the signal — reverbs, delays. One reverb can serve many tracks (consistent space + CPU). Put an EQ on the reverb return: HPF at 200–400 Hz (mud), LPF at 8–10 kHz (wash) so the reverb stays out of the way.
- Gray area: heavy character effects (big distortion, radical filters) can go either way — send if you want to blend dry+wet with parallel control.

---

## 8. Referencing

A/B against a commercial track in the same genre — the single highest-leverage mixing habit.

### How to A/B correctly

1. **Level-match**: align the reference to your mix within ±0.5 dB (measure RMS or LUFS). Louder always sounds "better" — unmatched comparisons are worthless.
2. Compare on the same output chain; solo-swap quickly (every 10–20 s); ears normalize within a minute.
3. Compare on at least two systems (monitors + headphones, or phone speaker for the sub check).

### What to compare

| Dimension | Question |
|-----------|----------|
| Spectral balance | Is my low end louder/quieter relative to mids? Highs duller? (Spectrum analyzer overlay helps; ears decide) |
| Loudness & density | Does mine feel as compressed/dense as the genre norm at matched level? |
| Element balance | Kick vs bass vs vocal levels — rank each pair against the reference |
| Stereo width | Are my pads/delays wider or narrower? |
| Sub character | Does the sub translate on a phone speaker? (Reference should too) |

Tool-free approximations: phone-speaker test for sub translation; mono-fold check (sum to mono) for phase; "can I hum the bassline" test for bass audibility; "do the vocals stay intelligible at low volume" test for mid balance.

---

## 9. Mastering

### Loudness units

- **LUFS integrated**: average loudness over the whole track — the streaming-normalization number.
- **LUFS short-term**: 3-second window — watch this during the loudest section (drops should sit near the integrated value or 1–2 LU above).
- **True peak (dBTP)**: inter-sample-aware ceiling. Target **−1.0 dBTP**; leave more headroom — **−1.5 to −1.0 dBTP** — if the master will be lossy-encoded (AAC/MP3 inter-sample overshoot).

### Destination targets

| Destination | Integrated LUFS | True peak | Notes |
|-------------|-----------------|-----------|-------|
| Streaming (Spotify/Apple/YouTube) | −14 to −9 LUFS master; platform normalizes to ≈ −14 | −1.0 dBTP | Louder masters get turned down; quieter ones just play quiet — going much past −9 buys nothing |
| Club / DJ play | −8 to −6 LUFS | −0.3 to −1.0 dBTP | Loudness expected; systems are big |
| CD / physical | −9 to −7 LUFS typical (genre) | ≤ 0 dBTP | |
| Film / broadcast | −23 to −16 LUFS (spec varies) | per spec | Follow the deliverable spec exactly |

Practical default for electronic release: master to **−8 to −7 LUFS integrated, −1.0 dBTP** — loud enough for club/streaming contexts, still dynamic.

### Standard mastering chain (starting settings)

1. **Corrective EQ** (linear-phase or clean): narrow cuts at problem resonances (−1 to −3 dB, Q 3–6); broad tonal tilt if needed (±1 dB shelves).
2. **Glue compressor**: 1.5–2:1, attack ~30 ms, release auto/~0.3 s, 1–2 dB gain reduction.
3. **Limiter**: ceiling −1.0 dBTP; raise input until integrated hits target; 2–4 dB of limiting on the loudest peaks is normal — beyond ~6 dB of constant limiting, the mix is too loud going in.
4. Optional: clipper before limiter for transient-heavy genres (§5).

### When mastering can't fix it — send it back to the mix

Return to mixing (or arrangement) when:

- Limiting needs >6 dB of gain reduction to hit target → mix lacks density/balance; master is being asked to compress the whole song instead of its peaks.
- One element (vocal, snare, sub) is the wrong level → that's a fader decision, not a mastering EQ decision.
- Mud/boxiness is structural (§2 checklist fails) → fix arrangement/track EQ.
- Stereo issues (phasey, collapses in mono) → fix at the source.
- The song doesn't work at −14 LUFS but only "works" cranked → arrangement dynamics need restructuring.

Rule: **mastering polishes a good mix; it cannot rearrange one.**

---

## 10. Production Checklists

### Pre-mix checklist

- [ ] Gain-staged: tracks average −18 to −12 dBFS; mix bus peaks ≤ −6 dBFS.
- [ ] Arrangement check (§2): layer counts per section sane; no register clashes (→ see music-theory-for-production.md §7).
- [ ] Sub monophonic; nothing but sub+kick below ~60 Hz.
- [ ] Low end (≤120 Hz) is mono.
- [ ] Kick/bass relationship decided (arrangement, sidechain, or carve).
- [ ] Groups assigned to buses (§7); reverb/delay on sends, not inserts.
- [ ] Reference track loaded and level-matched.
- [ ] Mix tested in mono.

### Pre-master checklist

- [ ] Mix bus peaks between −6 and −3 dBFS, average ~−14 dBFS.
- [ ] No limiter/maximizer left on the mix bus from mixing.
- [ ] Reference A/B done level-matched (§8).
- [ ] Mono check passed; ISP risk considered (heavy limiting planned → −1 dBTP).
- [ ] Destination target chosen (§9 table) before limiting — the LUFS goal drives the whole chain.
- [ ] At least one phone-speaker / small-speaker listen.

---

## Cross-references

- Pitch, register planning, sub-bass octave discipline → see music-theory-for-production.md
- Sound/patch-level decisions (saturation, synthesis choices) → see sound-design-recipes.md
