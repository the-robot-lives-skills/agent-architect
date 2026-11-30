# DSP Fundamentals for Sound Design

Math and theory reference for the `audio-engineer` skill. Companion implementation guide: `→ see plugin-development.md`.

## Digital Audio Basics

| Concept | Definition | Typical values |
|---|---|---|
| Sample rate (fs) | Samples per second per channel | 44100, 48000 (consumer/pro), 88200/96000 (hi-res), 192000 (mix/master) |
| Block size | Samples processed per `processBlock` callback | 32–4096; 128/256/512 common; 64 typical low-latency session |
| Nyquist frequency | fs/2, highest representable frequency | 22050 Hz @ 44.1k, 24000 Hz @ 48k |
| Bit depth | Quantization of each sample | 16-bit (≈96 dB SNR), 24-bit (≈144 dB), float32 (~1528 dB theoretical; effectively unlimited for practical purposes) |

- Internally compute in `float` (or `double` for filter coefficients/critical filters) even if I/O is 24-bit int. Hosts almost always exchange float32 buffers.
- One sample @ 44.1 kHz = 22.68 µs; @ 48 kHz = 20.83 µs. A 512-sample block @ 48 kHz = 10.67 ms — your entire compute budget per callback.

### Aliasing and anti-aliasing

Any generated or generated-by-nonlinearity component above fs/2 folds back: a 30 kHz partial at fs 44.1k reflects to 44100 − 30000 = 14100 Hz, an inharmonic metallic artifact. Strategies:

| Strategy | How | Cost | Used for |
|---|---|---|---|
| Band-limited oscillators | Precompute spectra-limited waves per octave (additive, wavetable per-zone) | Memory + lookup | Synth oscillators |
| PolyBLEP | Correct the step discontinuity of a naive waveform by subtracting a band-limited step function evaluated over ±1 sample | ~a few ops/sample | Cheap analog-style oscs |
| BLIT / minBLEP | Integrate band-limited impulse trains | Moderate | Additive-sounding saw/pulse |
| Oversampling | Upsample N× (2/4/8), process, downsample with anti-alias filters | ~N× + filters | Waveshaping, clipping, compression nonlinearities |
| Allpass / one-pole pre-filtering | Remove HF before nonlinearity | Cheap, lossy | Crude but effective on bright sources |

Rule of thumb: hard clipping a full-scale 1 kHz saw at 44.1 kHz without oversampling produces aliased components at −30…−40 dB — audible on sustained notes. 4× oversampling with a linear-phase or steep IIR anti-alias filter typically drops aliases below −80 dB.

### Denormals

Floats near zero (|x| < ~1.18e-38) trigger microcoded handling: 10–100× slower arithmetic. Feedback delays, reverbs, and exponential envelopes decay into denormal range and cause CPU spikes on note-off.

Fixes:

- Flush-to-zero / denormals-are-zero CPU flags (`_MM_SET_FLUSH_ZERO_MODE` + `_MM_SET_DENORMALS_ZERO_MODE` on x86 SSE; aarch64 flushes by default via FPCR but verify per platform).
- Add a tiny DC offset (±1e-15 … 1e-20) into feedback paths and filter states — inaudible (≈ −300 dB) and portable.
- Null out states when |x| < 1e-15 explicitly in per-sample loops.

### Parameter smoothing

Jumping a filter cutoff or gain parameter per block produces clicks (discontinuity) and zipper noise.

- Per-block smoothing: recompute coefficients once per block; fine for slowly-moving params, audible stepping for fast moves at large block sizes.
- Per-sample one-pole smoother toward target `t`:

```
g = 1 − exp(−1 / (τ · fs))     # τ = smoothing time constant in seconds
y += g · (t − y)               # per sample
```

  | τ | g @ 48 kHz | Character |
  |---|---|---|
  | 5 ms | 0.00415 | click-free param jumps |
  | 20 ms | 0.00104 | gain rides |
  | 50 ms | 0.000417 | filter sweeps |

- Typical values: gain/volume 5–20 ms, filter cutoff 10–50 ms, pitch 5–15 ms (unless glide is the feature — see Portamento).
- Alternative: linear ramp over the block (`begin = end` at N samples) — JUCE `SmoothedValue` does linear or "skewed" ramps; exact class behavior: verify in the JUCE API docs for your version.

