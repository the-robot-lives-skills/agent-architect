# Worked Example — Vital Patch (GlassPluck)

Programmatic authoring of a Vital patch: a glassy FM-ish pluck for melodic
hooks. This example shows the verify-first workflow — never invent Vital's
patch JSON from memory; export a real patch first and mirror its structure.

Cross-refs: `preset-formats.md` §3 (Vital patch format), `assets/patch-design-worksheet.md` (the worksheet this example fills).

---

## 1. User request

> "I need a pluck like a wine glass — bright, glassy, decays in about a
> second, with a bit of shimmer. It'll sit in a busy melodic house mix at 124
> BPM, so it needs to cut through without being harsh."

## 2. Intent capture

| Question | Answer |
|---|---|
| Role | Melodic hook pluck |
| Genre / tempo / key | Melodic house, 124 BPM, key variable (design in A minor center) |
| Character | Glassy, bell-like, controlled decay ~1 s |
| Mix context | Dense — must occupy its own transient + high-mid space |
| Performance | Single-shot melodic line, some velocity variation |
| References | Glassy FM plucks (DX7 "E.PIANO 1"-adjacent), Vital factory "Glass Bells" family |

Key design tension: "glassy/bright" vs "not harsh in a dense mix" → the
brightness must live in the **transient**, not the sustain. Route should give
us independent control of attack brightness and body.

## 3. Recipe selection

Candidate routes:

| Route | Verdict |
|---|---|
| Two-operator FM via wavetable osc modulating a sine osc | ✅ chosen — authentic glassy FM character |
| Wavetable sweep alone (saw → sine) | too smooth, no bell partials |
| Sample + filter env | fastest but not authoring-forward; loses fine control |
| Three-operator FM | overkill for one pluck; harder to balance |

Chosen route: **Osc1 = sine (carrier, wavetable pos fixed), Osc2 = sine-based
FM operator modulating Osc1, spectral effect for shimmer, one env for the
pluck, one env for the FM index, filter for tone, light FX.**

### Parameter plan (module / param / value / why)

| Module | Param | Value | Why |
|---|---|---|---|
| Osc1 | Wave | sine / sine frame | pure carrier — glass = few strong partials |
| Osc1 | Level | −6 dB | headroom for the transient |
| Osc1 | Unison | 1 (mono) | unison smear kills glass definition |
| Osc2 (FM op) | Wave | sine | classic 2-op FM |
| Osc2 | Level (index) | 0.45 → 0 by Env2 | index collapses with decay = pluck's "glass strike" |
| Osc2 | Transpose | +1900 cents (≈ +19 semitones) | inharmonic-ish ratio ≈ 3.03 — bell character without chaos |
| Osc1 | Spectral — FX | "Blur/Smear" light, or Comb via FX slot | shimmer halo |
| Filter | Type | 24 dB lowpass | tame top harshness in dense mixes |
| Filter | Cutoff | 9 kHz, env-drives down to ~2 kHz | controls sustain brightness independently of strike |
| Env1 (amp) | A / D / S / R | 2 ms / 900 ms / 0 / 220 ms | the pluck envelope |
| Env2 (FM index) | A / D / S / R | 0 ms / 350 ms / 0 / 100 ms | faster than amp decay → strike→body evolution |
| LFO1 | — | unused this patch | keep mod matrix minimal |
| FX chain | EQ (dip 2.5 kHz −2 dB), Compressor (2:1, slow), Reverb (0.8 s, wet 12 %) | cut harshness, glue, small space |
| Voice | Polyphony 8, gain 0.9 | leaves mix headroom |

## 4. Mapping to Vital's module layout

```
[Osc1 sine, wavetable]  ◄── FM from [Osc2 sine +19st, level = Env2]
        │
        ▼
   [Filter LP24, cutoff env + macro]
        │
        ▼
   [FX: EQ → Comp → Reverb]
        ▼
     Amp (Env1)
```

- **FM in Vital** is an oscillator "modulation destination": drag Osc2's
  modulation source onto Osc1's phase/wave position, or use the dedicated
  oscillator modulation ring in the oscillator header. **Exact control names
  are version-dependent — verify in the plugin** (step 5).
- **Env2 → FM index**: Vital routes envelope depth onto the modulated
  destination; the "amount" IS the index scaling.
- Shimmer comes from Vital's spectral oscillator FX (comb/blur family), not a
  separate module.

## 5. Authoring the .vitalpatch file

⚠ **Verify-first workflow — do this before writing any JSON:**

```bash
# 1. In Vital: build a rough version by hand, then Save Patch to disk.
# 2. Inspect the real structure:
jq 'keys' ~/Documents/Vital/Patches/rough.vitalpatch
#    (path varies per OS — Vital's save dialog shows it)
jq '.osc1, .modulations' rough.vitalpatch | head -80
# 3. Mirror the exact key names, nesting, and value types from that file.
```

