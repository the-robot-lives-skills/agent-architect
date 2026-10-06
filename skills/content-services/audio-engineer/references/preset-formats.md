# Preset Formats

Reference for reading and (carefully) machine-authoring synth/plugin preset files.
Accuracy rules: byte layouts and key names below are marked **UNVERIFIED** where not confirmed;
each such spot includes a one-line verification command against a real file. Never trust an
unverified layout for batch writes — verify first (see §8).

---

## 1. Format landscape

| Format / ext          | Plugin   | Container            | Machine-writable?    | Notes                                  |
|-----------------------|----------|----------------------|----------------------|----------------------------------------|
| `.sfz`                | any SFZ player | Plain text     | **Safe**             | Fully documented spec (sfzformat.com)  |
| `.wav` samples        | —        | PCM (RIFF)           | Safe (standard libs) | SFZ kits reference them by relative path |
| `.vital` / `.vitalpatch` | Vital | JSON (possibly compressed) | Mostly safe — build JSON, save with the right extension; verify against a real file | Version-sensitive |
| `.fxp` (Serum, many)  | varies   | Binary chunks (VST preset) | **Risky**      | Round-trip via DAW instead of hand-writing |
| `.adg` / `.adv` / `.agr` (Ableton racks/devices/grooves) | Live | Gzipped XML | **Risky** but doable | gunzip → edit XML → gzip; version-sensitive |
| `.als` (Live sets)    | Live     | (XML or gzipped XML depending on version) | **UNVERIFIED** per version | Prefer scripting Live itself |
| `.vstpreset` (VST3)   | VST3     | Vendor-defined chunk container | Risky            | Plugin's own state serialization       |
| `.clappreset`         | CLAP     | Not standardized — vendor-defined | Risky         | See CLAP spec for state conventions    |
| `.sf2`                | SoundFont players | Binary (RIFF chunks) | **Do not hand-write** | Use sf2 tools / Polyphone           |
| JUCE APVTS state      | JUCE plugins | Vendor XML/binary blob inside `.fxp`/`.vstpreset` | Safe if plugin defines it | Common for plugin developers |

Verification one-liners:

```bash
file patch.vitalpatch && gunzip -c patch.vitalpatch 2>/dev/null | head -c 400
xxd patch.fxp | head -20
gunzip -c rack.adg | head -c 400
xxd preset.sf2 | head -8     # expect "RIFF" then "sfbk"
```

---

## 2. SFZ — full authoring guide

SFZ is plain text, freely documented at sfzformat.com, and the best target for generated
instruments. Structure: `sample`-oriented regions grouped under headers.

### 2.1 Headers

| Header     | Scope                                                        |
|------------|--------------------------------------------------------------|
| `<control>` | Global settings: `default_path=`, `set_ccNN=`, `note_offset` |
| `<global>`  | Defaults inherited by everything below                       |
| `<master>`  | Group container of groups (used in multi-timbral layouts)    |
| `<group>`   | A voice/instrument section; its opcodes are inherited by its regions |
| `<region>`  | One playable unit: one sample (or oscillator) + key/velocity range + modulators |

Opcodes on a header apply to that header's subtree; `<region>` overrides `<group>` overrides
`<global>`. Opcodes with no value are reset to defaults, not inherited.

### 2.2 Key opcodes for drum kits

| Opcode                  | Meaning                                                | Typical use |
|-------------------------|--------------------------------------------------------|-------------|
| `sample=`               | Sample file path, relative to the SFZ file             | `sample=kick.wav` |
| `key=`                  | Trigger MIDI note (implies lokey=hikey)                | One-shot drums |
| `lokey=` / `hikey=`     | Key range this region plays in                         | Multi-sampled instruments |
| `pitch_keycenter=`      | Root note for pitch-shifting across lokey/hikey        | Melodic samples |
| `lovel=` / `hivel=`     | Velocity range (1–127)                                 | Velocity layers |
| `seq_length=` / `seq_position=` | Round-robin: N variants, this region is variant i | `seq_length=3` + `seq_position=1..3` |
| `loop_mode=`            | `no_loop`, `one_shot`, `loop_continuous`, `loop_sustain` | Drum one-shots: `one_shot` |
| `loop_start=` / `loop_end=` | Loop points in sample frames                       | Looping instruments |
| `group=`                | Choke/exclusive group ID — new voice in same group stops this one | Open/closed hats |
| `off_by=`               | Which group ID stops this region (when different from `group`) | Cross-choke |
| `off_time=`             | Fade-out time (seconds) when choked                    | `off_time=0.01` avoids clicks |
| `trigger=`              | `attack` (default), `release` (on note-off), `legato`, `first` | Release samples |
| `transpose=`            | Semitones, ±127                                        | Pitch a sample |
| `tune=`                 | Cents, ±100 (finer, non-standard extensions go further)| Detune layers |
| `volume=`               | Gain offset in dB (−144…+6)                            | Balance voices |
| `pan=`                  | −100…+100                                              | Stereo placement |
| `amp_velcurve_NNN=`     | Velocity curve breakpoints (NNN = 001–127)             | Custom velocity response |
| `effect1=` / `effect1send=` | CC-mapped sends to the player's effect slots (players differ) | Reverb sends |

