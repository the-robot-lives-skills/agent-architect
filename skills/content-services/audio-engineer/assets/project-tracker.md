# Project Tracker — <project name>

One tracker per skill project. Keep the status table current on every work
session; the phase checklist and decision log grow as decisions land.

## Status

| Deliverable | Owner | Status | Notes |
|---|---|---|---|
| Spec (worksheet / template filled) | | not-started | |
| Route/framework decision | | not-started | |
| Skeleton scaffolded | | not-started | |
| Core DSP / content | | not-started | |
| GUI / UX | | not-started | |
| Validation pass (pluginval / ear test / render) | | not-started | |
| Docs + examples | | not-started | |
| Release bundle | | not-started | |

Statuses: `not-started · in-progress · blocked · done`.

## Phase checklist

### 1. Discovery
- [ ] User intent captured (role, genre/reference, mix context, delivery)
- [ ] Constraints listed (formats, hosts, OS targets, latency budget)
- [ ] Out-of-scope list agreed

### 2. Architecture
- [ ] Route chosen (synth vs sample vs patch authoring vs hybrid) — logged
- [ ] Framework chosen (nih-plug / JUCE / SFZ / Vital / other) — logged
- [ ] Voice/module diagram sketched
- [ ] Parameter table drafted (types, ranges, defaults, smoothing)

### 3. Scaffold
- [ ] Project skeleton builds from a clean checkout
- [ ] CI/build command documented in this tracker's Notes column
- [ ] Placeholder parameters load in a host

### 4. Content
- [ ] DSP / patches / samples implemented to spec
- [ ] Parameter smoothing + automation behavior done
- [ ] State save/load done (if applicable)

### 5. Validation
- [ ] pluginval at agreed strictness (plugins) / render test (kits)
- [ ] Automation sweep clean
- [ ] Ear-test checklist passed
- [ ] Sample-rate / sample-buffer independence verified

## Decision log

| # | Date | Decision | Alternatives considered | Reason | Revisit if |
|---|---|---|---|---|---|
| 1 | | | | | |
| 2 | | | | | |

## Blockers

| Blocker | Since | Needs | Escalated |
|---|---|---|---|
| | | | |
