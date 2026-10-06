# audio-engineer — Consumer Contract

Read this before `SKILL.md`. It is the I/O contract: what this skill is for, what it expects, and what it produces.

## What it is

A Claude Code skill for **sound design, instrument building, and music production** — covering both sides of the craft: the musical (synthesis routes, timbre, harmony, groove, arrangement, mixing) and the technical (DSP theory, plugin architecture, preset file formats, programmatic patch authoring).

## When to reach for it

- You need to design a synthesizer patch or preset from a musical description ("warm evolving pad", "punchy 808 with pitch glide").
- You need to build an actual instrument — a VST3/CLAP/AU plugin, synthesizer, or drum machine — as source code (JUCE C++, Rust nih-plug).
- You need to design drum sounds or a full kit (808/909-style voice synthesis, SFZ/SF2 mapping, groove and swing).
- You need to author or manipulate preset/kit files programmatically (`.vitalpatch`, `.fxp`, SFZ text, Ableton rack XML).
- You need production judgment: arrangement, layering, frequency slotting, gain staging, bus architecture, mixing, mastering targets.

## Inputs

- A musical intent, sound description, or reference track/sound ("like the kick on X").
- Optionally: a target ecosystem (Vital, Serum, Ableton, SFZ/FOSS, or custom plugin).
- Optionally: a plugin spec or existing plugin codebase to extend.
- Optionally: a mix/arrangement to critique.

## Outputs

- Patch designs as concrete parameter tables (oscillator/filter/envelope/modulation values per ecosystem).
- Writable preset and kit files where the format supports programmatic authoring (Vital patches, SFZ kits, rack XML), with verification steps.
- Plugin source code and design specs (parameter maps, DSP block diagrams, build/test instructions).
- Production recommendations with specific values (EQ moves in Hz/dB, compression ratios, LUFS targets).

## What it assumes

- Knowledge work (design, recipes, theory) is self-contained — no toolchain needed.
- Plugin *builds* assume the relevant toolchain on the machine (Xcode/MSVC + CMake for JUCE; Rust for nih-plug). The skill designs and writes code; it does not install toolchains.
- Audio *rendering* for verification (bouncing audio, spectral checks) benefits from `ffmpeg`/`sox` + any DAW, but every recommendation is checkable by ear alone.

## What it is NOT

- Not an AI media-generation driver — generating music/voice via providers is `media-generator`.
- Not audio playback/streaming/encoding infrastructure — that is `media-solution-architect`.
- Not a podcast/speech-editing or transcription tool.
- Not a musicology tutor — theory is covered only as it informs production and sound-design decisions.
