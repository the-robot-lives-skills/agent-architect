# marketing-overview.yaml — Product Marketing Overview

`marketing-overview.yaml` is a per-product file living at the **product repo root**. It is the shared source of truth for **all go-to-market work** — landing copy, UX and design decisions, ads, campaigns, social, email, launches, PR, and A/B/bandit experiments — so every discipline reads one definition of who the product is for, how it speaks, and what has been learned.

The **marketing skill owns this file**. Other skills (user-experience-engineer, graphic-designer, content-generator, conversion-engineer, media-generator, seo-guru) **read** it and **propose changes** — they never overwrite marketing-owned fields directly (see "Consumer Rules").

## Lifecycle Rules

1. **Before any marketing or copy task, look for the file** at the product repo root.
2. **Missing → create it** from the brief, README, live site, and existing personas; flag every unverified value as an assumption (in `assumptions:`) rather than inventing. Fill the schema's shape; empty optional sections may be omitted until known.
3. **Present → read it first**, and reuse its audiences, voice profiles, positioning, demo, and campaign/ads rules instead of re-deriving them per task.
4. **Update when work reveals new facts** — a launch retro, an experiment result, a support-ticket phrase worth adding to a voice card, a new competitor. Write outcomes and learnings back: campaign results into `campaigns[]`, experiment outcomes into `experiments[]`, launch outcomes into `launches[]`.
5. The **Audience & Voice Profile** step (`audience-voice-profiling.md`) reads its audience data from this file and writes derived voice profiles back into `audiences[].voice` — copy, UX, and design all cite the same profiles.

## Hard Rule — No Secrets

**Never store secrets, passwords, tokens, API keys, or connection strings in this file.** Credentials appear **only as a reference to a secret-store key NAME** (`credentials_ref`), resolvable via the house secret tooling (dc / Infisical). Example: `credentials_ref: services.demo_admin_password` — never the value. This file is committed to the product repo; treat anything pasted into it as public.

## Field Reference

Top-level keys (optional sections may be omitted until known; see [`../assets/marketing-overview.template.yaml`](../assets/marketing-overview.template.yaml) for the fillable form):

| Section | Fields | Notes |
|---------|--------|-------|
| `schema_version` | string | Bump on structural changes to this schema |
| `updated` | date | Last-write date, updated on every edit |
| `product` | `name`, `one_liner`, `category`, `stage` (`idea`/`private_beta`/`public_beta`/`launched`/`mature`), `urls{site, app, docs, repo}` | The stable identity other skills read |
| `positioning` | `problem`, `solution`, `differentiators[]`, `category_frame`, `competitors[]{name, how_we_differ}` | Mirrors `positioning-and-messaging.md`; the one-liner here is canonical — derived copy may compress it, never contradict it |
| `audiences[]` | `id`, `name`, `primary` (bool), `jtbd`, `awareness_stage`, `sophistication`, `pains[]`, `desires[]`, `objections[]`, `channels[]`, `voice{…}` | One entry per segment. `primary: true` marks the default audience for mixed-audience pages. `voice{}` is the Voice Profile card fields: `register`, `tone` (+ per-section shifts), `reading_level`, `pov`, `jargon_use[]`, `jargon_avoid[]`, `colloquialisms_use[]`, `colloquialisms_avoid[]`, `locale`, `humor`, `emoji`, `taboo_phrases[]`, `trusted_proof`, `cta_style`, `sample_lines[]`, `wrong_voice_example`, `evidence_flags` (`researched`/`ASSUMED` per rule) |
| `value_props[]` | `audience_id`, `claim`, `proof` | Claim ⇄ proof pairs; a claim without proof is a `PROOF NEEDED` marker, not copy |
| `proof_points` | `metrics[]`, `testimonials[]`, `logos[]`, `case_studies[]` | Honest, citable proof inventory; feeds every "proof" slot |
| `demo` | `url`, `environment` (`sandbox`/`prod`), `how_to_access`, `credentials_ref` (**key NAME only**), `script_steps[]`, `key_flows[]`, `aha_moment`, `duration`, `video_url`, `reset_notes`, `known_gotchas[]` | What the demo skill/copy references; the 60-120s demo script in `announcement-writing.md` derives from `script_steps` + `aha_moment` |
| `ctas` | `primary`, `secondary` | Canonical call-to-action verbs per the voice profile |
| `brand` | `voice_summary`, `visual_refs[]`, `styleguide` (theme/styleguide ref), `do_not_say[]` | The one-paragraph voice + visual pointers graphic-designer and media-generator read |
| `channels[]` | channel entries the product actually works | Mirrors the Channel Selection table in `SKILL.md` |
| `campaigns[]` | `id`, `name`, `goal`, `audience_ids[]`, `channels[]`, `status`, `start`/`end` dates, `offer`, `key_message`, `creative_refs[]`, `results`/`metrics`, `learnings[]` | All paid/organic campaign runs — ads, launches-as-campaigns, social pushes. `learnings` is mandatory at close-out; this is how campaign knowledge survives the operator's memory |
| `ads` | `platforms[]`, `ad_accounts_ref` (**key NAME only**), `audience_targeting{audience_id: {interests[], keywords[], lookalikes[], geo[], exclusions[]}}`, `budget_notes`, `ad_copy_rules{char_limits per platform, claims_to_avoid[], policy_sensitive_terms[]}`, `best_performing[]{creative, metric}` | Ads work reads targeting + copy rules before drafting any ad; results feed `best_performing` |
| `launches[]` | per-launch record: type, date, channels, outcome, retro ref | Launch history; the next launch reads the last one first |
| `experiments[]` | `hypothesis`, `variant` summary, `result`, `decision` | A/B and bandit close-outs (`landing-experimentation.md` step 4) land here so the winning copy/tone updates propagate |
| `open_questions[]` | question, raised-by, date | Decisions pending user input; the durable queue |
| `assumptions[]` | assumption, where it appears, date | Every unverified value — explicit, reviewable, upgradeable to fact |

## Consumer Rules (for non-marketing skills)

- **Read first**: before copy, UX, design, media, SEO, or campaign work on a product, read `marketing-overview.yaml` at the product repo root if present — take audiences, voice, demo, positioning, and ads/campaign rules from it rather than re-deriving.
- **Create collaboratively**: if it's missing and your work needs it, note the gap to the operator / marketing skill rather than inventing a conflicting definition.
- **Propose, don't overwrite**: marketing-owned fields (positioning, audiences, voice, campaigns, ads, experiments) are changed by the marketing skill. Another discipline with a correction (e.g. design spots a stale visual ref) proposes the change; it lands via the marketing skill.
- **Write-back is welcome for outcomes**: measured results and learnings relevant to marketing (an ad's CTR, a page's conversion delta) belong in `campaigns[]`/`experiments[]` — add them or hand them to the marketing skill.

## Relationship to Working Files

- `marketing/{product}/messaging-worksheet.md`, `positioning.md`, `experiment-plan.md`, and retro files remain the working documents; **`marketing-overview.yaml` holds the durable, cross-discipline state**. When a working file concludes (worksheet signed off, experiment closed), its durable conclusions are written back here.
- Voice profile cards: full prose cards may live as `marketing/{product}/voice-{audience_id}.md` for working convenience, but the canonical machine-readable form is `audiences[].voice` in this file — keep them in sync, file wins.