### Latency and the audio thread

- Plugin latency = samples you declare (e.g., lookahead compressor, linear-phase EQ, FFT overlap) — hosts compensate PDC (plugin delay compensation). Must be constant and declared before/at prepare; some hosts don't handle mid-session changes.
- Block size can change any time (device change). Re-prepare on `prepareToPlay` with the new size; never assume a fixed block.
- **Allocation-free audio thread rules**: no `malloc`/`new`, no locks (no `std::mutex`, no `std::shared_ptr` copies with atomic refcounts), no file/network I/O, no logging, no `printf`, no non-deterministic syscalls, no `std::vector::push_back` growth. Preallocate in `prepareToPlay`. If data must arrive from another thread, use a lock-free FIFO / SPSC ring buffer or atomics (seq-cst or acquire/release pairs).

## Oscillators

### Waveform spectra

| Wave | Harmonic amplitudes | Slope | Timbre |
|---|---|---|---|
| Saw | All harmonics n, amplitude ∝ 1/n | −6 dB/oct | Bright, brassy, string-pad bed |
| Square | Odd n only, ∝ 1/n | −6 dB/oct (odd only) | Hollow, reedy, clarinet-like |
| Triangle | Odd n only, ∝ 1/n² | −12 dB/oct | Soft, flute-like |
| Pulse (duty d) | All n, ∝ |sin(π·n·d)|/n; nulls at n = k/d | duty-dependent | Nasal at 25%; PWM at 50±ε gives chorus-y motion |
| Sine | Fundamental only | — | Pure tone, sub bass, FM carrier |

Two detuned saws beating at ~1–3 Hz per pair; 7-voice unison detuned ±10–30 cents gives the supersaw width.

### Naive vs band-limited

- Naive (phase accumulate `phase += freq·T; wrap; lookup`) has an instant step at wrap → spectrum is 1/f-squared rolloff plus aliasing from the discontinuity. Fine for LFOs and sub-audio; audible aliasing for pitched audio above ~2–3 octaves below Nyquist.
- PolyBLEP residual: for each discontinuity at fractional position `dt` from the sample, subtract `poly_blep(dt)·amp` where the 2-point polynomial is (order-2, from Välimäki & Huovilainen 2007):

```
poly_blep(t):  t<t0 ? 2t − t² − t ... (use published form; conceptually the integral of a band-limited pulse spread over 2 samples)
```

  Implementation detail (exact polynomial coefficients): copy from a canonical open-source implementation (e.g., the PolyBLEP paper or a permissively-licensed synth) rather than reconstructing — the exact residual differs for step (saw/square) vs the ±1 wrap.

### Wavetable synthesis

