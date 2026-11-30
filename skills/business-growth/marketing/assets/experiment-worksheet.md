# Experiment Worksheet — {Product} Landing Page

> Copy to `marketing/{product}/experiment-plan.md` and fill. One worksheet per
> experiment (one dimension family). See `references/landing-experimentation.md`.

## 1. Frame

| Field | Value |
|-------|-------|
| Product / base page URL | |
| Dimension family | copy / layout-style / price-scheme (copy includes voice/tone: register, jargon density, CTA verb style) |
| Voice profile baseline | `Voice profile: {audience_id}` from `marketing-overview.yaml` — control arm's card |
| Hypothesis | (e.g. "anchored pricing copy lifts CTA click-through ≥15%") |
| Primary metric | CTA click / signup / activation |
| Guardrail metric | bounce rate, trial→paid, page perf |
| Type | bandit (Thompson) / fixed A/B (why: …) |
| Start date / min-sample gate | (… or 2 weeks, whichever later) |

## 2. Variant Matrix

| Arm id | Dimension value | Notes / owner |
|--------|-----------------|---------------|
| `lp-{yyyy-mm}-{dim}-a` (control) | current default | — |
| `lp-{yyyy-mm}-{dim}-b` | | copy: this skill · layout: UXE · price: monetization-strategy |
| `lp-{yyyy-mm}-{dim}-c` | | |
| `lp-{yyyy-mm}-{dim}-d` | | |

Copy source: `marketing/{product}/positioning.md` · price schemes proposed by: …
(`PROOF NEEDED` if a scheme is not confirmed purchasable)

## 3. Assignment & URLs

| Field | Value |
|-------|-------|
| Differentiation strategy | subdomain / path / query param (why) |
| Variant URL per arm | |
| Canonical target (all arms) | |
| Consent mechanism | banner provider/implementation (UXE) — **gate precedes any cookie** |
| Cookie spec | `lpvariant=<arm>; SameSite=Lax; Max-Age=2592000` (post-consent only) |
| No-consent fallback | salted IP-hash (privacy-reviewed) / per-request random |

## 4. Sources & Social

| Source | Inbound URL pattern (UTMs) | Shared-URL variant encoding |
|--------|----------------------------|------------------------------|
| x | ?utm_source=x&utm_campaign=lp-{yyyy-mm}-{dim}&lp={arm} | OG tags = variant headline |
| reddit | | |
| hn | | |
| newsletter | | |

OG/meta check per arm: [ ] preview card matches arm copy [ ] canonical set
[ ] URL param overrides cookie in assignment precedence

## 5. Event Schema (for UXE implementation)

`view → variant_assigned → cta_click → signup → activation`
Tags on every event: `{variant_id, utm_source, consent_state}` — no PII.

## 6. Close-Out

| Field | Value |
|-------|-------|
| Winner arm / date | |
| Per-source agreement? | (winner direction holds across primary sources? Y/N) |
| Action | promote to base page · retire arm URLs (redirects) · retro entry |
| Positioning update | winning copy folded into `marketing/{product}/positioning.md`? Y/N |
| Overview write-back | result logged in `marketing-overview.yaml` (`experiments[]`); winning voice variant → update `audiences[].voice` card? Y/N |
| Next dimension queued | |
