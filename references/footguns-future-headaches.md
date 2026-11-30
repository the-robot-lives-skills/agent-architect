# Footguns & Future Headaches

Findings that cost the *next* maintainer, not today's build. These are the audit's forward-looking lens: code that works now but sets a trap. Default P1–P3 by reach (see severity-model.md calibration rule 2).

## 1. Contract drift & boundary traps

- [ ] Function signatures changed without updating all callers (dead branches now calling stale shapes).
- [ ] Types/specs/DTOs out of sync with actual payloads (docstring says `{ok, user}`, returns `{:ok, map}`).
- [ ] API responses consumed with unguarded field access — provider adds/renames a field, production 500s (no schema validation at the boundary).
- [ ] Version-pinned behavior relied on implicitly (undocumented assumption about a lib's internal ordering/error shapes).

## 2. Migration & schema traps

- [ ] Destructive migrations (drop/rename/type-change) without backfill strategy — will corrupt or strand prod data on deploy.
- [ ] Index additions on large tables without `CONCURRENTLY`/online DDL — deploy-time lock.
- [ ] Schema split across two owners (ORM autogen AND hand-written SQL) — drift guaranteed.
- [ ] Migrations that can't run twice / aren't idempotent where the deploy tooling retries.

## 3. Concurrency & time

- [ ] Read-modify-write without locking/unique constraints — duplicate/lost updates under concurrency (idempotency keys missing on retryable operations).
- [ ] Naive vs UTC timestamps mixed; `DateTime.compare` on mixed offsets; "now" captured once and reused across a long operation.
- [ ] Order-dependent state: maps/records iterated in insertion order and correctness depends on it.
- [ ] Caches/stores keyed by unhashed composite strings (collision traps).

## 4. Error-swallowing time bombs

- [ ] Errors caught broadly (`rescue e -> {:error, "failed"}` discarding `e`; bare `catch`) — future debugging becomes archaeology.
- [ ] Retries without backoff/limits — a dep outage becomes a self-inflicted storm.
- [ ] Fallback defaults that mask failure (`value || default` where the failure mattered).

## 5. Dependency & platform rot

- [ ] Deprecated APIs in active use (lib deprecated upstream; migration window closing).
- [ ] Unpinned/wildcard critical deps in prod manifests; lockfile drift from manifests.
- [ ] Code depending on environment assumptions nobody documented (local paths, timezone of host, specific Erlang/Node/Elixir OTP version quirks).

## 6. Operational traps

- [ ] New required env/secret not declared in the project's secret manifests — works locally, dies on deploy.
- [ ] Logging that will explode in volume or leak PII when traffic arrives (per-item logs in loops, full payloads logged).
- [ ] Feature flags added with no removal plan or default-off path in prod config.
- [ ] Backdoors for "temp" manual operations (unguarded admin routes, hardcoded bypass tokens) that outlive their task.

## Reporting Style

Footgun findings must state the **trigger scenario** in one sentence: "when X happens later, Y breaks because Z." A footgun without a scenario is a vibe — verify it or drop it. Cross-reference: error-swallowing on a write path is correctness (P1), not a smell.