Vital patch files are JSON with sections per module plus a modulation matrix.
The **shape** below reflects the general structure (named modules → flat
parameter dicts, modulations as routing entries), but **exact key names must
be copied from a real export** — Vital versions differ, and a wrong key is
silently ignored on load:

```jsonc
// glasspluck.vitalpatch — STRUCTURE REFERENCE, key names illustrative
{
  "preset_name": "GlassPluck",
  "author": "Loom",
  "osc1": {
    "wave_frame": 0.0,            // frame 0 = base sine frame
    "transpose": 0.0,
    "level": 0.5,                 // verify Vital's 0..2 vs 0..1 scale on export
    "unison_voices": 1.0
  },
  "osc2": {
    "wave_frame": 0.0,
    "transpose": 19.0,            // semitones — FM operator ratio ~3.03
    "level": 0.45
  },
  "filter": {
    "style": 1,                   // index of 24 dB LP in Vital's filter list — verify
    "cutoff": 0.82,               // Vital normalizes cutoff 0..1 across log range — verify
    "resonance": 0.1
  },
  "envelopes": [
    { "attack": 0.0, "decay": 0.6, "sustain": 0.0, "release": 0.4 },   // amp
    { "attack": 0.0, "decay": 0.35, "sustain": 0.0, "release": 0.2 }   // FM index
  ],
  "effects": [
    { "type": "eq", "params": { "...": "..." } },
    { "type": "compressor", "params": { "...": "..." } },
    { "type": "reverb", "params": { "...": "..." } }
  ],
  "modulations": [
    // One entry per routing: { source, destination, amount, ... }
    // e.g. env2 → osc1 phase-mod depth; env1/filter-env → filter cutoff.
    // Copy the real entry shape from the exported patch.
  ],
  "polyphony": 8
}
```

Authoring rules that survive any Vital version:
1. **Never guess a key.** Every key you write must exist in the exported
   reference patch (or be an additive field Vital documents).
2. **Booleans vs floats:** many Vital params are 0.0/1.0 floats, not `true`.
   Match the reference's type exactly.
3. **Value ranges differ per control** (bipolar −1..1, normalized 0..1,
   semitones, dB). Read the reference's values against what the GUI showed.
4. Keep patches **minimal-diff**: start from an exported near-empty patch and
   change only what the recipe needs, so a broken patch is debuggable.

## 6. Verification

1. **File check**: `jq empty glasspluck.vitalpatch` → valid JSON, no trailing
   commas. `jq '.preset_name'` → correct.
2. **Load test**: drop the file onto Vital's patch browser (or into
   `~/Documents/Vital/Patches/` and rescan). Must load without falling back
   to default.
3. **Ear test checklist**:
   - attack transient is bright and bell-like (FM strike audible in first
     ~150 ms)
   - decay lands ≈ 0.9–1.1 s with default note length — if it rings much
     longer, Env1 decay/release or the reverb is dominating
   - no aliasing rasp at high notes (Vital oversamples, but if Osc2's
     level/index is too hot at the top of the keyboard you'll hear it)
   - in a dense melodic house loop at 124 BPM: cuts through the 2–5 kHz range
     without piercing (that's what the EQ dip bought us)
4. **Parameter checklist**: velocity affects attack brightness (check the
   velocity → FM index mod route survived the round-trip through save/load);
   sustain is 0 → holding a key still decays (pluck behavior preserved).

## 7. Variations

| Variation | Change from base |
|---|---|
| **Darker** | Filter cutoff 9 kHz → 5.5 kHz; osc2 transpose 19 → 12 (harmonic ratio); add a 3 dB dip at 4 kHz in the EQ |
| **For dense mix** | Wet reverb 12 % → 6 %; comp ratio 2:1 → 4:1 with 6 ms attack; EQ dip at 2.5 kHz → 2 kHz, −3 dB; level −6 → −8 dB |
| **Longer (pad-pluck hybrid)** | Env1 decay 900 ms → 2.2 s, sustain 0 → 0.35, release 220 ms → 600 ms; reverb 0.8 s → 2.4 s, wet 20 %; osc2 index decay 350 → 800 ms (strike lasts into the body) |
| **Bass-pluck (octave-down)** | osc1 transpose −12; filter cutoff 4 kHz; drop the reverb; add a one-pole highpass at 60 Hz so it doesn't fight the actual bass |

Each variation is a small parameter delta — regenerate from the base patch,
never hand-edit the variant's JSON from scratch.

## 8. Iteration notes

- Round 1 shipped too bright → EQ dip at 2.5 kHz added (recorded in the
  worksheet's iteration log).
- The FM strike transient is the patch's identity: any change that shortens
  Env2 decay below ~250 ms makes it sound like a plain sine pluck.
- If Vital updates change key names, re-export a reference patch and diff
  before touching any stored patch.
