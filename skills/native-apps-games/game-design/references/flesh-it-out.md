---
description: Expand an idea-log game seed into a full 12-section flesh/{slug}/README.md design doc.
---

# /flesh-it-out

Expand a raw game concept seed into a fully fleshed-out single-file game design document.

## Invocation

```
/flesh-it-out <slug-or-seed-path>
```

`<slug-or-seed-path>` is either:
- a concept slug (e.g. `moss-and-melancholy`) → seed read from `projects/game-workshop/idea-log/<slug>.md`, OR
- a path to a seed file, OR
- omitted → ask the user which seed to flesh.

## Authoritative process

Follow **`projects/game-workshop/FLESH-HOWTO.md`** end to end. Do not improvise the structure — that file is the source of truth for this command.

## Fallback: workshop tree absent

`FLESH-HOWTO.md`, the `aether-bloom` exemplar, and `overview.yaml` live in a `projects/game-workshop/` tree that may not exist in the current checkout. **Check for it first.** If absent, do not stop and do not go hunting for the files — say so in one line ("workshop tree not found; running self-contained path") and proceed:

1. **Concept brief:** if no seed file was given, ask the user inline for the concept — core verb/loop, differentiating hook, target audience, genre. Create the seed yourself (e.g. `flesh/<slug>/SEED.md`) so there is a record.
2. **Structure:** the 12-section table below IS the structure — use it directly. If deeper guidance is needed, derive section intent from the skill's 7-phase workflow (concept → loop/meta-loop → mechanics → world → narrative → personas/stories → monetization/production).
3. **Scale:** target the same density (~450–700 lines); without the exemplar, keep H2/H3 headings exactly as the table names them.
4. **Skip steps 5 and 6** (catalog entry, key-art PNG) — there is no `overview.yaml` schema or media pipeline to satisfy. Offer the user the catalog/key-art steps as an optional follow-up if they want to bootstrap the workshop tree.
5. Everything in **Definition of done** applies minus the `overview.yaml` and key-art items.

## What to do

1. **Read the seed** at the resolved path. Confirm it has a core verb/loop, a differentiating hook, and a target audience. If any are missing, fill them in the seed first (or ask the user) before proceeding.

2. **Scaffold:** `mkdir -p projects/game-workshop/flesh/<slug>` and create `README.md`.

3. **Use `projects/game-workshop/flesh/aether-bloom/README.md` as the structural template** — same H2/H3 headings, same density (~450–700 lines). Copy its shape, not its content.

4. **Write all 12 sections, in order:**

   | # | Section | Non-negotiables |
   |---|---------|-----------------|
   | 1 | Title & Genre | metadata table (Title, Genre, Engine, Platform, Monetization, Rating) |
   | 2 | Vision Statement | 1–2 paragraphs + one-sentence elevator pitch |
   | 3 | Core Loop | a **mermaid flowchart** + per-step breakdown table + stated session length |
   | 4 | Meta Loop | session-to-session progression + named progression axes |
   | 5 | Game Mechanics | one H3 per mechanic + a Difficulty Progression Table |
   | 6 | World Design | map structure, art-direction pillars, visual & audio progression |
   | 7 | Narrative | 8-point story spine + tone spectrum + key characters |
   | 8 | Player Personas | 3–4 personas as `### P-NNN: Name — Archetype` |
   | 9 | User Stories | 25–35 stories grouped by theme; `As a {persona}… I want… so that…`; tag persona + priority |
   | 10 | Monetization | revenue model + streams + Year-1 projection (4 scenarios) |
   | 11 | Production Plan | team/headcount + milestone timeline + budget breakdown |
   | 12 | Technical Requirements | platform specs + key technical challenges |

   No YAML frontmatter — the `## Title & Genre` table IS the metadata.

5. **Catalog it:** append an entry to `projects/game-workshop/flesh/overview.yaml` matching the existing schema (slug, title, categories, description, tags, source, genre, engine, platform, monetization_model, media_prompt, image, scores{complexity, monetization, novelty, marketability, prototype_fit, production_risk}, grade A–D, rationale). Read the rubric + grade formula at the top of `overview.yaml` and score honestly.

6. **Key art:** generate one PNG to `projects/game-workshop/flesh/browser/public/concepts/<slug>.png` using the `media_prompt` string. This is the ONLY asset a flesh concept carries — do not add `prompts/`, `assets/`, or any subfolder.

## Definition of done

All 12 sections filled with real data (no TBD/placeholder rows); core-loop mermaid renders; ≥3 personas and ≥25 user stories with consistent IDs; budget/timeline realistic; monetization tied to the engagement loop; `overview.yaml` entry with scores+grade+rationale; key-art PNG present; numbers internally consistent.

When all boxes tick, the concept is eligible for stage promotion via the skill's `references/stage-promotion-checklist.md` — but do NOT build the `stage/` directory in this command. That is a separate step.

## Reference

- Process + requirements: `projects/game-workshop/FLESH-HOWTO.md`
- Structural exemplar: `projects/game-workshop/flesh/aether-bloom/README.md`
- Stub example (seed-stage): `projects/game-workshop/flesh/krakens-call/README.md`
- Catalog schema + rubric: `projects/game-workshop/flesh/overview.yaml`