All integer opcode values are plain integers; float opcodes (off_time) use decimal notation.
Unknown opcodes are ignored by players — safe to include with care, but don't rely on them.

### 2.3 Minimal working drum kit (4 voices)

```
<control>
default_path=samples/

// Kick — C1 (36)
<group> group=1 off_by=1 off_time=0.005
<region> sample=kick.wav key=36 loop_mode=one_shot

// Snare — D1 (38), two velocity layers
<group> group=2 off_by=2 off_time=0.005
<region> sample=snare_hard.wav key=38 lovel=90 hivel=127 loop_mode=one_shot
<region> sample=snare_soft.wav key=38 lovel=1  hivel=89 loop_mode=one_shot

// Closed hat — F#1 (42), chokes open hat via group 4
<group> group=3 off_by=4 off_time=0.005
<region> sample=hat_closed.wav key=42 loop_mode=one_shot

// Open hat — A#1 (46), choked by closed hat (group 3 stops group 4)
<group> group=4 off_by=3 off_time=0.02
<region> sample=hat_open.wav key=46 seq_length=2 loop_mode=one_shot
<region> sample=hat_open_alt.wav key=46 seq_length=2 seq_position=2 loop_mode=one_shot
```

Notes on the example:

- Note names above follow the sampler-common **C5=60** convention (MIDI 36 = C1). `music-theory-for-production.md` uses the MIDI-spec **C4=60** convention (MIDI 36 = C2). The integer key numbers are authoritative — match on numbers, not names.
- `off_by=1` on the kick group is a defensive no-op here (nothing sends 1); drop it or use it to
  let the kick choke a long 808 tail.
- Choke wiring: closed hat's `off_by=4` kills open hat's group; open hat's `off_by=3` reciprocates.
- Round-robin needs `seq_length` on **every** variant plus distinct `seq_position` values 1..N.

### 2.4 File layout

```
mykit/
  mykit.sfz
  samples/
    kick.wav  snare_hard.wav  snare_soft.wav  hat_closed.wav  hat_open.wav  hat_open_alt.wav
```

`default_path=` in `<control>` sets the sample root; paths are relative to the SFZ file's
location (or to `default_path`). Keep kits self-contained in one folder — SFZ players resolve
nothing outside it reliably.

---

## 3. Vital — `.vitalpatch`

Vital (Matt Tytel, open source — github.com/mtytel/vital) stores patches as JSON describing the
full synth state. Community tools (VitalGen, Prompt2Patch) generate patches programmatically, so
this route is real and works.

- **Format reality:** a `.vitalpatch` is JSON (some builds/users report compressed variants —
  **UNVERIFIED** which compression, if any; verify before writing: `gunzip -c foo.vitalpatch | head -c 400`, fall back to `head -c 400 foo.vitalpatch`).
- **Authoring approach:** don't synthesize the whole JSON from scratch — take a patch you like,
  load it in Vital, save it, then diff/perturb the JSON. Build a template from real files.
- **Top-level structure:** contains the patch state (oscillator wavetable data, modulator and
  effect settings, controls) plus the patch format/synth version it was saved with.
  Exact key names: read a real patch rather than trusting any list here (**UNVERIFIED** —
  verify with `python3 -c "import json;print(list(json.load(open('foo.vitalpatch')).keys()))"`, decompressing first if needed).
- **Version compatibility:** patches saved by newer Vital versions may fail to load in older
  ones (the file records the version it was made with). Target the lowest version your users
  run; test one file in the actual plugin before batch-generating.
- **Gotchas:** wavetable data may be embedded as long arrays or base64 blobs — large, easy to
  corrupt. Change one section at a time. Preserve the file's trailing structure exactly.

---

## 4. Serum — `.fxp`

`.fxp` is the VST standard preset chunk format (originally Steinberg's), used by Serum and many
others. Useful level of detail for tooling:

- It's a binary container: a small header identifying the chunk type (regular preset / bank /
  program), the effect/VST id, version and byte size fields, followed by the plugin's own opaque
  state chunk (for Serum, compressed/serialized synth state — **UNVERIFIED** internal layout).
- Verify: `xxd patch.fxp | head -20` — the ASCII column should show chunk type markers.
- **Why hand-writing is risky:** the payload is Serum's private serialization. You cannot
  generate it from scratch without reverse-engineering it, and a wrong byte silently breaks the
  file. Offsets/keys here are **UNVERIFIED** by design — verify against real files or use a
  library.
