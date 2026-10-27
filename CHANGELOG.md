# Changelog

## 2026-10-28

- docs: add AGENT-README.md (agent orientation)

## 2026-10-27

- fix(catalog): Declare validated nested paths for all 101 skills, add three missing entries and category memberships, and add dependency-free coverage validation — PR #43 → develop

## 2026-10-26

- docs: doc-sweep — refresh stale counts/layout (68 packages + 33 run plans; catalog drift: audio-engineer/graphic-designer/principal-engineer missing keys; dropped fixed prompt-engineer-dup caveat), inventory gains 5 missing packages, create THREAT-MODEL(+summary); seed doc-pointer store with 9 entry-point anchors (#42)
- docs: correct stale "main is CI/CD-only" deploy note — merging into main triggers CI/CD (user-verified 2026-10-26)

## 2026-10-18

- marketing: mandatory audience & voice profiling before copy (speech rules, tone, colloquialisms, self-check) + per-product `marketing-overview.yaml` as shared source for copy/UX/design/ads/campaigns (new references/audience-voice-profiling.md + marketing-overview-schema.md, assets/voice-profile-template.md + marketing-overview.template.yaml); consumer notes added to user-experience-engineer, graphic-designer, content-generator, conversion-engineer, media-generator, seo-guru.
- Reorg: moved evals/<skill> into skills/<category>/<skill>/eval/ (rubrics → eval/rubrics/); skill base dirs now SKILL.md (+README/LICENSE) + references/assets/scripts/eval/kb/tests only; INTRODUCTION.md → references/; topic dirs → references/<topic>/; fixed pre-broken ../shared + cross-skill links (broken relative links 950 → 118, 0 regressions). (chore/skills-reorg, direct merge)

## 2026-10-17

- skill-engineer: move flat files into references/ + assets/ so ~65 internal links resolve (#38) → stage → main (#39/#40).
- docs(claude-plugin-engineer): collection builder, .mcp.json template, local-mcp stub; skill-engineer cross-refs (#36) → stage → main (#39/#40).
- claude-plugin-engineer: all-hooks dispatcher scaffold (hookd) + references/hook-dispatcher.md (#37) → stage → main (#39/#40).

## 2026-10-12

- docs(hologram-engineer): deployment reference gains the scaffold secret/salt + source-map hygiene guardrail (#35), matching the hologram-start-app scaffold hardening.
- docs(hologram-engineer): two CI traps that make a Hologram probe smoke fail (#34).
- docs(hologram-engineer): settled the k8s probe pattern — readiness httpGet, liveness tcpSocket (#33).
