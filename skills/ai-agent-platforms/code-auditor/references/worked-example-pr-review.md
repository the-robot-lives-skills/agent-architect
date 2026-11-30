# Worked Example — PR Review

End-to-end demonstration of workflow 1 (pr-review). Scenario: reviewing PR #512 on an Elixir/Phoenix product app — "Add CSV export for order history."

---

## Step 1: Obtain diff

`gh pr diff 512` → 3 files, +187/−22: `lib/shop/orders.ex` (+96), `lib/shop_web/controllers/export_controller.ex` (+61), `test/shop/orders_test.exs` (+30).

## Step 2: Read context

Full reads of the changed files, the `Order` schema, and CLAUDE.md. House rules found: contexts return `{:ok, _} | {:error, changeset}`; no raw SQL interpolation; all external I/O in contexts, not controllers.

**Change intent (one sentence):** let an authenticated user download their own order history as CSV.

## Step 3: Dimension sweep (verified findings)

### P1 — Authz gap: export endpoint not scoped to requesting user (confirmed)

`lib/shop_web/controllers/export_controller.ex:18`

```elixir
def export(conn, %{"user_id" => user_id}) do
  orders = Orders.list_orders(user_id)   # any authenticated user can pass any user_id
```

Attack path: an authenticated user requests `/export?user_id=42` and downloads another user's order history (PII). CLAUDE.md rule "no PII exposure via IDOR" applies. Fix: derive the user from `conn.assigns.current_user`, drop the param, and add a policy test.

### P1 — Error swallowing on export failure path (confirmed)

`lib/shop/orders.ex:71`

```elixir
rescue e -> {:ok, []}   # export "succeeds" with an empty CSV on any crash
```

Trigger scenario: a DB timeout during export yields an empty file, the user believes they have no orders, and nothing is logged. Write-adjacent read path with user-facing consequence → P1 per error-swallowing rule. Fix: `{:error, e}` + log; controller returns 502.

### P2 — Unbounded query on hot-ish path (likely)

`lib/shop/orders.ex:55` — `list_orders/1` loads all orders for the user with no limit. A power user with 50k orders → multi-hundred-MB CSV built in-request. Fix: stream via cursor + `CSV` streaming, or cap with pagination params. Labeled **likely**: no production data volumes verified.

### P2 — Test gap on security path (confirmed)

`test/shop/orders_test.exs` adds tests for CSV shape but none for the authz boundary (cross-user access denial). New endpoint + no authz test = P2 minimum per playbook rule.

### P3 — Themed style note

CSV building uses `Enum.map` + string concat; the codebase's other exporters use `IO` lists (`lib/shop/invoices.ex:40`). Drift, one line in report.

*Out of scope (noted):* `String.to_existing_atom` use in the shared CSV module is pre-existing, untouched by this PR.

## Step 4: Report + verdict

Formatted per [../assets/audit-report-template.md](../assets/audit-report-template.md). Summary table:

| # | Sev | Finding | Location | Confidence |
|---|-----|---------|----------|-----------|
| 1 | P1 | IDOR on export endpoint | export_controller.ex:18 | confirmed |
| 2 | P1 | Error swallowed → empty CSV | orders.ex:71 | confirmed |
| 3 | P2 | Unbounded export query | orders.ex:55 | likely |
| 4 | P2 | No authz test | orders_test.exs | confirmed |
| 5 | P3 | Export style drift | orders.ex:55 | confirmed |

**Verdict: Fix first** — findings 1–2 must be resolved before merge; 3–4 as same-PR or immediate follow-ups.

What the PR does well (one line): clean context/controller separation per house layout, and the CSV escaping of quoted fields is correct.

---

## Takeaways

- Both P1s were found by *reading around the diff*, not the diff itself: the authz gap lives in a line the diff adds but the attack needs the route table to confirm; the rescue swallows the diff's own happy path.
- The "likely" label kept the report honest about the perf claim.
- One praise line, one out-of-scope note — no padding.
