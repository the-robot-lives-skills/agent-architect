# Changelog

## 2026-10-18

- Reorg: moved evals/<skill> into skills/<category>/<skill>/eval/ (rubrics → eval/rubrics/); skill base dirs now SKILL.md (+README/LICENSE) + references/assets/scripts/eval/kb/tests only; INTRODUCTION.md → references/; topic dirs → references/<topic>/; fixed pre-broken ../shared + cross-skill links (broken relative links 950 → 118, 0 regressions). (chore/skills-reorg, direct merge)

## 2026-10-17

- skill-engineer: move flat files into references/ + assets/ so ~65 internal links resolve (#38) → stage → main (#39/#40).
- docs(claude-plugin-engineer): collection builder, .mcp.json template, local-mcp stub; skill-engineer cross-refs (#36) → stage → main (#39/#40).
- claude-plugin-engineer: all-hooks dispatcher scaffold (hookd) + references/hook-dispatcher.md (#37) → stage → main (#39/#40).

## 2026-10-12

- docs(hologram-engineer): deployment reference gains the scaffold secret/salt + source-map hygiene guardrail (#35), matching the hologram-start-app scaffold hardening.
- docs(hologram-engineer): two CI traps that make a Hologram probe smoke fail (#34).
- docs(hologram-engineer): settled the k8s probe pattern — readiness httpGet, liveness tcpSocket (#33).
