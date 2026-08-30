# Worked Example — Splitting a 2000-Line OrdersService for 4 Parallel Agents

Legacy: `OrdersService` — 2,000 lines, god object: SQL inline, pricing,
payment calls, fulfillment logic, and notification logic in one class.
It churns weekly and every change touches pricing. Goal: split it so 4
agents refactor concurrently, without a merge conflict and without breaking
the 3 controllers that call it.

## Phase 1 — Survey (playbook Workflow 1)

| Cluster | Lines | Smells | Change rate |
|---|---|---|---|
| persistence (raw SQL + row hydration) | ~600 | data-source leaked into domain | low |
| pricing rules | ~450 | conditional soup (per-region switches ×3) | **high** |
| payment integration | ~350 | external API smeared; untestable without sandbox | medium |
| fulfillment + notification | ~600 | temporal pipeline buried in methods | low |

Verdict: refactor now. Highest-value track: pricing.

## Phase 2 — Seams and Interfaces

Four seams found, all interface seams once the clusters are named:

```elixir
# lib/orders/interfaces.ex — COORDINATOR-OWNED, FROZEN
defmodule Orders.Contracts do
  @callback fetch(id) :: {:ok, order} | {:error, :not_found}
  @callback price(order) :: {:ok, priced_order} | {:error, term}
  @callback charge(priced_order) :: {:ok, receipt} | {:error, term}
  @callback fulfill(priced_order, receipt) :: {:ok, shipment} | {:error, term}
end
```

Repository shape (PoEAA) for persistence; Strategy for pricing regions;
Gateway for payments. Contract tests first (coordinator-owned):

```elixir
# test/orders/contracts_test.exs — pins CURRENT behavior via the shim
test "pricing: regional VAT is added once, not compounded" do
  order = build(:order, region: :de, subtotal: 100_00)
  assert {:ok, %{total: 119_00}} = Orders.price(order)   # pinned: 19% VAT
end
test "charge: declined cards return legacy error tuple" do
  assert {:error, {:card_declined, "insufficient_funds"}} = Orders.charge(declined_order())
end
```

## Phase 3 — Shim

```elixir
defmodule Orders do
  @moduledoc "SHIM: new facade delegating to legacy OrdersService."
  defdelegate fetch(id),         to: OrdersService, as: :get_order
  defdelegate price(order),      to: OrdersService, as: :calculate_total
  defdelegate charge(priced),    to: OrdersService, as: :process_payment
  defdelegate fulfill(o, r),     to: OrdersService, as: :start_fulfillment
end
```

Contract suite green against the shim. Zero callers changed yet.

## Phase 4 — Ownership Matrix

| Track | Owner | Files | May edit | Merge order |
|---|---|---|---|---|
| shared | coordinator | `interfaces.ex`, `Orders` shim, contract tests | coordinator only | 0 (pre-merged) |
| 1 — persistence | agent-a | `lib/orders/repo.ex`, `lib/orders/schemas/*.ex` | own files | 1 |
| 2 — pricing | agent-b | `lib/orders/pricing/*.ex` (Strategy modules per region) | own files | 2 |
| 3 — payments | agent-c | `lib/orders/gateway/payment.ex` | own files | 2 |
| 4 — fulfillment/notify | agent-d | `lib/orders/fulfillment/*.ex` | own files | 3 |

Conflict check: 20 files inventoried, zero overlap, 3 coordinator-owned.

## Phase 5 — Tracks Run

Each brief: owned files + frozen contracts + budget table + "interface change
requests go to coordinator." Track 2 hits a real issue — wire payouts need a
`price/2` with a currency arg. It does **not** edit `interfaces.ex`; it
reports. Coordinator adds `price/2`, updates contracts, rebases tracks: 20
minutes, no conflicts. (This is rule 3 of parallel-decomposition.md earning
its keep.)

## Phase 6 — Integration Gate

Sequential merges in matrix order; whole build + full suite after each.
Track 3 fails the gate — its mocked sandbox didn't reproduce a 3DS redirect
case the contract tests pin. Fix reassigned to agent-c, not hotfixed at the
merge session. Gate exits green on the integration branch.

## Phase 7 — Caller Migration and Strangler Completion

Migration order: 2 test helpers → 1 admin report → 3 controllers (leaf-first).
Each batch: tests + contract suite, one commit. The legacy `OrdersService`
functions call each other internally — flipped last, dependency order. At
zero references (grep + full compile): legacy file and shim deleted in one
commit, ADR notes `Orders` facade as canonical. Final gate on clean checkout:
green.

## What Made It Work

| Practice | Payoff |
|---|---|
| Interface + contract tests before any split | pricing track could rebuild a switch into Strategy with zero semantic risk |
| Shim at the facade | 3 controllers untouched until they chose to move |
| Non-overlap rules + coordinator-owned shared files | zero merge conflicts across 4 tracks |
| Interface-change escalation path | a real contract gap handled in minutes, not a silent fork |
| Sequential integration gate | caught a payment-semantics gap branch tests missed |
| Strangler removal at 100% | no legacy scar tissue left behind |
