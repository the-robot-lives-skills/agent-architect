# Patch Design Worksheet — <patch name>

Fill every section before authoring. One worksheet per patch.

## Intent

| Field | Value |
|---|---|
| Role (lead / pad / pluck / bass / texture) | |
| Genre + tempo + key | |
| Reference sound (link or description) | |
| Mix context (dense / sparse; what it must not fight) | |
| Performance (one-shot / held / velocity behavior / mod-wheel) | |
| Character words (3–5 adjectives) | |

Design tension (one line: what must be balanced, e.g. "bright but not harsh
in a dense mix"):

## Route selection

| Candidate route | Pros | Cons | Verdict |
|---|---|---|---|
| | | | |
| | | | |
| | | | |

**Chosen route:** ______________
**Why (one sentence):**

## Parameter plan

| Module | Param | Value | Why |
|---|---|---|---|
| Osc1 | | | |
| Osc2 / FM op | | | |
| Filter | | | |
| Env1 (amp) | A / D / S / R | | |
| Env2 (mod) | | | |
| LFO / mod matrix | | | |
| FX chain | | | |
| Voice (poly / level) | | | |

## Ecosystem translation

How the route maps to the target's actual modules (Vital modules, synth
voice blocks, SFZ regions...). Fill only for the chosen target.

| Route element | Target module/control | Notes / gotchas |
|---|---|---|
| | | |
| | | |

**Verify-first note:** if the target uses a file format (.vitalpatch, .sfz,
.fxp), export a reference from the real tool BEFORE writing anything, and
record the reference path here:
`<path to exported reference file>`

## Verification plan

Ear test:
- [ ] Attack/transient reads as intended
- [ ] Decay/sustain length matches the spec (±10 %)
- [ ] No aliasing / harshness at the top of the keyboard
- [ ] Sits in the intended mix context (render with a reference loop)
- [ ] Performance behavior (velocity, mod) survives save/load

File check (if applicable):
- [ ] `jq empty <file>` or equivalent passes
- [ ] Loads in the target without silent fallback to default
- [ ] Minimal-diff vs the exported reference

## Iteration log

| # | What changed | Why | Result (better/worse/neutral) |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
