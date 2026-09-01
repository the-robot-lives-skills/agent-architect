# Worked Example — Codebase Audit

End-to-end demonstration of workflow 2 (codebase-audit). Scenario: auditing `services/notifications/`, a mid-size Elixir service (~9k LOC, 60 modules) before a new team takes ownership.

---

## Step 1: Map tree

```
notifications/
├── lib/notifications/           # contexts: sender, templates, prefs, delivery
├── lib/notifications_web/       # controller + one channel
├── lib/mix/tasks/               # backfill task
├── test/                        # 240 tests, mostly contexts
└── priv/repo/migrations/        # 41 migrations
```

Risk-weighted 20%: `delivery.ex` (external SMTP/push I/O), `sender.ex` (public API + rate limiting), `prefs.ex` (PII + user consent), migrations with destructive ops.

## Step 2: Rule sheet

CLAUDE.md: contexts own all I/O; `{:ok,_}|{:error,_}` returns; no gossip/PG in web layer. Credo in CI (not re-reported). De facto (sampled `templates.ex`, `accounts` sibling): factories in tests, `Ecto.Multi` for multi-step writes.

## Step 3: High-risk-first sweep

### P0 — SMTP credentials logged on send failure (confirmed)

`lib/notifications/delivery.ex:118` — rescue logs `inspect(e)` where the SMTP error struct embeds the full config including credentials → credentials land in the log aggregator. Fix: log `Exception.message/1` only, never the struct.

### P1 — Rate limiter uses read-modify-write without atomicity (confirmed)

`lib/notifications/sender.ex:84` — reads a counter from Redis, compares, writes back incremented. Two concurrent sends both pass the check → limit is advisory under load. Fix: `INCR`-based or Lua atomic check-and-increment.

### P1 — Destructive migration without backfill (confirmed)

`migrations/38_rename_webhook_secret.exs` — drops the old column in the same migration that adds the new one. Trigger: any pod running the prior schema at deploy time fails, and existing rows lose their secrets. Fix: expand/contract (add + backfill + dual-read + drop later).

## Step 4: Structural sweep (themed)

### P2 — Error swallowing is systemic (theme, 14 instances)

`rescue e -> nil` / ignored `{:error, _}` across `delivery.ex`, `prefs.ex`, backfill task. Consequence: silent notification loss with no trail. Recommendation: adopt `{:error, e}` + structured logging; execute via refactoring-engineer.

### P2 — Prefs boundary unvalidated (theme, 3 endpoints)

External webhook payloads parsed with direct map access, no schema validation — provider rename = production 500s.

### P3 — Themes

- Time handling: naive datetimes in 7 modules (migration history shows one already-caused DST bug in #223).
- Test smells: 12 assertion-light tests in `sender_test.exs`.

## Step 5: Report

Formatted per [../assets/audit-report-template.md](../assets/audit-report-template.md): themed rows for P2/P3, top-5 actions, one verdict for the scope.

| Sev | Count | Theme |
|-----|-------|-------|
| P0 | 1 | Credential leakage in logs |
| P1 | 2 | Non-atomic rate limit; destructive migration |
| P2 | 2 themes | Systemic error swallowing (14); unvalidated inbound payloads (3) |
| P3 | 2 themes | Naive datetime (7); assertion-light tests (12) |

**Top-5 actions:**
1. Fix log-leak in `delivery.ex:118` today (one line)
2. Atomic rate limit in `sender.ex`
3. Convert migration 38 to expand/contract before next deploy
4. Error-handling refactor campaign (refactoring-engineer, ~14 sites)
5. Add payload schema validation at webhook boundary

**Verdict: Fix first** for the service overall — P0 gate; the codebase is otherwise sound and the debt is campaignable, not structural.

---

## Takeaways

- The P0 came from the *high-risk-first* ordering — a leaf module would never have been read deeply enough.
- Themed P2/P3s: 31 potential findings became 4 entries.
- The audit stopped at named fixes and handed execution to refactoring-engineer.
