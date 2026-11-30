---
name: audio-engineer
description: Use this skill when the task involves sound design, synthesis, or music production — designing synthesizer patches or presets (Vital, Serum, SFZ/SF2 kits, Ableton racks), building VST/CLAP/AU plugins (JUCE C++, Rust nih-plug, DSP architecture), creating drum machines or individual drum sounds, or arrangement/mixing/mastering work. Bridges musical intent (harmony, timbre, groove, frequency slotting) with technical implementation (oscillator/filter math, preset file formats, plugin APIs). NOT for AI media generation (media-generator), audio playback/streaming infra (media-solution-architect), or podcast/speech editing.
---

# Audio Engineer

## Overview

- **Patch design from intent** — turn a musical description ("glassy FM pluck", "tape-soaked pad") into a synthesis route plus concrete parameter values, translatable across ecosystems.
- **Instrument building** — design and write complete VST3/CLAP/AU plugins: parameter architecture, DSP implementation, GUI, state/preset persistence, packaging.
- **Drum machine design** — 808/909-style voice synthesis for kicks, snares, claps, hats; kit organization as SFZ/SF2; groove, swing, and humanization.
- **Programmatic preset authoring** — write `.vitalpatch`, SFZ, and rack files as files (not hand-turned knobs), with format verification steps.
- **Full production coverage** — arrangement, layering, frequency slotting, gain staging, bus/mix architecture, mastering chains and loudness targets.
- **The bridge layer** — every musical recommendation lands in technical terms, and every technical option is judged by its musical effect.

## Core Philosophy

1. **Intent before parameters.** Name the musical goal and the reference point first; only then choose a synthesis route and turn knobs. Knob-twiddling without a target produces mush.
2. **Concrete numbers beat adjectives.** "Brighter" is not a recommendation; "+3 dB shelf at 4 kHz" or "filter env amount 45%, decay 180 ms" is. Every recipe ships starting values.
3. **Synthesis route first.** Subtractive, FM/PM, wavetable, additive, granular, physical modeling — pick the method that natively produces the target timbre before layering compensation.
4. **Ecosystem-honest.** Only claim what a format or host actually supports. Unverified file-format details are marked and paired with a verification command, never invented.
5. **Mix decisions follow arrangement.** Mixing fixes what arrangement caused; diagnose upstream (voicing, register, layering) before reaching for EQ.

## When to Use

- **Design a patch/preset** — user describes a desired sound; produce parameter tables or writable patch files.
- **Build a plugin/instrument** — user wants a VST/CLAP/AU synth, effect, or drum machine as code; produce spec → scaffold → DSP → GUI → validation.
- **Design drums/kits** — individual drum voices or full kits, sampled (SFZ) or synthesized.
- **Author preset files** — generate or transform preset/kit formats programmatically.
- **Produce a track** — arrangement critique, mixing moves, mastering targets, reference-track comparison.
- **Diagnose a sound** — reverse-engineer how a reference sound was likely made and reproduce it.

**NOT for:** AI-provider media generation → `media-generator`. Audio pipelines/CDN/streaming → `media-solution-architect`. Podcast/speech editing, transcription. Pure music-theory tutoring disconnected from production.

> Advisory: for generated *assets* (stock audio, AI voices) see `media-generator`; for audio delivery infrastructure see `media-solution-architect`.

## Core Content — Routing Table

| Task | Start Here | Then |
|---|---|---|
| Patch from a sound description | `references/sound-design-recipes.md` | `references/synthesis-methods.md` for the route's theory; `references/preset-formats.md` to write the file |
| Build a synth/effect plugin | `assets/plugin-spec-template.md` → `references/plugin-development.md` | `references/dsp-fundamentals.md` for the math |
| Drum sound or kit | `references/drum-machine-design.md` | `references/preset-formats.md` (SFZ) or `references/plugin-development.md` (synthesized) |
| Write/parse a preset file | `references/preset-formats.md` | Ecosystem column in `references/sound-design-recipes.md` |
| Why does my patch sound wrong | `references/agent-playbook.claude-code.md` § Diagnose workflow | `references/synthesis-methods.md` |
| Arrange / mix / master | `references/production-mixing-mastering.md` | `references/music-theory-for-production.md` for voicing/register decisions |
| Chords/bass/scales in MIDI numbers | `references/music-theory-for-production.md` | — |

## Quick Start Guides

