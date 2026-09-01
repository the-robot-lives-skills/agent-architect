# Severity Model

How code-auditor ranks, calibrates, and orders findings. Read before writing any report.

## Severity Levels

| Level | Name | Definition | Examples | Blocker? |
|-------|------|-----------|----------|----------|
| **P0** | Critical | Loses data, leaks secrets, allows unauthorized access, or corrupts state in production | SQL/log injection with user input; authz check missing on privileged route; secret committed or logged; migration that destroys data | Yes — do not ship |
| **P1** | Major | Wrong behavior on realistic paths, or a production-incident-shaped risk | Nil deref on a legal input path; race condition under concurrent writes; N+1 on a hot list endpoint; error path that silently drops writes | Yes — fix first |
| **P2** | Minor | Real cost, but not incident-shaped; tracked, not blocking | Structural smells with maintenance tax; untested security-adjacent branches; weak types at a boundary; drift from an explicit house rule | No |
| **P3** | Observation | Taste, style, polish, small cleanups | Formatting a formatter can't fix; naming preferences; single-instance smells | No |

## Calibration Rules

1. **Severity is about consequence, not effort.** A one-character authz fix can be P0; a two-day refactor of an ugly-but-correct module is P2.
2. **Reach multiplies severity.** The same bug in shared library code vs a leaf script is one level higher. Estimate: who calls this, how often, with what inputs?
3. **Realistic paths only.** "Could crash if the input is 4GB of emoji" is P3 unless that input is plausible. Check the actual entry points before escalating on hypotheticals.
4. **Guards lower severity, honestly.** If a validation layer two frames up already prevents the unsafe path, note the defense and downgrade — but verify the guard really covers every caller.
5. **Style never exceeds P2.** The moment a style finding becomes incident-shaped (e.g., a naming convention that causes an actual collision), it's reclassified by consequence and moves to P1.
6. **Uncertainty downgrades, never upgrades.** If you can't verify the triggering path, the finding is P2-max plus an "unverified" note. Fabricated P0s destroy report credibility.

## Ordering Within a Report

Findings are ordered:

1. By severity (P0 → P3)
2. Within a severity, by blast radius (shared code before leaf code; hot paths before cold)
3. Within equal blast radius, by fix cost (cheap wins first)

Large audits should **theme** repeated P3s: one entry — "error swallowing: `rescue nil` appears in 14 modules (list)" — not 14 entries.

## Confidence Labels

Attach to any finding where the mechanism is verified but the trigger likelihood isn't:

- **confirmed** — read the code path end-to-end; the finding triggers as described
- **likely** — mechanism verified, triggering conditions probable but not traced from a live entry point
- **unverified** — mechanism plausible, path not traced; never counts toward the verdict

## The Verdict Derivation

| Findings present | Verdict |
|---|---|
| Any P0 | Do not ship |
| Any confirmed P1, no P0 | Fix first |
| Only likely P1s with agreed ticketed follow-ups | Ship with follow-ups |
| P2/P3 only | Ship |
