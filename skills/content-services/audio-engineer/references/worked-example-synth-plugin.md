# Worked Example — Synth Plugin (GlissBass)

End-to-end build of a small mono synth plugin: a tuned sub bass with pitch
glide, drive, and one filter. This example shows the skill's workflow applied
start to finish: spec → framework → skeleton → DSP → parameters → GUI →
validation → follow-ups.

Sibling references: `dsp-fundamentals.md` (math behind every block below),
`plugin-development.md` (nih-plug/JUCE API specifics), `plugin-spec-template.md`
(the filled-in spec table used here).

---

## 1. User request

> "I want a simple sub bass plugin. One note at a time, the pitch slides
> between notes like an 808, a bit of dirt when I push it, and a filter so I
> can tame the click. Sine-based, not a sample player."

## 2. Captured intent

| Question | Answer |
|---|---|
| Role | Mono sub bass for hip-hop / trap / house |
| Performance | Monophonic, pitch glide between notes, note priority = latest |
| Timbre | Pure sine core, adjustable drive, one lowpass |
| Mix context | Sits under a kick; needs clean 40–60 Hz fundamentals |
| Delivery | VST3 + CLAP, macOS + Windows |

## 3. Filled spec (from plugin-spec-template.md)

### Parameter table

| Name | Type | Range | Default | Unit | Automatable | Smoothed | Skew |
|---|---|---|---|---|---|---|---|
| Glide Time | Float | 0–500 ms | 80 ms | ms | yes | yes | log-ish (1/x) |
| Drive | Float | 0–100 % | 20 % | % | yes | yes | linear |
| Cutoff | Float | 30–20000 Hz | 900 Hz | Hz | yes | yes | log |
| Resonance | Float | 0–20 | 2 | Q | yes | yes | linear |
| Filter Env Amount | Float | 0–100 % | 35 % | % | yes | yes | linear |
| Envelope Decay | Float | 20 ms–8 s | 400 ms | s | yes | yes | log |
| Output Level | Float | −60–+6 dB | −6 dB | dB | yes | yes | linear |

Design notes:
- Everything is smoothed because every parameter can be automated mid-note.
- Cutoff is log-scaled (an audio-spectrum parameter); drive is linear because
  it maps to a gain factor.
- No LFO, no polyphony, no presets v1 — out of scope below.

### Voice architecture

```
note on ──► glide (one-pole on freq) ──► sine osc ──► tanh drive ──► SVF lowpass (env-modded) ──► out gain
   │
   └──► amp envelope (attack ~1 ms, exponential decay, release)
```

Mono voice: one oscillator state, glide target updated on each note-on,
note-off triggers release but the voice keeps the last held note for retrigger
glide ("legato" priority: latest note wins, releasing the top note returns to
the one under it).

## 4. Framework choice

**Chosen: Rust + nih-plug + Vizia GUI.**

| Criterion | nih-plug | JUCE |
|---|---|---|
| Build tooling | Cargo, single manifest | CMake + module plumbing |
| Licensing | GPL/MIT dual, no fee | GPL or paid commercial |
| CLAP support | First-class (same code compiles to VST3 + CLAP) | Via clap-juce-extensions wrapper |
| Mono synth boilerplate | Minimal; a raw DSP callback is all you need | Fine, but more scaffolding |
| GUI | Vizia (Rust, declarative) | JUCE Graphics (mature, heavier) |
| Risk | Younger ecosystem; consult `references/plugin-development.md` before trusting any API shape from memory | Battle-tested |

For a 7-parameter mono synth, nih-plug's smaller surface wins. If this grows
into a polyphonic instrument with a sample engine, revisit — JUCE's tooling
(AudioPluginHost,Projucer tooling, DebugAudioDevice) is more mature there.

## 5. Project skeleton

```
glissbass/
├── Cargo.toml
├── bundler.toml          # nih-plug release bundler
└── src/
    ├── lib.rs            # plugin entry, parameters, wrapper
    ├── dsp.rs            # voice: osc, glide, drive, SVF, envelope
    └── gui.rs            # Vizia editor
```

