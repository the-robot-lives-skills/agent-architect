# INTRODUCTION — nrp-launch

Canonical I/O contract for this run plan.

## Inputs a run needs

| Input | Required | What it is |
|---|---|---|
| `product` | yes | The product launching; the run's working directory should be its repo/project root |
| `launch_date` | no | Target T-0 date (default: "TBD — set during m2 Prepare") |
| `channels_note` | no | Channels already committed (default: "unpicked — chosen in m1/m2, 2 primary + 1 experimental") |

## Artifacts a run outputs

| Artifact | Path (relative to working directory) | Gate |
|---|---|---|
| positioning | `marketing/positioning.md` | m1 |
| launch checklist | `marketing/launch-checklist.md` | m1, m2, m5 |
| announcement set | `marketing/announcements.md` | m2 |
| press kit | `marketing/press-kit.md` | m2 |
| soft-launch log | `marketing/soft-launch-log.md` | m3 |
| launch record | `{runs_dir}/launch-record.md` | m4 |
| retro | `marketing/launch-retro.md` | m5 |

Run-scoped records (creative approval, intake notes, dry-run notes, launch record) land
beside the run log in `{runs_dir}`.

## Milestones

1. **m1 Position (Phase 0)** — positioning statement + message hierarchy; launch type
   and channels chosen and recorded
2. **m2 Prepare (T-30 → T-7)** — dated checklist, announcement set, press kit, UTMs,
   and the creative mockup approval gate
3. **m3 Soft launch (T-7 → T-0)** — cohort recruited, feedback loop run, quotes banked,
   dry-run clean
4. **m4 Main launch (T-0 → T+3)** — publish consent gate; live record with tagged URLs;
   founder presence logged
5. **m5 Sustain & retro (T+7 →)** — sustain cadence planned; retro with
   actual-vs-target metrics and carry-forward changes

## The readiness gate

`bundled/readiness.sh` (stdlib sh + awk, four modes) is the m2–m5 verifier:

- `announce` — release post + ≥2 channel sections; every `## ` section carries a
  `utm_` link
- `soft` — ≥3 `- Feedback:` entries and ≥3 `- Quote:` entries
- `live` — ≥2 `- Live URL:` lines, every one UTM-tagged
- `retro` — metrics table (header + separator + ≥3 data rows) plus a carry-forward entry

Deleting any one UTM line, quote, or metric row flips the gate — that is the anti-vibes
property. Requires `awk` (required CLI utility; BLOCKED_UTILITY + install hint when
missing).

## Failure & resume

Steps rewrite their artifacts in full (never append) except the two that are honestly
non-idempotent: s8 re-asks the user (approval is per-direction, not replayable) and
s12/s13 post or append to a live record (re-execution risks duplicate posts) — resume
re-verifies those via `done_when` instead of re-executing. m4 gates repair once then
escalate (after publish, retries are riskier than a human); everything else keeps the
defaults. Every escalation comes back to a person.

## Skills leveraged (advisory, all with fallbacks)

marketing (the source workflow: positioning, launch playbook, UTM discipline, mockup
gate) · content-generator (copy drafting) · seo-guru (pre-publish SEO/AEO pass). Absent
skills degrade the run and are logged; they never block it.

## Handoff

On COMPLETE the runner suggests **nrp-release-promote** when the launch centers on a
product release; nrp-seo-baseline is the natural post-launch hardening pass.
