# Design Project Tracker

Simple phase tracker for a design effort. One row per work item; phases flow **direction → system → draft → critique loop → sign-off**, with hard gates between them: no draft before the system exists, no sign-off before the critique loop converges (no new Blocking findings in a round).

Copy this file to the project and fill it in. Statuses: `todo` / `doing` / `blocked` / `done`. Blocked items need a reason and an owner.

---

## Project header

| Field | Value |
|---|---|
| Project | `<name>` |
| Audience & style family | `<audience>` — `<family/blend>` per demographic-style-mapping.md |
| Brand constraints | `<link or "TBD — resolve in direction phase">` |
| Deliverables | `<e.g. landing page, OG image cascade, icon set>` |

## Phase 1 — Direction

*Exit gate: style family chosen with mechanism + evidence; brand constraints resolved; every deliverable has a declared medium and focal intent.*

| Item | Status | Owner | Notes / evidence |
|---|---|---|---|
| Audience description extracted from brief | | | |
| Style family picked (decision written: family, mechanism, evidence) | | | |
| Brand constraints sourced (palette hexes, type stack) | | | |
| Per-deliverable medium + focal point declared | | | |
| Reference/mood collected (if applicable) | | | |

## Phase 2 — System

*Exit gate: tokens defined — without these, drafts can't pass U4/U5/U8/U9.*

| Item | Status | Owner | Notes |
|---|---|---|---|
| Palette (hexes + roles: ground/surface/text/accent/semantic) | | | |
| Type stack + scale ladder (families ≤3, ratio stated) | | | |
| Spacing scale + radius set | | | |
| Icon style declaration (grid, stroke, fill mode) | | | |
| Shared media style block authored (for asset cascades — see media-tool-integration.md) | | | |

## Phase 3 — Draft

| Deliverable | Status | Owner | Notes |
|---|---|---|---|
| `<deliverable 1>` | | | |
| `<deliverable 2>` | | | |
| Generated assets (via .media.prompt; eval-passed ≠ done) | | | |

## Phase 4 — Critique loop

*Each round: run design-critique-template.md, fix, re-critique. Loop converges when a round produces zero new Blocking findings. Max ~3 rounds before escalating (scope or constraints problem, not polish problem).*

| Round | Date | Blocking found | Blocking fixed | Advisory | Converged? |
|---|---|---|---|---|---|
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |

## Phase 5 — Sign-off

*Gate: assets/signoff-scorecard.md filled per artifact. Any Blocking fail ⇒ No-ship ⇒ back to Phase 4.*

| Artifact | Scorecard | Verdict | Date | Signer |
|---|---|---|---|---|
| `<artifact>` | `<link to filled scorecard>` | `<Ship / No-ship>` | | |

## Blocked / decisions log

| Date | Item | Blocker / decision | Resolved? |
|---|---|---|---|
| | | | |
