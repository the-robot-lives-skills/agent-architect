# Changelog

## 2026-11-12

- docs(skills): persona-session "Persona Tool Parameters" — live-verified required/optional keys for Persona_Get/Update/Create/Knowledge_Add/Update/Get (Knowledge_Update keyed by `id`, Knowledge_Add needs `slug`) + read-before-write trap; AGENTK-263 — direct to develop
- fix(skills): agent-kit live-fix sync (AGENTK-189/198) — foreman/team-member flip the assignment signal to the live `ticket_assigned` push (fires on ticket create/assign/reassign; @mention+Notify DM pair demoted to one-line fallback since the push can be missed), lead worklog append switched from `Wiki_PageUpdate` read-modify-write to atomic `Wiki_PageAppend(organization, page, content)` with `Wiki_PageGet` as the live day-page read path; blocker/workaround-only wording removed (foreman SKILL.md steps 6/9 + worklog conventions, team-member SKILL.md description/listener/assignment, agent-playbook listener step) — PR #53 → develop
- feat(mods): mods/ tree + pubsub mod relocated into the skills repo — `mods/pubsub/` (agent-kit broker-plane → session bridge: poll transport, toasts, provenance-quoted injection; 34/34 `claude plugin test`; `.bak-20261112` snapshots excluded; engine-generated `.claude-plugin/types/` gitignored) + `mods/README.md` (what a mod is, symlink install, test/validate commands, catalog deliberately untouched — catalog.yaml is skills-keyed) — PR #54 → develop
- feat(skills): persona-session team-lead mode (D7 / S1.4) — lead/foreman persona sessions (`nplteam <lead>`) adopt lightweight: skip hormone/VAD embodiment + memory-emission loops + full per-turn Trinity scaffold (cycle output = foreman ≤15-line status, Trinity guarantees kept in compact form); still load persona + every KB entry via ToolCall dispatcher (enabled-but-hidden tools), read trinity/accords summaries, adopt foreman contract by reference (never read source, never self-approve, state in MCP); full embodiment unchanged for non-lead sessions — PR #49 → develop

## 2026-11-11