`Cargo.toml` excerpt:

```toml
[package]
name = "glissbass"
version = "0.1.0"
edition = "2021"

[lib]
crate-type = ["cdylib", "lib"]

[dependencies]
nih_plug = { git = "https://github.com/robbert-vdh/nih-plug.git" }
```

`src/lib.rs` skeleton — structure is stable; **exact trait/signature names must
be checked against the nih-plug repo** (see `references/plugin-development.md`
§ "nih-plug checklist"):

```rust
use nih_plug::prelude::*;

#[derive(Params)]
pub struct GlissBassParams {
    /// ms, 0–500. Smoothed.
    #[id = "glide"]
    pub glide: FloatParam,

    #[id = "drive"]
    pub drive: FloatParam,

    /// Hz, log-scaled, 30–20000.
    #[id = "cutoff"]
    pub cutoff: FloatParam,

    #[id = "reso"]
    pub resonance: FloatParam,

    #[id = "env_amt"]
    pub env_amount: FloatParam,

    /// seconds, log-scaled.
    #[id = "decay"]
    pub decay: FloatParam,

    /// dB, -60..+6.
    #[id = "level"]
    pub level: FloatParam,
}

impl Default for GlissBassParams {
    fn default() -> Self {
        Self {
            glide: FloatParam::new("Glide Time", 0.080, FloatRange::Linear { min: 0.0, max: 0.5 })
                .with_unit("ms") /* x1000 in GUI display; see plugin-development.md */,
            drive: FloatParam::new("Drive", 0.20, FloatRange::Linear { min: 0.0, max: 1.0 })
                .with_unit("%"),
            cutoff: FloatParam::new("Cutoff", 900.0, FloatRange::Skewed { min: 30.0, max: 20000.0, factor: 0.25 }),
            resonance: FloatParam::new("Resonance", 2.0, FloatRange::Linear { min: 0.0, max: 20.0 }),
            env_amount: FloatParam::new("Filter Env", 0.35, FloatRange::Linear { min: 0.0, max: 1.0 }),
            decay: FloatParam::new("Decay", 0.4, FloatRange::Skewed { min: 0.02, max: 8.0, factor: 0.3 }),
            level: FloatParam::new("Output", -6.0, FloatRange::Linear { min: -60.0, max: 6.0 })
                .with_unit("dB"),
        }
    }
}

#[derive(Default)]
pub struct GlissBass {
    params: Arc<GlissBassParams>,
    voice: dsp::Voice,
}

impl Clap for GlissBass {} // marker impls; exact set per nih-plug version — verify
impl Vst3 for GlissBass {}

impl Plugin for GlissBass {
    const NAME: &'static str = "GlissBass";
    const VENDOR: &'static str = "Noizu";
    const URL: &'static str = "https://noizu.com";
    const VERSION: &'static str = "0.1.0";

    // Mono synth: stereo output, accept note events.
    const AUDIO_INPUT_LAYOUTS: &'static [AudioIOLayout] = &[AudioIOLayout {
        main_input_channels: NonZeroU32::MIN,
        ..AudioIOLayout::const_default()
    }];

    fn params(&self) -> Arc<dyn Params> { self.params.clone() }

    fn initialize(
        &mut self,
        _audio_io_layout: &AudioIOLayout,
        _buffer_config: &BufferConfig,
        _context: &mut impl InitContext<Self>,
    ) -> bool {
        self.voice.reset();
        true
    }

    fn process(
        &mut self,
        buffer: &mut Buffer,
        _aux: &mut AuxiliaryBuffers,
        context: &mut impl ProcessContext<Self>,
    ) -> ProcessStatus {
        // Per sample-block:
        //   1. drain note events (context.next_event()) into the voice
        //   2. read smoothed parameter values via a Smoother per param
        //   3. run voice.process() sample by sample
        // Full sketch in dsp.rs below. See references/plugin-development.md
        // for the event-loop idiom (NoteEvent::note_on / note_off).
        for (channel_samples, _) in buffer.iter_samples() {
            let out = self.voice.next_sample(&self.params);
            for sample in channel_samples {
                *sample = out;
            }
        }
        ProcessStatus::Normal
    }
}

impl ClapPlugin for GlissBass {
    const CLAP_ID: &'static str = "com.noizu.glissbass";
    const CLAP_FEATURES: &'static [ClapFeature] = &[
        ClapFeature::AudioEffect,
        ClapFeature::Stereo,
        ClapFeature::Instrument,
    ];
}
```

