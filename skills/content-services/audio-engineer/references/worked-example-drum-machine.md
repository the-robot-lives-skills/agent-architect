# Worked Example — 909-Style Drum Machine, Two Ways

Building a four-voice kit (kick / snare / clap / closed hat) twice: once as a
sample-based SFZ kit, once as synthesized voices feeding the plugin route.
Then a groove pass with style-specific swing/velocity, then validation.

Cross-refs: `worked-example-synth-plugin.md` (voice DSP route),
`preset-formats.md` §2 (SFZ authoring guide), `drum-machine-design.md` §5 (groove).

---

## 1. Voice specs

| Voice | Core | Tuning | Envelope | Character target |
|---|---|---|---|---|
| Kick | sine sweep 150→45 Hz + click transient | fixed | amp exp decay ~350 ms, click 8 ms | 909: tight, woody, short body |
| Snare | tone burst ~180 Hz + filtered noise | fixed | tone 120 ms, noise 220 ms | papery top, dry body |
| Clap | 3–4 filtered noise bursts 9 ms apart + tail | fixed | per-burst 60 ms | 909: hollow, mid-forward |
| Closed hat | highpassed metallic mix (square ring-mod family or filtered noise) | fixed | 50 ms decay, no choke open-hat interplay needed v1 | tick with slight tonal body |

Decision: build **both** a sample kit (for DAW drop-in, fastest to ship) and
the synth voices (for a knobbed plugin later). Same specs drive both.

---

## 2A. Sample-based kit (SFZ)

File layout:

```
ninetoy-kit/
├── kit.sfz
└── samples/
    ├── kick_1.wav        # placeholder paths — drop real renders here
    ├── kick_2.wav        # round-robin variant
    ├── snare_1.wav
    ├── snare_2.wav
    ├── clap_1.wav
    ├── clap_2.wav
    └── ch_1.wav
```

Complete `kit.sfz` for a 4-voice kit, 2 round-robins per voice, clap and
closed hat in a choke group so an open hat (added later, group 11) cuts the
closed hat:

```
<global> loop_mode=no_loop ampeg_release=0.02

// ---------------- KICK (group 1) ----------------
<region> sample=samples/kick_1.wav key=36 seq_length=2 seq_position=1
         lovel=0 hivel=127 group=1 off_by=1
<region> sample=samples/kick_2.wav key=36 seq_length=2 seq_position=2
         lovel=0 hivel=127 group=1 off_by=1

// ---------------- SNARE (group 2) ----------------
<region> sample=samples/snare_1.wav key=38 seq_length=2 seq_position=1
         lovel=0 hivel=127 group=2
<region> sample=samples/snare_2.wav key=38 seq_length=2 seq_position=2
         lovel=0 hivel=127 group=2

// ---------------- CLAP (group 3) ----------------
<region> sample=samples/clap_1.wav key=39 seq_length=2 seq_position=1
         lovel=0 hivel=127 group=3
<region> sample=samples/clap_2.wav key=39 seq_length=2 seq_position=2
         lovel=0 hivel=127 group=3

// ---------------- CLOSED HAT (group 4, choked by group 11 = open hat) --
<region> sample=samples/ch_1.wav key=42 seq_length=2 seq_position=1
         lovel=1 hivel=100 group=4 off_by=11
<region> sample=samples/ch_2.wav key=42 seq_length=2 seq_position=2
         lovel=1 hivel=100 group=4 off_by=11
// velocity-split accent layer: 101-127 uses a brighter render
<region> sample=samples/ch_1.wav key=42 seq_length=2 seq_position=1
         lovel=101 hivel=127 group=4 off_by=11 pitch_random=6
<region> sample=samples/ch_2.wav key=42 seq_length=2 seq_position=2
         lovel=101 hivel=127 group=4 off_by=11 pitch_random=6
```

SFZ notes worth knowing:
- `group` / `off_by` = choke wiring: any region in group 11 kills regions
  belonging to group 4 when it fires. Add the open-hat region as
  `group=11 off_by=4` for the full two-way choke.
- `seq_position` + `seq_length` = round-robin; keep them paired or players
  will double-fire sample 1.
- `lovel`/`hivel` = velocity split; the hat's accent layer adds
  `pitch_random` for trap-style liveliness.
- `ampeg_release` on `<global>` prevents clicks when a choke cuts a hat mid-decay.