1. Store one cycle of each waveform as an array (2048–16384 samples typical; 2^n makes masking-based wrap cheap).
2. **Mip the table**: build octave-shifted copies with progressively fewer high harmonics (each copy band-limited to fit below Nyquist for its zone's max playback rate) — prevents aliasing exactly like texture mipmaps.
3. Table selection: `zone = floor(log2(freq / f0))`; crossfade between adjacent zones over ~0.5–1 octave to avoid timbral steps.
4. Interpolation: linear is acceptable for bass; 4-point cubic / Catmull-Rom or 3rd-order Lagrange for high notes. Cost: linear 2 reads, cubic 4 reads + FMA.
5. Wavetable position morph (2D tables: `table[x][morph]`) crossfades spectra — classic Wavestation/vector approach.
6. Frame size math: a 2048-sample table played at note freq f uses table increment `f·2048/fs` per sample. At f = fs/2 the increment is 1024 — already violating point-sampling; that's why zones band-limit before that.

### Sine oscillators

- Direct `sin(phase)` is ~10–50× the cost of a table lookup; per-sample incremental rotation `x' = a·x − b·y; y' = b·x + a·y` (coupled form / magic circle) drifts in amplitude and needs periodic renormalization.
- For banks of sines (additive, drawbar organ): use a shared phase accumulator + polynomial approximation (e.g., 4th-order Bhaskara-style or the standard `sin` intrinsic with -ffast-math disabled to keep determinism) or a 4096-entry table + cubic interpolation (THD ≈ −96 dB, below 16-bit floor).

## Filters

### One-pole (first-order)

```
LP: y += a · (x − y);           a = 1 − exp(−2π·fc/fs)   (≈ 2π·fc/fs for fc << fs)
HP: hp = x − lp(x);             (input minus one-pole lowpass)
```

- −6 dB/oct slope forever. `a` from the exponential form is accurate across the range; the linear form overestimates cutoff above ~fs/10.
- Musical uses: tone shaping (one-pole on noise), damping in feedback delay loops, smoothing/modulation conditioning.

### Biquad (RBJ cookbook)

Second-order sections; the standard Robert Bristow-Johnson "Audio EQ Cookbook" formulas. Precompute for each type with ω0 = 2π·f0/fs, α (per type):

```
α (peaking/notch-type uses Q):  α = sin(ω0)/(2Q)
α (shelf):                      α = sin(ω0)/2 · sqrt( (A + 1/A)·(1/S − 1) + 2 ),  A = 10^(dBgain/40)
```

LPF: `b0 = (1−cosω0)/2, b1 = 1−cosω0, b2 = b0; a0 = 1+α, a1 = −2cosω0, a2 = 1−α`
HPF: `b0 = (1+cosω0)/2, b1 = −(1+cosω0), b2 = b0; a0 = 1+α, a1 = −2cosω0, a2 = 1−α`
BPF (constant 0 dB peak): `b0 = α, b1 = 0, b2 = −α; a0 = 1+α, a1 = −2cosω0, a2 = 1−α`
Notch: `b0 = 1, b1 = −2cosω0, b2 = 1; a0 = 1+α, a1 = −2cosω0, a2 = 1−α`
Peaking (gain G dB, A = 10^(G/40)): `b0 = 1+αA, b1 = −2cosω0, b2 = 1−αA; a0 = 1+α/A, a1 = −2cosω0, a2 = 1−α/A`
Low-shelf: `b0 = A((A+1)−(A−1)cosω0+2√A·α), b1 = 2A((A−1)−(A+1)cosω0), b2 = A((A+1)−(A−1)cosω0−2√A·α); a0 = (A+1)+(A−1)cosω0+2√A·α, a1 = −2((A−1)+(A+1)cosω0), a2 = (A+1)+(A−1)cosω0−2√A·α`
High-shelf: mirror the low-shelf signs of the `(A−1)cosω0` terms (see cookbook for the exact listing — copy verbatim, don't re-derive).

Normalize by `a0`. Implement as transposed direct form II (TDF2) for better float behavior:

```
y  = b0n·x + z1
z1 = b1n·x − a1n·y + z2
z2 = b2n·x − a2n·y
```

- Cascade two biquads for 24 dB/oct (e.g., synth LP with two staggered cutoffs for a fatter knee).
- f0 practical ceiling ≈ 0.45·fs before coefficient sensitivity makes float32 unstable; use float64 coefficients above that or for high-Q peak filters.
- Modulate cutoff per sample: recompute coefficients per sample (expensive: ~20 flops + trig) or interpolate two precomputed coefficient sets (linear interp of coeffs over ±½ octave is usually transparent at audio Qs).

### State-variable filter (SVF)

Chamberlin / TPT (topology-preserving transform, Zavalishin) forms. TPT SVF per sample:

```
k  = 2 − 2·cos(ωc)  (or g = tan(π·fc/fs); k = 2g/(1+g) in the accurate form)
v3 = x − ic2;  v1 = (a1·ic1 + a2·v3);  v2 = ic2 + a2·ic1 + a3·v3;   (a1..a3 precomputed from g, k)
lp = v2; bp = v1; hp = x − k·v1 − v2;  ic1 = 2·v1 + ic1_prev-style state update
```

(Exact TPT signal flow: use Zavalishin's "The Art of VA Filter Design" ch. 8 — free PDF, canonical reference; don't re-derive from memory.)

- Simultaneous LP/BP/HP outputs; resonance `k` (or Q = 1/k) independent of cutoff; stable down to DC and up to Nyquist in TPT form.
- Self-oscillation: raw feedback Q > ~0.5·(damping threshold) makes it ring; digital SVFs need an explicit nonlinearity in the loop (tanh on feedback) to bound self-oscillation amplitude — the "acid 303" trick.
- Musical signature: per-sample modulation without zippering, snappy env-followed cutoff, the classic analog-synth sweep.

### Transistor ladder character

The Moog-style 4-pole ladder: cascade 4 one-pole sections + global negative feedback. Digital versions (Zavalishin ZDF ladder, or 8× oversampled naive nodal solution) add per-stage tanh to get drive-dependent cutoff shift and that squelchy resonance. Resonance compensates bass (−3…−12 dB dip around cutoff) — design decision, not a bug.

### Filter-type musical uses

| Type/Use | Where |
|---|---|
| LPF 12/24 dB | Main synth tone control; 24 dB = acid/Pluck focus, 12 dB = softer, buchla-ish |
| HPF | Remove rumble < 30–40 Hz; thin pads in a busy mix |
| BPF | Narrow-band vocal-formant effect, "telephone" at 1–2 kHz Q 4–8 |
| Notch | Kill a specific hum (50/60 Hz + harmonics), feedback frequency in live guitar |
| Peak EQ | Tonal shaping (parametric EQ building block) |
| Shelf | Broad tonal tilt; mix-bus "air" HF shelf +2 dB @ 10 kHz |
| SVF LP + env | Plucks, bass with env-followed cutoff |
| Ladder LP 24 + res | Acid lines; res up to near-oscillation for pitched squeals |
| Comb (delay-based) | Physical modeling (Karplus-Strong), flanging static |

## Envelopes and Modulation

### ADSR

| Segment | Typical range | Shape |
|---|---|---|
| Attack | 1 ms – 2 s (percussive 1–10 ms) | Linear or fast-expo |
| Decay | 20 ms – 1 s | Exponential |
| Sustain | 0–1 level (not time) | Level hold |
| Release | 30 ms – 5 s+ | Exponential |

- **Exponential vs linear**: natural decays (strings, drum heads, RC circuits in analog envs) follow e^(−t/τ) — a straight-line decay sounds "robotic/faded", an exponential one "settles". Use per-segment target-based exponential: move toward target by `1 − exp(−1/(τ·fs))` per sample (same one-pole formula as smoothing).
- Analog-style minimum attack ~1–3 ms; digital can do 0 ms (click: useful for "clicky" Minimoog-bass emulation, actually a feature).
- Multiplicative envelopes: instead of env·VCA, shape env in dB (exponential gain curve) so perceived loudness tracks linearly.
- Retrigger behavior is a design axis: reset-to-zero vs continue-from-current; "legato" modes skip re-attack.

### Curve shapes and LFO rates

| Effect | Rate | Depth (guide) |
|---|---|---|
| Tremolo (amp) | 4–8 Hz | 20–80% depth |
| Vibrato (pitch) | 5–7 Hz | ±10–50 cents |
| Chorus | 0.2–2 Hz per voice | 5–25 ms delay swing |
| Flanger | 0.1–1 Hz | 1–5 ms swing, feedback 50–90% |
| Phaser | 0.1–4 Hz | — |
| Filter wobble (wah) | 0.5–4 Hz | ±1–3 octaves |
| Pan (auto-pan) | 0.1–1 Hz | 50–100% |

- LFO rate vs tempo: sync to host BPM if available (e.g., quarter = 1.0 Hz @ 60 BPM). Keep LFO phase-continuous across rate changes (ramp phase increment, never snap phase).
- Random/S&H LFOs: sample-and-hold at rate, with slew (one-pole) for "random smooth".
- Modulation matrix: sources {LFO1..n, env1..m, note velocity, aftertouch/poly-pressure, MIDI CC, pitch} × destinations {cutoff, pitch, amp, pan, FX params, mod-wheel-weighted amounts}. Implement as per-voice modulation bus (mono mod sources apply to all voices, per-voice sources computed per voice).

### FM / PM (Chowning)

- Chowning 1973: carrier freq fc, modulator fm; spectrum components at |fc ± n·fm| with amplitude given by Bessel functions J_n(β) where β = modulation index (peak phase/freq deviation ratio).
- Simple integer ratios stay harmonic: fc:fm = 1:1 → saw-ish; 1:2 → square/clarinet-ish (odd harmonics); 1:3, 1:4 bell-ish partials at higher indices; inharmonic ratios (1:1.41, 1:√2) for metallic/bell.
- Index β controls brightness; β sweeps (via envelope on mod depth) give brass-style evolving tones. β from 0 (pure sine) → ~7+ (very bright, near-noise for high β).
- **PM preferred in digital**: with phase modulation `sin(φ + β·sin(φ_m))` the spectrum is exactly Chowning's when fm is fixed, and — crucially — pitch stays exact when the modulator envelope changes, and no amplitude-dependent DC drift. FM (modulating the frequency increment) requires re-integration and drifts when index changes mid-note. This is why the DX7 is actually PM.
- Feedback operator (op → itself, one-sample delay with gain < ~1.2) produces saw-like rich spectra; too much feedback = noise (can be a feature).
- 2-op (carrier + mod) covers plucks/bells; 6-op algorithms (DX7) = routing graphs of 6 operators; modern practice: a handful of ops + filter + feedback.

### Pitch envelopes

- Pitch env in cents/semitones over time (e.g., kick: +24 st at t=0 → 0 over 40 ms; 808 sub drop: +12 st over 60 ms expo).
- Implement as modulation into the voice's phase increment, not as a separate oscillator: `inc = (f0 · 2^((note+env)·detune)/12) · tableSize/fs`.

## Effects DSP

### Delay

- Circular buffer of N samples; read at fractional position `pos` behind write head. Fractional read via linear interp (colored at HF) or allpass/Hermite (cleaner). 4-point cubic delay interpolation typical for modulated delays.
- Feedback `g` (0–0.99 for stability), optional damping: one-pole LP (fc ~3–8 kHz) + DC-blocker in the loop. Time constant to −60 dB: `t60 = N/fs · ln(1000)/−ln(g) ≈ 6.91·N/(fs·(1−g))` for g near 1.
- Ping-pong: two buffers cross-fed L→R→L.

### Reverb

| Type | Mechanism | Sound | Cost |
|---|---|---|---|
| Schroeder | 4–5 parallel combs + series allpasses (1962 design) | Metallic, lo-fi vintage | Very cheap |
| FDN (feedback delay network) | N delay lines (8–16) in a Hadamard/sign feedback matrix + absorption filters | Smooth, tunable, modern algorithmic standard | Low–medium |
| Freeverb (Schroeder-derived) | 8 combs × 2 channels + 4 allpasses; the classic FOSS verb | 90s soft wash | Very cheap |
| Convolution | FIR from sampled impulse response (FFT overlap-add) | Realistic, exact | High (FFT); IR length 0.5–6 s |
| Dattorro plate | Network of modulated allpasses/delays | Lush plate, industry classic | Medium |

Design guide: wet-only FDN with a few ms pre-delay (10–30 ms) + HF damping (LP in loop, fc ~4–10 kHz) + slight modulation (± few ms on inner delays at 0.1–0.5 Hz) ≈ 90% of "expensive" reverb sound. Early reflections: discrete 5–20 taps in the first 20–80 ms.

### Chorus / flanger

Both = modulated delay. Difference is delay scale:

| Effect | Base delay | Mod depth | Rate | Feedback | Character |
|---|---|---|---|---|---|
| Flanger | 1–5 ms | up to ~5 ms | 0.1–1 Hz | 50–95% (jet sweep) | Comb-filter sweep, metallic |
| Chorus | 15–40 ms | 5–15 ms | 0.2–2 Hz per voice (multi-voice, detuned rates) | ~0 | Thickening, spread |
| Vibrato | any | small | 5–7 Hz | 0 | Pitch wobble only |

Stereo: independent LFO phase (90° offset or randomized) per channel.

### Distortion / waveshaping

| Shaper | Formula (map x ∈ [−1,1]) | Sound |
|---|---|---|
| Hard clip | y = clamp(x, −t, t)/t | Harsh, full square at high drive |
| Soft clip (cubic) | y = x − x³/3 (scaled) | Warm, gradual |
| tanh | y = tanh(g·x)/tanh(g) | Classic tube-ish; g = drive 1–20 |
| Diode-ish | asymmetric pair (different gain for x>0 vs x<0) | Even harmonics, "crunch" |
| Bitcrush | quantize to n levels, y = round(x·n)/n | Lo-fi digital; n = 4–64 |

- Waveshaper with static curve: evaluate via lookup table (e.g., 1024–8192 points, linear interp) — 10× cheaper than `tanh` per sample.
- Aliasing: polynomial/tanh curvature generates harmonics past Nyquist. Oversample 2–8× around the shaper (upsample → shape → AA filter → downsample). 4× + 8th-order anti-alias filter gets most musical drives clean.
- Asymmetry (even harmonics) and pre-emphasis EQ (tilt before clip) are the difference between "fizz" and "amp".

### Compression (dynamics)

Detection: `level_db = 20·log10(|x|)` (peak) or 20·log10(rms). Gain computer, per sample (or per block with smoothing):

```
over = level_db − threshold
gr_db = over > 0 ? over · (1 − 1/ratio) : 0     # static curve
gr_db = soft_knee ? smoothed knee polynomial around threshold : gr_db
out = x · 10^(−gr_db/20)
```

- Attack/release smoothing on the gain-reduction signal (not the audio): attack 0.1–30 ms (transient control), release 20–500 ms (pump or transparent). Program-dependent release: release scales with recent over-threshold duration.
- Knee width (e.g., 6–12 dB): polynomial blend from 1:1 to ratio across the knee band; soft knee = gentle, hard knee = punchy.
- Ratios: 2:1 leveling, 4:1–8:1 compression, 10:1+ limiting (with fast attack + lookahead 1–5 ms for true peak safety).
- Character comes from the detector (RMS vs peak, sidechain HP at 80–150 Hz so bass doesn't pump), timing, and whether the GR signal is smooth or stepped.
- Sidechain: feed a filtered (HP/duck band) copy of the input (or another track) to the detector.

### EQ relation to filters

- A parametric EQ is biquads in series (peaking, shelves, HP/LP). Gain/Q semantics differ across EQs: "Q" may mean bandwidth in octaves (RBJ) or EE-style Q; be explicit.
- Mix-bus convention: cut narrow, boost wide (Q 0.5–1 for broad, 2–6 for surgical cuts).
- Linear-phase EQ (FIR via FFT) for mastering-transparent surgical work at the cost of latency (group delay = filter length / 2) and pre-ringing on transients.

## Gain Structure

- dBFS: 0 dBFS = max representable. Analog "0 VU" ≈ −18 dBFS (EBU) or −20 dBFS (SMPTE) by convention.
- Keep internal headroom: run buses at −12 to −6 dBFS; inter-plugin clipping isn't recoverable downstream of a float pipeline that clamps, though float internal paths don't actually clamp — the DAW bus or output converter does.
- Inter-sample peaks (ISP): reconstruction can overshoot between samples after DAC filtering; a signal at −0.1 dBFS can reconstruct to +0.5 dB true-peak. Mastering limiters target −1 dBTP (lossy-codec safety; some target −2 dBTP for loud streaming targets).
- Clipping in float only happens at output/DAC or explicit clamps — but plugins that model analog nonlinearity will still care about absolute level (drive depends on it).
- Unity-gain default: every plugin should pass signal at default settings (gain-compensate drives, reverbs, etc.).

## Voice Architecture

- Polyphony: N voice objects (DSP state + note assignment), each with own oscillator phase, envelopes, filter states. 16 voices typical for a synth pad; CPU scales with voices × per-voice cost.
- Voice allocation: oldest-note-off first (steal released voices before held), round-robin, lowest-audibility steal. Steal: hard-cut (click), fast fade (5–10 ms), or retrigger legato.
- Note priority (mono modes): last / first / lowest (classic bass).
- Unison: k copies of the oscillator per voice, detuned symmetric ±cents (7-voice supersaw ≈ ±10…±30 cents spread), stereo-spread across the field, optional phase randomize per copy; costs k× osc CPU.
- Glide/portamento: slew the played pitch (one-pole or time-based glide, 20–400 ms). Constant-rate vs constant-time glide differ musically (analog synths = constant rate, i.e., longer glide for bigger intervals).
- Per-voice vs mono state: filter cutoff mod (wheel) usually mono-global applied to all voices; env-triggered mod per voice. Voice-steal click fix: always fade with a micro-envelope before freeing DSP state.
- Voice allocation on the audio thread from a lock-free MIDI queue pushed by `processBlock`'s MIDI buffer — no locks, no allocation (pre-allocated voice pool).

Cross-refs: threading/state rules `→ see plugin-development.md`; full formulas are RBJ cookbook + Zavalishin "The Art of VA Filter Design" (free) + Pirkle "Designing Audio Effect Plugins in C++" — verify any formula you embed against those sources before shipping.