> ⚠ API drift: `Clap`/`Vst3` marker impl names, `AudioIOLayout` fields, and
> param-builder method names have changed across nih-plug versions. Before
> first build, paste the current `crates/nih_plug/examples/gain.rs` into the
> session and mirror it — never trust this file's exact signatures over the
> live repo.

## 6. DSP implementation sketch (`src/dsp.rs`)

One mono voice. All smoothing is per-sample; the math for each block lives in
`references/dsp-fundamentals.md` (glide = one-pole on the frequency ramp,
tanh drive, TPT/state-variable filter, exponential envelope).

```rust
use nih_plug::prelude::Smoother;

pub struct Voice {
    /// Current playback phase in [0, 1).
    phase: f32,
    /// Frequency the glide is currently at (Hz).
    freq: f32,
    /// Frequency glide is heading to (Hz).
    freq_target: f32,
    /// True while a note is held.
    gate: bool,
    /// Amp envelope state in [0, 1].
    env: f32,
    /// SVF state (two band integrators; see dsp-fundamentals.md § SVF).
    s1: f32,
    s2: f32,
    // One Smoother per automatable param; initialized to the param defaults
    // with sensible smoothing times (5–15 ms; cutoff ~50 ms).
    // pub sm_glide: Smoother<f32>, ...
}

impl Voice {
    pub fn reset(&mut self) {
        self.phase = 0.0;
        self.env = 0.0;
        self.s1 = 0.0;
        self.s2 = 0.0;
        self.gate = false;
    }

    pub fn note_on(&mut self, note: u8) {
        self.freq_target = 440.0 * 2f32.powf((note as f32 - 69.0) / 12.0);
        self.gate = true;
    }

    pub fn note_off(&mut self) {
        self.gate = false;
    }

    /// One output sample. `p` carries this sample's smoothed parameter values.
    pub fn next_sample(&mut self, p: &ParamSnapshot) -> f32 {
        // 1. Glide: one-pole toward target.
        //    coefficient from p.glide_ms: g = exp(-1 / (0.001 * glide_ms * sample_rate))
        //    (derive at control rate per block, not per sample — cheaper and
        //     inaudible; see dsp-fundamentals.md § one-pole).
        self.freq = self.freq + (self.freq_target - self.freq) * self.glide_coeff;

        // 2. Sine oscillator, phase accumulator. Wavetable or polyBLEP-free
        //    sine needs no band-limiting.
        let out_osc = (self.phase * std::f32::consts::TAU).sin();
        self.phase = (self.phase + self.freq / self.sample_rate).fract();

        // 3. Drive: normalize by current amplitude, then tanh.
        //    drive 0..1 maps to pre-gain 1..=10 and post-compensation 1/sqrt(pre).
        let pre = 1.0 + 9.0 * p.drive;
        let out_drive = (out_osc * pre).tanh() / pre.sqrt();

        // 4. SVF lowpass with envelope modulation.
        //    fc = p.cutoff * 2^(env_amount * env * octaves)  (octaves ≈ 2–3 fixed)
        //    Standard TPT SVF: g = tan(pi * fc / fs); two-state recursion
        //    (full equations in dsp-fundamentals.md § state variable filter).
        let (lp, _) = self.svf_process(out_drive, fc_modulated, p.resonance);

        // 5. Amp envelope: fast attack (1 ms), exponential decay when gate is
        //    off, exponential release. env *= decay_coeff per sample; coeffs
        //    derived from p.decay and a fixed release (~80 ms).
        self.env = if self.gate {
            (self.env + self.attack_coeff).min(1.0)
        } else {
            self.env * self.release_coeff
        };

        // 6. Output level: dB → linear.
        lp * 10f32.powf(p.level_db / 20.0) * self.env
    }
}
```

