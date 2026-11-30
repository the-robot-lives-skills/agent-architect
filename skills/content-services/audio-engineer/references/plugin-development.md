# Plugin Development: Building the Instrument as Code

Engineering reference for shipping a VST/AU/CLAP instrument or effect. DSP math lives in `→ see dsp-fundamentals.md`.

## Plugin Format Landscape

| Format | Owner / License | Platforms | Notes | Target when |
|---|---|---|---|---|
| **VST3** | Steinberg; dual-licensed (GPLv3 or proprietary Steinberg VST3 license agreement) | Win/macOS/Linux | Industry-default desktop format; SDK required at build time (bundled by wrappers like nih-plug); Steinberg has stated VST3 is in maintenance while newer Steinberg efforts move elsewhere — still the must-ship format | Always (desktop) |
| **CLAP** | MIT, developed by u-he + Bitwig (clap.audio) | Win/macOS/Linux (experimental) | Open, permissive; modern features: per-voice modulation (voice info), polyphonic aftertouch/pressure as first-class events, note expressions, sample-accurate automation, extensible via named extensions | Pair with VST3; increasingly adopted (Bitwig, Reaper, FL, Ardour, many more — check current host list) |
| **AU (AudioUnit)** | Apple, part of Core Audio / Core Media | macOS/iOS only; AUv3 = modern app-extension form | Required for Logic Pro/GarageBand (Logic does not load VST3/CLAP); auval must pass; AUv3 is sandboxed, uses app-extension packaging, and is the iOS path | macOS release |
| **LV2** | Open (LGPL plugin, artifacts) | Linux | Standard in Ardour, Carla, MOD ecosystem; RDF-turtle manifests | Linux-first distribution |
| **AAX** | Avid; requires the Avid SDN (developer) partnership + AAX SDK, signed binaries | Win/macOS | Pro Tools only | Only if Pro Tools market justifies the SDK/license cost and cert process |

JUCE compiles one codebase to VST3/AU/AAX/LV2 (AAX/LV2 need their SDKs supplied). nih-plug emits CLAP natively + VST3 via `nih_plug_vst3` — no AU support (as of this writing; verify repo state).

## C++ Path: JUCE