Render test: load in a sampler host (Sforzando is the reference SFZ player;
any DAW's sampler that imports SFZ works). Trigger each key by hand, then
render a 2-bar MIDI clip through the kit and confirm: no clicks at choke
cut, round-robins alternate audibly, velocity layers split at 100/101.

---

## 2B. Synthesized kit (parameter tables for the plugin route)

Same four voices, expressed as parameters for the synth route
(cross-ref: `worked-example-synth-plugin.md` — the plugin skeleton, SVF, and
envelope math are reused per voice).

**Kick**

| Param | Type | Range | Default | Why |
|---|---|---|---|---|
| Pitch Start | Float | 80–250 Hz | 150 Hz | attack body tone |
| Pitch End | Float | 30–80 Hz | 45 Hz | fundamental the body settles to |
| Sweep Time | Float | 5–120 ms | 25 ms | 909 snap is fast |
| Decay | Float | 80–800 ms | 350 ms | body length |
| Click Level | Float | 0–100 % | 30 % | 8 ms noise/transient burst on top |
| Drive | Float | 0–100 % | 15 % | tanh, adds wood |

**Snare**

| Param | Type | Range | Default | Why |
|---|---|---|---|---|
| Tone Pitch | Float | 120–260 Hz | 180 Hz | body osc |
| Tone Decay | Float | 40–300 ms | 120 ms | shorter than noise |
| Noise Level | Float | 0–100 % | 70 % | papery top |
| Noise Filter | Float | 1–16 kHz | 6 kHz | highpass corner, shapes paper vs mud |
| Noise Decay | Float | 80–500 ms | 220 ms | |
| Snap | Float | 0–100 % | 40 % | 3 ms noise burst at the transient |

**Clap**

| Param | Type | Range | Default | Why |
|---|---|---|---|---|
| Burst Count | Int | 1–6 | 4 | the multi-burst fingerprint |
| Burst Spacing | Float | 4–15 ms | 9 ms | hollow "3 claps + tail" 909 spacing |
| Burst Decay | Float | 20–120 ms | 60 ms | |
| Filter Freq | Float | 800–4000 Hz | 1500 Hz | bandpass center — the 909 clap is mid-forward |
| Tail Decay | Float | 80–500 ms | 220 ms | last burst rings longer |

**Closed hat**

| Param | Type | Range | Default | Why |
|---|---|---|---|---|
| Decay | Float | 10–200 ms | 50 ms | tick length |
| Filter Freq | Float | 5–12 kHz | 8 kHz | highpass — remove body, keep tick |
| Tonal Mix | Float | 0–100 % | 25 % | metallic-osc vs pure noise |
| Drive | Float | 0–100 % | 10 % | |
| Accent Sensitivity | Float | 0–100 % | 60 % | how hard velocity pushes level |

Metallic source for the hat: the 808/909 family uses a ring of square
oscillators at inharmonic ratios (~2, 3, 4.16, 5.43, 6.79, 8.21 × f₀, f₀ ≈
40 Hz) summed, then heavily highpassed. A cheaper v1: filtered noise with a
narrow resonant peak ~8 kHz reads as "metallic enough" behind a mix — ship
that first, upgrade to the square-bank later.

---

## 3. Groove pass

2-bar pattern at 124 BPM (house) — 16th grid, per-hit velocity 0–127, swing
54 % on 8th-note offbeats (see `drum-machine-design.md` §5 for swing
math: offbeat 16ths delayed by (swing−50)/50 × half a 16th):

```
Step:   1e&a2e&a3e&a4e&a | 1e&a2e&a3e&a4e&a
Kick:   x . . . x . . . . . x . x . . .   x . . . x . . x . . x . . . x .
Snare:  . . . . x . . . . . . . x . . .   . . . . x . . . . . . . x . . x
Clap:   . . . . x . . . . . . . x . . .   . . . . x . . . . . . . x . . .
Hat:    x . x . x . x . x . x . x . x x   x . x . x . x . x . x . x x x .
Vel:    kick 100-115 (downbeats 118), snare/clap 105, ghost snare
        (2nd bar step 16) 45, hats 72 base with accents 96 on the
        swung offbeats
Swing:  8th-note offbeats at 54 % (house); hats additionally late by
        +3 ms as a group for "pushed back" feel
```

Trap variant (70–75 BPM half-time feel), hats with rolls:

```
Hat:    x . x x x . x x x x x x x xxxxx   x . x x x . x x xxxxx . x x x x .
        (the "xxxxx" = 32nd-note roll, velocities 60→110 rising into
         the next downbeat; swing 58 % on 16th offbeats)
Kick:   sparse, 808-style, follows the snare's mirror pockets
```

Rules of thumb applied:
- velocity carries the groove more than timing; keep timing offsets ≤ 10 ms
  except deliberate swing/rolls.
- never quantize the roll — render it from a rising velocity curve.
- one accent per beat max on hats; two reads as a mistake.

---

## 4. Validation checklist

Sample kit:
- [ ] Every key 36/38/39/42 triggers; no silence gaps
- [ ] Round-robins alternate (record 8 hits, no immediate repeat)
- [ ] Choke: closed hat cut by an (added) open hat is click-free
- [ ] Velocity layers split correctly at the boundary (test 100 vs 101)
- [ ] Sforzando + one other host render identically

Synth kit:
- [ ] Kick fundamental lands where the spec says (spectrum check: peak at
      45 Hz ±2 Hz after the sweep settles)
- [ ] Clap bursts resolve as separate hits when filtered narrow; smear
      correctly at normal playback
- [ ] Hat decay at 50 ms doesn't click at note-off (release tail covers it)
- [ ] All params automatable with no zipper (per-sample smoothing, same as
      the synth example)
- [ ] All four voices together at max velocity < −1 dBFS with headroom to
      spare

Groove:
- [ ] House loop at 124 BPM sounds "on" against a reference house loop
- [ ] Trap roll rises in velocity and lands ON the downbeat, not late
- [ ] Swing amount audible but not dragging (compare 50 % vs 58 % by ear)
- [ ] Bounce both styles to WAV and A/B against a commercial kit — you're
      checking character, not cloning