Deliberate simplifications, each defensible:
- **Sine needs no anti-aliasing** — the sine's only partials are at f, which is
  always below Nyquist by construction.
- **Drive before filter** — tanh's harmonics land in the region the filter then
  shapes; that ordering is what makes the cutoff sweep sound musical.
- **Glide coefficient at control rate** — a 128-sample block is ~2.9 ms at
  44.1 kHz; per-block coefficient updates are inaudible for glide.
- **Tanh normalization by `1/sqrt(pre)`** keeps perceived loudness roughly
  constant across the drive sweep.

## 7. GUI sketch (`src/gui.rs`)

Vizia, single row of knobs + a small readout. Structure only — widget names
must be verified against the Vizia version nih-plug vendors:

```
┌──────────────────────────────────────────────────────────────┐
│ GlissBass                                                    │
│                                                              │
│  Glide      Drive     Cutoff    Reso    F.Env    Decay  Out  │
│  (knob)     (knob)    (knob)    (knob)  (knob)   (knob) (knob)│
│  80ms       20%       900Hz     2.0     35%      400ms  -6dB │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

- One rotary knob per parameter, value label under each, double-click to
  default. Knob arc ranges should cover only the top ~270°, log-skew on cutoff
  and decay mirrors the param skew so the knob's usable arc matches its
  musical resolution.
- Editor size: 560×160 logical px, scale-aware.

## 8. Validation

```bash
cargo build --release
cargo bundle glissbass --target x86_64-apple-darwin   # bundler.toml formats
```

Then, in order:

1. **pluginval** at level 5, both formats (`pluginval --strictness-level 5
   --validate ~/path/to/GlissBass.vst3`). Must pass with 0 failures.
2. **Automation sweep**: in a DAW, record an automation lane sweeping Cutoff
   30 Hz → 20 kHz over 10 s while holding a note. No zipper noise, no clicks,
   no denormals stalls (log cutoff skew keeps resolution musical at the low end).
3. **Glide test**: play C2 then D#2 slowly with glide 200 ms — a smooth 300-cent
   slide, no zipper on the frequency ramp. Then glide 0 ms — instant retrigger.
4. **Drive test**: push drive 0→100 % while output meter is watched; level
   change across the sweep should be within ~3 dB of flat.
5. **Ear checklist** (see the skill's listening pass):
   - 40 Hz fundamental audible at −6 dB out on a sub-capable monitor
   - no click at note-off even with resonance at 20
   - DC offset < −60 dBFS after the drive stage (tanh is odd-symmetric, so the
     SVF should catch what's left; if not, check for a one-pole DC blocker)
   - parameter changes mid-note never click or discontinuity-jump
6. **State test**: save a session, reload, all seven params restore. Sample
   rate independence: run the host at 48 kHz vs 96 kHz — cutoff and decay must
   sound the same (all coefficients are rate-derived, never hardcoded).

## 9. Follow-ups (each a separate work item, in order)

1. **Polyphony** — voice allocation, per-voice state array, note-stealing
   policy. Biggest structural change; do it before presets.
2. **Presets** — `nih_plug::params::Params` supports state save/load; add a
   preset manager in the GUI only after parameters are frozen.
3. **More oscillator options** — saw + polyBLEP, or a wavetable lane.
4. **MIDI CC mapping** — mod wheel → cutoff, at least.
5. **Oversampling the drive stage** if it's pushed hard regularly (2× for the
   tanh block only).