Current version: JUCE 8.x (8.0.x series; 8.0.12 verified via GitHub releases Oct 2026). JUCE 8 added WebView GUI support, faster rendering, and more — verify specifics against [juce.com](https://juce.com) and the GitHub releases page.

### Core architecture

- `AudioProcessor` (or `AudioProcessor`-derived plugin, via `juce::AudioProcessor`) = DSP + parameters + state. `AudioProcessorEditor` = GUI, strictly separable. The editor can be closed/reopened at any time; plugin must run headless.
- `prepareToPlay(double sampleRate, int maxBlockSize)` — allocate, reset DSP state, store rates. Called before processing and on any device change. Also `releaseResources()`.
- `processBlock(AudioBuffer<float>&, MidiBuffer&)` — the audio callback. **All audio-thread rules apply here** (no locks/allocations/IO; see dsp-fundamentals.md). Pull parameter values, iterate MIDI events with sample-accurate timestamps (`MidiBuffer::Iterator` / modern `getIterator`), render, done. A matching `processBlock(AudioBuffer<double>&…)` exists if `supportsDoublePrecisionProcessing()` returns true.
- `setPlayHead(AudioPlayHead*)` — read tempo/position/PPQ via `AudioPlayHead::PositionInfo` (JUCE 6.1+ API; older `getCurrentPosition` deprecated). Query per block, not per sample.
- `isBusesLayoutSupported` / `canApplyBusesLayout` — declare channel configs (mono/stereo in/out; instrument = 0-in/2-out is fine but many hosts prefer 2-in declared for sidechain-free simplicity).

### Parameters and state: AudioProcessorValueTreeState (APVTS)

`AudioProcessorValueTreeState` is the standard one-stop parameter + state container:

- Declare with `ParameterLayout` (list of `std::make_unique<AudioParameterFloat/Choice/Bool/Int>`).
- Attach GUI widgets with `AudioProcessorValueTreeState::SliderAttachment/ComboBoxAttachment/ButtonAttachment` — editor ↔ parameter binding without manual listeners.
- `getStateInformation(MemoryBlock&)` / `setStateInformation(const void*, int)` — serialize via `AudioProcessorValueTreeState::copyState()` → `MemoryOutputStream` XML (or binary if you prefer) and reverse. This is the host-native preset/state chunk: hosts call it for session save, preset save in some hosts, and DAW project recall.
- Keep non-parameter state (e.g., UI-only settings) in the same ValueTree under separate child nodes so a single stream round-trips everything.

### Fast start

`GenericAudioProcessorEditor` gives an auto-generated slider UI from your APVTS parameters — ship a working synth with zero custom GUI code, then upgrade. Ideal for the first playable build.

### CMake integration

```cmake
cmake_minimum_required(VERSION 3.22)
project(MySynth)
add_subdirectory(JUCE)   # git submodule or FetchContent
juce_add_plugin(MySynth
    PLUGIN_MANUFACTURER_CODE Noizu
    PLUGIN_CODE MySy
    FORMATS VST3 AU Standalone     # CLAP via the clap-juce-extensions shim
    IS_SYNTH TRUE
    NEEDS_MIDI_INPUT TRUE
    COPY_PLUGIN_AFTER_BUILD TRUE)  # dev convenience; see caveats in JUCE docs
target_sources(MySynth PRIVATE src/PluginProcessor.cpp src/PluginEditor.cpp)
target_link_libraries(MySynth PRIVATE
    MySynth_artefacts
    juce::juce_audio_utils
    juce::juce_dsp)
```

- CMake is the canonical modern build (Projucer is legacy-first workflow). `juce_generate_juce_header(MySynth)` optional.
- VST3 SDK: JUCE fetches/uses its own copy ( GPLv3/proprietary implication: distributing closed-source VST3 requires accepting Steinberg's proprietary license — a business decision, not a code one).
- CLAP from JUCE: use the community `clap-juce-extensions` (Bespoke/tracktion-affiliated open project) — verify current maintenance status before adopting.

### processBlock sketch (contract, not verbatim API)

Conceptual shape of a correct instrument callback — verify exact signatures against the JUCE docs for your version:

```cpp
void processBlock(AudioBuffer<float>& buffer, MidiBuffer& midi) override {
    // 1. read parameters (atomics inside APVTS — safe, cheap)
    auto cutoff = *apvts.getRawParameterValue("cutoff");
    // 2. recompute derived DSP scalars (coefficients) — preallocated storage only
    for (const auto metadata : midi) {          // sample-accurate event offsets
        auto m = metadata.getMessage();
        if (m.isNoteOn())  voices.allocate(m.getNoteNumber(), m.getVelocity(), metadata.samplePosition);
        if (m.isNoteOff()) voices.release(m.getNoteNumber(), metadata.samplePosition);
    }
    // 3. render sub-blocks between MIDI events so envelopes trigger sample-accurately
    //    (or simply apply events at their offsets while rendering voice-by-voice)
    // 4. apply a final safety: no NaN/inf leaves the plugin (debug: assert; release: clamp)
    // 5. report latency: setLatencySamples(n) once in prepare, NOT here
}
```

Common contract violations that hosts punish: calling `setLatencySamples` mid-session, growing a `std::vector` on note-on, taking a mutex shared with the editor, rendering more samples than `buffer.getNumSamples()`, ignoring `maxBlockSize` from `prepareToPlay` when sizing buffers.

### MIDI and voice events

- JUCE `MidiBuffer` events carry sample offsets within the block; render note boundaries at those offsets for click-free, sample-accurate envelopes (split the block at event boundaries, or track per-voice event index).
- Per-voice MPE: JUCE exposes MPE via `MPEInstrument`/`MPEZoneLayout`; CLAP has polyphonic pressure and note expression as first-class event types (a genuine CLAP-over-VST3 advantage for expressive instruments).
- Pitch bend: 14-bit (0–16383, center 8192) — don't quantize to 7 bits. Convert to a per-voice pitch multiplier with a bend-range parameter (default ±2 semitones).

### Latency reporting

- Declare fixed latency via `setLatencySamples()` in `prepareToPlay` (JUCE) — hosts PDC-compensate. If your plugin has an optional lookahead/linear-phase mode, report the max at prepare and keep it constant while active; changing latency at runtime is the classic "host ignores it anyway" trap.

### GUI options

| Option | Stack | Best for | Tradeoffs |
|---|---|---|---|
| JUCE Components | C++, `Component`/`Slider`/`Button`, custom `paint()` | Native perf, deepest API | C++ GUI code, slower to restyle |
| JUCE WebView (JUCE 8) | HTML/CSS/JS in an embedded webview (`WebBrowserComponent` rewrite) | Web-skilled teams, rich CSS UIs | Per-platform webview quirks; message-thread bridging; binary size; check JUCE 8 docs for the current API (WebSliderRelay etc.) |
| GenericAudioProcessorEditor | free | prototypes, internal tools | not branded |

### Presets

- Factory presets: embed as `BinaryData` resources (CMake `juce_add_binary_data`), load each into a scratch APVTS and swap into the live one on selection.
- User presets: write the same XML to a user directory (`File::getSpecialLocation(userApplicationDataDirectory)`); follow the VST3/CLAP preset discovery conventions if you want host-visible user presets.

## Rust Path: nih-plug

- nih-plug (`robbert-vdh/nih-plug`, MIT): CLAP-first framework; `nih_plug_vst3` wraps to VST3 (bundles the VST3 SDK interface headers). No AU output as of this writing — macOS Logic users are unreachable from Rust today without a C++ shim.
- GUI: `nih_plug_vizia` embeds the Vizia GUI framework (Elm-architecture, declarative Rust UI). Vizia's development pace has slowed; some plugin authors use egui or ship headless/parameter-only UIs. Rust plugin GUIs remain the ecosystem's weakest link — honest take.
- Ecosystem status (checked Oct 2026): functional, stable, used by shipped products, but effectively maintenance-mode; verify the repo's recent commits before starting a multi-year project. Alternatives (egui-based, or hosting Rust DSP inside a JUCE shell via C FFI) exist — evaluate per project.
- When Rust is right: you want fearless DSP refactors with types, memory safety on the audio thread by construction, and CLAP-first; you accept fewer formats and thinner GUI tooling.
- When C++/JUCE is right: AU support, AAX someday, mature GUI stack, huge community, one build for everything.

Design pattern: `impl Plugin for MySynth` with `const NAME`, params struct via `#[derive(Params)]`, `fn process(&mut self, buffer, aux, context)` — context carries timing/transport and GUI events. Params are `BoolParam/FloatParam/IntParam` with `.with_range()` equivalents; smoothing is manual (reuse the one-pole formula from dsp-fundamentals.md).

## Parameter Design

| Parameter kind | Range | Skew | Units label |
|---|---|---|---|
| Frequency (cutoff, Hz) | 20 – 20000 | **logarithmic** (skew) | "Hz" |
| Time (attack, release, delay ms) | 1 ms – 10 s | **logarithmic** typically | "ms"/"s" |
| Gain | −48 – +12 dB | linear-ish (or slight) | "dB" |
| Mix | 0 – 100 % | linear | "%" |
| Resonance/Q | 0.1 – 20 | log or inverse | "Q" |
| Detune | ±100 cents | linear | "cents"/"st" |
| Discrete (waveform, filter type) | enum | — | label strings |

- JUCE: `AudioParameterFloat` with `NormalisableRange<float>(min, max, interval, skewFactor)` — use `NormalisableRange::withSkewForCentre(centreValue)` or set skew so the midpoint (e.g., 1 kHz on a 20 Hz–20 kHz range) sits at the slider's geometric center. Log range for frequency: skew factor ≈ `log(0.5)/log((centre−min)/(max−min))`… simpler: `NormalisableRange<float>(20.f, 20000.f, 0.f, `centered-skew via withSkewForCentre(1000.f))`.
- nih-plug: `FloatParam::new(...).with_range(20.0, 20000.0, FloatRange::Logarithmic)`.
- Why skew matters: a linear 20 Hz–20 kHz slider spends 99% of its travel above ~10 kHz; the musically crucial 100 Hz–5 kHz region gets a few pixels. Users can't dial anything in.
- Automation: hosts sample parameter changes at block granularity (or finer — CLAP VST3 both support sample-accurate events; VST3 does per-sample param automation in the process call). Design so per-block reads with internal smoothing are always acceptable.
- Parameter IDs: stable, never reused/renamed across versions — hosts persist automation by ID (VST3 hashes the ID; CLAP uses strings). Renaming breaks users' projects.
- Grouping: `AudioProcessorParameterGroup` (JUCE) / parameter bus metadata organize the host's generic parameter list and your UI sections.

## Threading Model

| Thread | Owns | May do | Must never |
|---|---|---|---|
| **Audio/MIDI thread** (`processBlock`) | DSP state, voice pool, lock-free FIFOs | arithmetic, atomics (relaxed/acquire-release), preallocated buffers, push/pop lock-free queues | lock, allocate, syscall, file/net IO, `printf`, block on GUI |
| **Message thread** (main/GUI) | editor, APVTS listeners, presets, file IO | everything | touch DSP-owned state directly (go through parameters/atomics/FIFO) |
| **Timer/background threads** | meters, FFT for spectrum UI | read snapshots via SPSC FIFOs, `std::atomic` publishes | hold locks the audio thread could want |

- Parameter flow: GUI → parameter object (atomic under the hood) → audio thread reads raw value per block → internal smoothing (dsp-fundamentals.md formula). Never let the editor hold a pointer to DSP state without an atomic/lock-free protocol.
- Editor ↔ processor: editor holds `AudioProcessorValueTreeState&` (or `Plugin` in nih-plug via `Params`); meters/GUI-visualizers read a lock-free FIFO the audio thread writes (e.g., `juce::AbstractFifo`/`moodycamel`, or `std::atomic<float>` for a single meter value).
- Real-time safety: prefer `std::atomic<float>` with `memory_order_relaxed` for per-block param reads (values are eventually-consistent; a block late is fine, a priority inversion is not).
- Host may call `processBlock` concurrently with editor open/close, `setStateInformation` (message thread), and preset changes — serialize state swaps through atomics or a `std::atomic<std::shared_ptr<Preset>>`-style pointer swap (shared_ptr refcount on audio thread is technically an issue; prefer index-into-preallocated-array).

## State and Presets

- Host-native state = `getStateInformation`/`setStateInformation` (JUCE) or `save_state`/`load_state` (CLAP via nih-plug). The host saves this blob into the project; it must round-trip losslessly.
- **Sample-rate-independent state**: never store derived values (coefficients, buffer sizes, seconds converted to samples). Store frequency/Hz, time/ms, and re-derive in `prepareToPlay`. Otherwise a project saved at 44.1k sounds different reopened at 48k.
- Store a format **version number** in the state chunk so future you can migrate old presets.
- Chunk round-trip test: save state → destroy plugin → construct fresh → load state → bit-compare a render. Do this in CI (pluginval covers some of it).
- Factory presets: version-controlled files (embedded via binary data), each validated by a unit test that loads it.

## Testing and Validation

| Tool | What it does | Use |
|---|---|---|
| **pluginval** (Tracktion, open source) | Headless host that stress-tests plugins at strictness levels 1–10 | Run at **level 5–10** in CI. Catches: allocations on the audio thread (leak detector + `__malloc_default_zone` hooks on macOS), denormal CPU blowups, state round-trip failures, parameter edge cases, malformed bus handling, crashes under automation sweeps |
| **auval** (macOS, `/usr/bin/auval`) | Apple's AU validation | Must pass before Logic will load the AU; run `auval -v aumu Noiz MySy` style invocations in CI on macOS |
| **VST3 plugin test host / Steinberg validator** (`validator` from the VST3 SDK) | VST3 compliance checks | Run in CI |
| **reaper / any DAW + automation sweep** | Manual/automated: automate every parameter 0→1→0 over 60 s while playing | Listens for clicks, zippering, CPU spikes, GUI freeze |
| Offline render comparison | Render impulse/sine/noise through the plugin at 44.1/48/96k, diff against golden files | Catches sample-rate-dependent bugs, non-determinism |
| Denormal/CPU check | Sustained note-off tail at high voice count; watch CPU% | Detects denormal storms and per-voice leaks |

Testing checklist:

1. pluginval ≥ level 5 passes, zero allocations reported.
2. Automation sweep of every parameter — no clicks (unsmoothed gains), no NaNs.
3. NaN/inf guard: add a final `for` scan `if (!std::isfinite(x)) x = 0` in debug builds to catch poison early.
4. State round-trip + version migration test.
5. Multi-block-size run (64, 128, 512, 1024, 4096) with device change simulation.
6. Standalone build (JUCE `FORMATS ... Standalone`) for quick iteration without a host.

Debugging in hosts: macOS — attach lldb to the host process, break in `processBlock`; `auval -d` for verbose AU validation; JUCE `JUCE_ASSERTION` / logging goes to stdout only in debug builds (never log from the audio thread even in debug — it distorts timing and can mask races).

## Preset Format and Discovery Conventions

| Format | Preset location | Notes |
|---|---|---|
| VST3 | `/Library/Audio/Plug-Ins/VST3/MySynth.vst3/Contents/Resources/Presets/<Vendor>/<Plugin>/*.vstpreset` | `.vstpreset` = host-agnostic chunk; some hosts show these in the factory list |
| CLAP | `<plugin-install>/MySynth.clap/Contents/Resources/Presets/…` (macOS) or alongside the .clap (Win/Linux) | check current clap.audio preset extension spec at build time |
| AU | no standardized external preset container; user presets live in your own folder | Logic uses its own patch system |
| In-plugin | your own XML/preset browser | always implement — host preset UX is inconsistent |

- Keep one internal format (the APVTS XML) and convert/emit the format-specific wrappers from it — never maintain three serializers.
- Preset naming for factory banks: bank prefix + descriptive name (`INIT`, `Bass — Round`, `Pad — Glassy`); an `INIT` (all-defaults) preset is table stakes.

## CI Pipeline for a Plugin

1. **Build matrix**: macOS (arm64+x86_64 universal), Windows x64, (Linux x86_64 if shipping). CMake + cache (ccache/sccache).
2. **Unit tests** on the DSP layer compiled host-agnostic (no plugin framework): impulse responses, coefficient stability (poles inside unit circle — check `a1/a0`, `a2/a0` roots), NaN guards, state serialization round-trips.
3. **pluginval** at level 5 minimum (10 for release) on every platform — artifacts are the actual bundles produced by the build, installed to a temp location.
4. **auval** on macOS for the AU flavor.
5. **Offline render goldens**: render a scripted note sequence at 44.1k/48k/96k; compare to committed WAVs with a tolerance (exact float equality breaks across compilers; use max-abs-error < 1e-6 on the same toolchain, or RMS-error thresholds across toolchains).
6. **Sign + notarize + package** as a final manual or release-triggered stage (secrets live in CI vault, never in repo).

## Standalone Build

- JUCE `FORMATS … Standalone` gives an app with audio-device settings panel, MIDI inputs, and an inter-app audio path — invaluable for daily development (no host state to pollute) and a free demo deliverable.
- Standalone-only gotchas: device callback block size differs from plugin use (test both); MIDI routing must be requested from the user; auto-release pool / app lifecycle is JUCE-managed but verify window-close behavior kills audio cleanly.

## Common Failure Modes (Field Guide)

| Symptom | Usual cause |
|---|---|
| Clicks on note change | envelope discontinuity — smooth note-steal, fade before free |
| CPU spike on note-off tail | denormals in feedback/filter states — FTZ or tiny DC offset |
| Works in DAW A, silent in DAW B | bus layout mismatch: you assumed stereo-in; declare/accept mono too |
| Preset loads wrong after reopen | stored sample-rate-dependent state, or unstable parameter IDs |
| Zipper noise on filter sweep | per-block coefficient jumps — per-sample smoothing (dsp-fundamentals.md) |
| Plugin rejected by Logic | auval failure — run auval locally with `-d` for the failing check |
| GarageGatekeeper block on macOS | missing notarization/staple on the installer or bundle |
| Audio dropouts only when GUI open | editor reading DSP state without lock-free protocol, or timer-driven paint doing DSP |
| Random crash under automation | parameter read racing state resize — atomics + preallocation |
| Old sessions sound different | coefficient/state format version missing migration |

## Packaging and Distribution

### macOS

- Layout: `MySynth.vst3/` bundle (Contents/MacOS, Contents/PkgInfo, Info.plist), `.component` for AU, `.app` for standalone, `.clap` for CLAP.
- **Codesign** every binary: `codesign --force --sign "Developer ID Application: …" --timestamp --options runtime MySynth.vst3/Contents/MacOS/MySynth` (and sign the bundle). Then **notarize**: zip → `xcrun notarytool submit` → `xcrun stapler staple`. Without notarization, Gatekeeper blocks users' downloads. Requires an Apple Developer account (~$99/yr).
- Universal 2 binary: build `arm64` + `x86_64` (`CMAKE_OSX_ARCHITECTURES "arm64;x86_64"`); Apple Silicon hosts running Intel DAWs under Rosetta need the x86_64 slice — still common.
- Install locations: `/Library/Audio/Plug-Ins/VST3/`, `/Library/Audio/Plug-Ins/Components/` (AU), `~/Library/Audio/Plug-Ins/…` per-user, `/Library/Audio/Plug-Ins/CLAP/`. Users often also use per-user paths; scan both. Installer: `pkgbuild`/`productbuild` (standard .pkg) or a DMG with drag-install.

### Windows

- Single `.vst3` file in `C:\Program Files\Common Files\VST3\`; CLAP in `C:\Program Files\Common Files\CLAP\`. Note: modern VST3 spec requires bundle-style folder on macOS only; Windows uses a single DLL-form `.vst3`.
- Codesign with an EV or OV certificate (`signtool`); EV certs get instant SmartScreen reputation, OV builds it over downloads. Installer: Inno Setup or NSIS (both free and standard); MSIX exists but is uncommon for plugins.
- Build both `x64` (mandatory) and consider `ARM64` for Windows-on-ARM (niche; check your user base).

### Linux

- `~/.vst3/`, `/usr/lib/vst3/`, `~/.clap/`, `/usr/lib/lv2/` for LV2. Distribute as tarball; some users expect distro packaging. No signing requirement.

### Release hygiene

- Version every artifact identically (CMake `VERSION`, plugin Info.plist/plist in bundle, state format version separate).
- Ship a changelog; hosts/users diff plugin versions by version + manufacturer/plug IDs.
- Test the *installed* artifact from the canonical location, not just the build tree — bundle Info.plist/plist bugs (mismatched IDs) only show up there.
- UNVERIFIED items in this doc (exact API names beyond the stable core, nih-plug maintenance status, clap-juce-extensions health, current CLAP host-adoption list) — verify against juce.com/docs, github.com/robbert-vdh/nih-plug, and clap.audio at build time; these move faster than this reference.
