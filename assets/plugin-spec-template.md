# Plugin Spec — <plugin name>

Pre-code design doc. Fill before writing any DSP. One spec per plugin.

## Overview

| Field | Value |
|---|---|
| One-line description | |
| Instrument or effect | |
| Voice count (mono / poly N) | |
| Formats (VST3 / CLAP / AU) | |
| OS targets | |
| Framework (nih-plug / JUCE / other) | |

## Target formats + hosts

| Host | Version | Priority | Notes |
|---|---|---|---|
| | | must-test | |
| | | nice-to-have | |

Host-specific gotchas to note here (double-rendering, parameter flush
timing, offline render behavior):

## Voice architecture

```
<paste/replace with a block diagram: input(s) → per-voice chain → voice bus → master chain → out>
```

Polyphony policy:
- Voice count:
- Note priority:
- Steal policy (oldest / quietest / release-steal):
- Per-voice vs global state (filters, FX):

## Parameter table

Every automatable parameter, one row each. Smoothing = the per-sample
smoothing time applied (e.g. `5 ms`, `log 50 ms`); `none` only for
non-audio-path params.

| Name | Type | Range | Default | Unit | Automatable | Smoothed | Skew |
|---|---|---|---|---|---|---|---|
| | | | | | yes | | |
| | | | | | yes | | |

Skew notes (which params are log/skewed and why — audio-rate freq/time
params almost always are):

## Modulation routing

| Source | Destination | Amount range | Notes |
|---|---|---|---|
| e.g. Env2 | filter cutoff | ±2 oct | |
| e.g. Vel | drive | 0–50 % | |

Internal modulation (LFO count, shapes, sync) + external (MIDI CC, MPE):

## State & presets

| What | Persists | Format |
|---|---|---|
| All parameter values | yes | host state |
| Wavetables/samples | | embedded / referenced path |
| Presets | | factory n / user location |

Sample-rate independence: which state is rate-derived (all coefficient math
must be) and what a rate change triggers (recompute coeff, keep phase?):

## GUI scope

| Widget | Parameter(s) | Notes |
|---|---|---|
| knob ×N | | double-click = default, scroll fine |
| switch | | |
| display | | |

Layout sketch (ASCII or paste):

```
<editor layout, approximate logical px size>
```

## Performance budget

| Metric | Target | How measured |
|---|---|---|
| CPU @ 48 kHz, 128 buf, 8 voices | < X % of one core | host meter / profiler |
| Latency added | 0 (no PDC) | |
| Memory | | |
| Denormal protection | FTZ/DAZ or add-noise | |

## Validation plan

- [ ] pluginval strictness level ___ (default 5), all formats
- [ ] Automation sweep per parameter (record 10 s sweeps, no zipper/click)
- [ ] All-notes-off / panic behavior
- [ ] Sample rates 44.1 / 48 / 96 kHz identical sound
- [ ] Buffer sizes 32 / 128 / 1024 identical sound
- [ ] Session save/reload restores all state
- [ ] Ear test checklist (list the specific claims to verify by ear):

## Out of scope

Explicitly NOT in v1 (prevents scope creep; each item becomes a follow-up):

-
-