- feat(skills): new skill npl-author (ai-agent-platforms) — NPL agent-definition authoring: crash course + live-verified loader mechanics (NPLLoad vs NPLSpec, 77-id registry, aliases), per-element use/avoid refs for all 7 sections, 9 task-category cookbooks (incl. living-agent), 2 worked examples, frontiers, catalog-defects, `scripts/check-npl-ids.py` (ids + `--glyphs`, 22 tests); prompt-engineer NPL refs aligned to 7 sections (fences purge) — #50 → develop → stage → main (#52)
- docs(skills): agent-optimize Q9/Q10 owner rulings — tier A every-agent-pays clause (over-ceiling + concern-test-fail + no header, or a doc/pointer routes agents there — keeps A reachable in squash-merged repos, ISS-025 closed) + § Metrics canonical execution pinned to `scripts/audit-metrics <repo> --format md` (tested source of truth; per-metric shell lines → § Appendix with a mandatory test-run verify gate) — direct to develop
- feat(skills): agent-optimize packaged as a Claude Code plugin — in-place `.claude-plugin/plugin.json` manifest (name agent-optimize v1.0.0, MIT; hooks → bundled advisory post-tool-use.json targeting `${CLAUDE_PLUGIN_ROOT}`; skill dir IS the plugin root, no copy-tree drift); `claude plugin validate --strict` PASS, modes 100755 preserved, nothing published externally — bbd9e54, direct to develop
- feat(skills): new skill agent-optimize (infrastructure-systems) — agent-readiness audit (M1–M7 → 6-dimension AGENT-READINESS SCORE /10 + A/B/C register), plan→gated apply (commit-shaped units, pathspec commits, scoped tests), agent-context inline headers, docs-freshness sweep + Noizu /npl-update-* overlay; bundled scripts (audit-metrics M1–M7 collector, score-compute pinned arithmetic), advisory post-tool-use hook, read-only auditor agent role; behavioral eval: r1 8.51/10 PASS → 9 patches (affe094) + fixture/control repair → regression re-run r2 9.45/10 (+0.94, no regression, 0 FPs, inversion control held) — direct to develop
- fix(skills): agent-optimize eval-r2 issue batch ISS-017..024 — churn rev-list HEAD form (was exit 129; both sites, fixture test-run), M6 mirror transform framework-pinned + mandatory adaptation (fixture-verified 6/7, colocated control excluded), tier order pinned formula→floor→escalation-last + docs-tier minimum-B, M3 nonstandard-marker ≠ compliance, rule-9 first-audit bootstrap, <src> = production roots only, cycle-0 staleness fallback — 78a3dd3, direct to develop
- feat(skills): E3 operating-cycle wiring (S3.3 + S3.4 partial) — team-member + foreman now consume the E2 contracts: member cycle renumbered 1-12 with a contextualizer step (haiku brief-before-build per context-distill), a worklog day-page entry block in `[done]` (lead single-writer), core call-sign identity + persona/KB via ToolCall dispatcher, haiku-default tier with escalate-one-rung on demonstrated failure only, and a listener contract (Monitor snapshot-poll ≤5s, seq-dedupe, pong, both @mention+Notify workaround and ticket_assigned once AGENTK-189 ships); foreman gets roster model_tier fields (pm-1 lead opus), worklog-append duty (Wiki_PageGet read workaround AGENTK-198), assign-notify both mechanisms, cycle steps 1-10; playbook + cycle-checklist + roster-template updated to match (poker-<project-slug> channel + model_tier, template shape kept) — PR #48 → develop
- feat(skills): E2 estimation + decomposition rituals (S2.2/S2.3) — foreman/references/planning-poker.md (poker rounds on durable poker-<project> PubSub channel: round-open/vote/tally/close JSON shapes, ≥3-member fibonacci quorum, median tally with disclosed tie-break, custom_fields.estimate TEXT recording, >5 = decompose gate) + foreman/references/decomposition.md (split axes AC/artifact/interface-seam, contract-shaped ≤5-pt children, role-lead capacity/complexity note, complexity→tier routing principal/fable…engineer/haiku, no-re-poker + subtask-vs-story boundary rules) + foreman SKILL/INTRODUCTION wiring + ticket-as-contract §11 stubs closed — PR #47 → develop
- feat(skills): new skill context-distill (ai-agent-platforms) — contextualizer contract (E2: assignee spawns haiku subagent before execution; ≤60-line role-tailored brief posted as Ticket_Comment{content}; summaries-not-whole-docs; cold-resume artifact; dry-run AGENTK-193 economics ~60 vs ~400 lines ≈6–7x) + references/ticket-as-contract.md convention (≤5-pt hierarchy, plain-English lead + `---`, AC-doc double-link, custom_fields.estimate TEXT + replace-all rule, blocks/blocked_by/relates_to, live-param field notes; poker-ritual S2.2 + decomposition-playbook S2.3 stubbed as follow-ups) — PR #46 → develop
- feat(promotion): subtree promotion tooling — scripts/promote-skill.sh (refusal guards, hard-fail/review-flag scrub gates, prep verification, --dry-run plan mode, --prefix-override gate harness, atomic split→create→push→graft sequence), scripts/subtree-sync.sh (registry-driven subtree push with non-fast-forward pull-first guidance), scripts/skills-catalog (stdlib docs/index{,-public}.json generator with count reconciliation), scripts/templates/{README.md,LICENSE-MIT}.tmpl; initial generated catalog committed (101 skills, 0 public yet) — PR #44 → develop (merge with merge commit, never squash)
- feat(skills): new skill electron-app-engineer (native-apps-games) — principal Electron UX+dev, full lifecycle, cross-platform; gate 65/65 + 8.80/10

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