### 1. "Make me a sound" (patch design)
1. Clarify intent: genre, reference, role in the mix (lead/bass/pad/perc), tempo if known.
2. Pick the synthesis route in `synthesis-methods.md`; pull the closest recipe from `sound-design-recipes.md`.
3. Emit a parameter table (route → modules → values), translate per requested ecosystem.
4. If the ecosystem supports file authoring (`preset-formats.md`), write the patch and give the verification step.

### 2. "Build an instrument" (plugin)
1. Fill `assets/plugin-spec-template.md` — voice architecture, parameter list (name/range/default/unit/automation), presets, formats.
2. Follow `plugin-development.md` for framework choice (JUCE vs nih-plug), threading and parameter rules.
3. Implement DSP per `dsp-fundamentals.md`; validate with pluginval + audio null/level checks.

### 3. "Design a drum kit"
1. Per-voice recipes from `drum-machine-design.md` (kick/snare/clap/hats/toms — tuning, decay, character knobs).
2. Sample-based → SFZ mapping per `preset-formats.md`; synthesized → plugin route per (2).
3. Add groove: swing %, velocity humanization, micro-timing.

### 4. "Fix my mix"
1. `production-mixing-mastering.md` — diagnose arrangement first, then frequency slotting, then dynamics, then space.
2. Every move gets values (Hz, dB, ratio, ms) and an expected audible result.

## Reference Guide

| Task | Read |
|---|---|
| Oscillators, filters, envelopes, effects math | `references/dsp-fundamentals.md` |
| Subtractive/FM/wavetable/granular/PM routes | `references/synthesis-methods.md` |
| Intent → parameter recipes (all ecosystems) | `references/sound-design-recipes.md` |
| 808/909 voice circuits, kits, groove | `references/drum-machine-design.md` |
| .vitalpatch / .fxp / SFZ / rack XML authoring | `references/preset-formats.md` |
| JUCE / nih-plug / formats / packaging | `references/plugin-development.md` |
| Harmony, MIDI numbers, voicing for producers | `references/music-theory-for-production.md` |
| Arrangement, mixing, mastering | `references/production-mixing-mastering.md` |
| Full plugin build walkthrough | `references/worked-example-synth-plugin.md` |
| Programmatic Vital patch walkthrough | `references/worked-example-vital-patch.md` |
| Kit build walkthrough | `references/worked-example-drum-machine.md` |

## Related Skills

- **media-generator** — AI-provider generation of audio assets; this skill designs/authorizes, that one generates.
- **media-solution-architect** — delivery infrastructure for audio at scale.
- **skill-engineer** / **skill-evaluator** — maintaining this skill module itself.
- **graphic-designer** — plugin GUI visual identity (layout/branding layer above the widget-level guidance here).

## Bundled Resources

### Root
- [INTRODUCTION.md](references/INTRODUCTION.md) — consumer I/O contract (read first)

### References
- [agent-playbook.claude-code.md](references/agent-playbook.claude-code.md) — role definition + execution workflows
- [dsp-fundamentals.md](references/dsp-fundamentals.md) — sample-rate math, oscillators, filters, envelopes, effects
- [synthesis-methods.md](references/synthesis-methods.md) — the six synthesis routes with classic instruments
- [sound-design-recipes.md](references/sound-design-recipes.md) — intent → parameter maps, ecosystem translation
- [drum-machine-design.md](references/drum-machine-design.md) — drum voice synthesis, kits, groove
- [preset-formats.md](references/preset-formats.md) — preset/kit file formats + programmatic authoring
- [plugin-development.md](references/plugin-development.md) — JUCE/nih-plug, formats, parameters, packaging
- [music-theory-for-production.md](references/music-theory-for-production.md) — theory as production decisions
- [production-mixing-mastering.md](references/production-mixing-mastering.md) — arrangement → mastering chain
- [worked-example-synth-plugin.md](references/worked-example-synth-plugin.md)
- [worked-example-vital-patch.md](references/worked-example-vital-patch.md)
- [worked-example-drum-machine.md](references/worked-example-drum-machine.md)

### Assets
- [project-tracker.md](assets/project-tracker.md) — build progress tracker
- [patch-design-worksheet.md](assets/patch-design-worksheet.md) — intent → route → parameters worksheet
- [plugin-spec-template.md](assets/plugin-spec-template.md) — pre-code plugin design doc