- **Recommended:** treat Serum presets as read-only references. Generate variations by driving
  the plugin (scripted UI / parameter automation inside a DAW) and exporting, i.e. round-trip
  through the DAW. For batch work, prefer plugins with text-friendly state (Vital, SFZ players).

---

## 5. Ableton Live — racks (`.adg`) and device presets

Ableton's rack/device/preset files are **gzipped XML** describing the device chain: parameters,
chains, zone mappings (key/velocity), macro assignments, sample references.

Authoring approach:

```bash
gunzip -c MyRack.adg > rack.xml    # edit rack.xml
gzip -c rack.xml > MyRack_new.adg  # gzip; Live accepts standard gzip
```

- **What's editable:** parameter values, chain selectors, zone key/velocity ranges, macro names,
  sample paths — all plain XML attributes/elements once decompressed.
- **Caution:** Live is strict about its schema, and the schema changes between major versions.
  A rack saved by Live 12 may not open in Live 11 (**version compatibility is real, not
  theoretical**). Hand-edits that pass gunzip/gzip can still fail to load.
- **Method:** start from a Live-generated file containing the structure you want, edit minimally,
  keep a backup, and open the result in Live after **every** edit batch.
- Verify container type first: `gunzip -c rack.adg | head -c 400` — expect `<` quickly; if not,
  it's a different/older serialization.

---

## 6. VST3 / CLAP presets and plugin state

- **VST3 presets (`.vstpreset`)** are a chunk-based container (header + a data section) whose
  payload is the plugin's own serialized state — vendor-defined, not generically writable.
- **CLAP** defines state save/load in the plugin API but does **not** standardize a preset file
  container; files are vendor conventions (**UNVERIFIED** — check the plugin's docs).
- **Conceptual split:** the *host* preset system (`.fxp`/`.vstpreset`/CLAP wrapper) wraps a
  *plugin state chunk*. For machine authoring, target the state chunk format you control.
- **JUCE APVTS pattern** (for plugin developers): if your plugin uses
  `juce::AudioProcessorValueTreeState`, export state via
  `apvts.copyState().toXmlString()` (readable XML), and restore with
  `apvts.replaceState(juce::ValueTree::fromXml(xml))`. Store that XML (or its binary form)
  inside your `.fxp`/`.vstpreset` wrapper. This gives you a text-friendly, versionable state
  format for free — the single best reason to design new plugins on APVTS.
- **Where preset files live:**

| OS      | Typical location                                        |
|---------|---------------------------------------------------------|
| macOS   | `~/Library/Audio/Presets/<Vendor>/<Plugin>/` (VST3 convention); `~/Library/Application Support/<Vendor>/` (vendor-specific) |
| Windows | `%APPDATA%\<Vendor>\<Plugin>\` or `Documents\VST3 Presets\` |
| Linux   | `~/.vst3/<...presets>` / `~/.config/<Vendor>/`          |

These are conventions per Steinberg docs plus widespread vendor practice — verify per plugin
(**UNVERIFIED** per-plugin).

---

## 7. SF2 (SoundFont)

- Binary RIFF container (chunks: `RIFF`→`sfbk` with `INFO`/`sdta`/`pdta` sections: sample data,
  instruments, presets, zones/generators). Structure outline only — **do not hand-write**.
- Tooling: `sf2-text` / FluidSynth utilities for inspection, **Polyphone** for interactive
  editing, Python `sf2utils` for reading.
- **Prefer SFZ when:** you control the sample layout and want text-diffable, machine-writable
  kits. SF2 wins when: a target player only supports SF2, or you're distributing to the
  legacy/mobile SoundFont ecosystem. Conversion SF2→SFZ is one-way and lossy-ish (modulators
  don't map cleanly).

---

## 8. Machine-authoring safety rules

1. **Verify by loading.** A file is done when the target plugin loads it — not when it parses.
   Load one file in the actual plugin before declaring success.
2. **Test one, then batch.** Generate 1 file, load it, then run the batch. Never batch-first.
3. **Keep backups.** Never edit a source preset in place; copy → edit → compare → replace.
4. **Version-pin format assumptions.** Record which plugin version produced the template file
   you derived your writer from; re-verify on any plugin update.
5. **Diff, don't synthesize.** Derive generated files from a known-good real file (template +
   targeted edits) instead of building from scratch wherever the format isn't fully documented.
6. **Fail loudly.** Validate JSON/XML before writing; check gzip round-trips
   (`gunzip -c out.adg | diff - rack.xml`); refuse to write files that don't re-parse.
7. **Never invent layout details.** Any byte offset, key name, or opcode not in this doc or the
   official spec gets verified against a real file first (see the `xxd`/`gunzip` one-liners in
   §1) — or marked **UNVERIFIED** in your output.

---

Cross-refs: kit/voice design decisions that drive preset structure → drum-machine-design.md;
building the plugin that consumes these formats → plugin-development.md.
