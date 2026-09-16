# INTRODUCTION — nrp-ppc-campaign

Canonical I/O contract for this run plan. **Status: speculative template** — no fleet
precedent; the first run IS the pilot and its findings feed the next version.

## Inputs a run needs

| Input | Required | What it is |
|---|---|---|
| `landing_url` | yes | The live, already-proven landing page the ads point at (working directory should be its product/project root) |
| `platform` | yes | `google-ads \| meta \| other` |
| `daily_budget_cap` | yes | Hard daily spend cap in account currency (plain number) — the plan refuses to run without one |
| `conversion_event` | yes | The conversion event spend is judged against (e.g. `signup_completed`, `purchase`) |
| `monitor_days` | no | Bounded post-launch monitoring window (default 7) |

## Artifacts a run outputs

| Artifact | Path (relative to working directory) | Gate |
|---|---|---|
| audience brief | `marketing/ppc/audience-brief.md` | m1 |
| creative brief | `marketing/ppc/creative-brief.md` | m1 |
| tracking verification | `{runs_dir}/tracking-verification.md` | m2 (NO-GO) |
| campaign settings | `marketing/ppc/campaign-settings.md` | m3 |
| spend log | `{runs_dir}/spend-log.csv` | m4 |
| campaign record | `{runs_dir}/campaign-record.md` | m4, m6 |
| kill/scale review | `marketing/ppc/scale-kill-review.md` | m5 |
| retro | `marketing/ppc/campaign-retro.md` | m6 |

Run-scoped records (intake notes, tracking verification, spend log, campaign record)
land beside the run log in `{runs_dir}`.

## Milestones

1. **m1 Audience & creative brief** — segments with evidence, ≥5 negative seeds, ≥3
   angle-differentiated variants, and the pre-declared numeric kill criteria
2. **m2 Tracking verification (NO-GO)** — UTM scheme fixed, conversion tag found
   mechanically in the live page markup; launch is forbidden without this
3. **m3 Campaign build** — settings checklist (budget = cap), user-gated platform-side
   build, build status recorded
4. **m4 Launch & budget-capped monitoring** — launch consent gate; bounded spend window
   where every daily row must stay within the cap
5. **m5 Kill/scale review** — pre-declared criteria evaluated against collected
   numbers; runner quotes them; decision carries user sign-off
6. **m6 Retro & record** — actual-vs-target metrics, learnings, plan_feedback routed to
   this plan's next version

## The readiness gate

`bundled/ppc-gate.sh` (stdlib sh + awk, seven modes) is the m1–m6 verifier:

- `aud` — ≥2 `- Segment:`, ≥5 `- Neg:`, ≥2 `- Kill:` lines
- `crea` — ≥3 `- Variant:` lines, every one carrying `utm_content=`
- `track` — UTM scheme (≥3 `utm_` lines), non-empty `- Tag:` line, `- Verified:` line
- `settings <cap>` — required setting lines present; daily budget equals the cap
- `pace <cap> <min_rows>` — CSV header exact; every data row spend ≤ cap; row count met
- `review` — metrics table (header + separator + ≥2 data rows) + `- Decision:` + `- Approved:`
- `retro` — metrics table ≥3 data rows + `## Learnings` + `## Plan feedback` entries

Deleting any one kill criterion, UTM tag, or cap row flips the gate — that is the
anti-vibes property. Requires `curl` and `awk` (required CLI utilities;
BLOCKED_UTILITY + install hint when missing); `jq` optional for platform JSON exports.

## Failure & resume

Artifacts are rewritten in full (never appended) except the honestly non-idempotent
steps: s7 (platform build — re-execution risks duplicate campaigns; resume re-verifies
the build status line), s8 (launch — same; the step verifies and records the actual
state instead of re-launching), s9 (spend log appends one row per day), and s10 (the
decision is per-run, not replayable). m4 keeps `repair_attempts: 1` — after launch,
retries are riskier than a human. Every escalation comes back to a person.

## Skills leveraged (advisory, all with fallbacks)

marketing (variant design, UTM discipline, experiment close-out) · market-intelligence
(audience evidence). Absent skills degrade the run and are logged; they never block it.
