# s5 — Constraint binding

Goal: a FROZEN checklist in `constraints.md` that implementation (s7) and verification
(s9) both treat as read-only contract. Binding happens before code — a constraint found
in review costs 10x one bound here.

## 1. Locate the style guide

Search in order: `inputs.style_guide_hint` → `design/theme/` → `docs/style-guide*` →
engine/theme YAML tokens → frontend token config. Record what was found (path) in
`constraints.md`. If nothing exists, record **degraded binding** — the run continues
with ranks 1–3 and 6 only, and m5's style audit audits against the (thinner) checklist.

## 2. Extract story-relevant constraints

Only what THIS story's surface touches: tokens, component variants, spacing, motion,
copy tone. Do not transcribe the whole guide. Number each `C-01, C-02, …` and tag its
precedence rank (see `../readiness-and-precedence.md`):

```markdown
- C-03: metric cards use `--radius-md`; no ad-hoc border radii [rank 4]
```

## 3. Persona-derived constraints

For EACH linked persona, derive constraints from: technical level, device context,
accessibility needs, frustrations.

```markdown
## Persona-derived
- C-07: P-003 (novice admin) — primary action above the fold, no nested menus [rank 3]
```

## 4. Merge by precedence

Where sources conflict, the higher rank wins; log the conflict and its resolution in a
`## Conflicts` section. A style-guide rule that violates the accessibility floor
(rank 2 vs 4) is overridden AND the guide gets an upstream filing note — do not fork the
guide locally.

## 5. Freeze

```markdown
Frozen: 2026-09-16
```

After the `Frozen:` line, changes are `## Amendments` entries (what, why, when) — never
silent edits. s9 audits against THIS snapshot.

Verify shape: every `- ` bullet carries `[rank 1-6]`; `Frozen:` line present;
`## Persona-derived` section exists.
