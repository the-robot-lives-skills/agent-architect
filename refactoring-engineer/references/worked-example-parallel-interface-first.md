# Worked Example — Interface-First Strangler Migration of a Payment Gateway

Context: `LegacyPaymentClient` (a third-party SDK wrapper) is called from 23
sites across the codebase. The vendor is deprecating it. The team must move
to `Payments.Gateway` — but payments cannot break, some callers migrate on
different schedules, and one track of the migration (recurring billing) should
be rebuilt from scratch in parallel. This example shows the interface-first
decomposition with a route-by-flag shim for production reversibility.

## Step 1 — Define the Target Interface First

No implementation exists yet. The interface is designed from *call sites* —
what the 23 callers actually need:

```elixir
defmodule Payments.Contracts do
  @type card_req :: %{token: String.t(), amount: pos_integer(), currency: :usd | :eur}
  @type result  :: {:ok, %{id: String.t(), status: :captured | :authorized}}
                 | {:error, {:declined, reason :: String.t()}}
                 | {:error, {:gateway, term}}

  @callback charge(card_req) :: result
  @callback authorize(card_req) :: result
  @callback capture(txn_id :: String.t(), amount :: pos_integer() | :full) :: result
  @callback refund(txn_id :: String.t(), amount :: pos_integer() | :full) :: result
end
```

Design notes worth copying:

- **Error taxonomy is part of the contract.** The legacy client returned
  vendor-specific exception objects; the interface normalizes to a two-cause
  tuple so callers never see vendor shapes.
- The interface deliberately **excludes** recurring billing — that track gets
  its own contract because it changes at a different rate (the divergence test
  from size-budgets-and-style.md, applied to interfaces).

## Step 2 — Contract Tests Pin CURRENT (Legacy) Behavior

Written against the shim before any new code exists, warts included:

```elixir
describe "charge contract (pinned to legacy behavior)" do
  test "declined card → {:error, {:declined, \"insufficient_funds\"}}" do
    assert {:error, {:declined, "insufficient_funds"}} = Payments.charge(card(total: 100_00, declines: true))
  end
  test "amounts are integer cents — legacy floats are rejected" do
    assert {:error, {:gateway, _}} = Payments.charge(card(amount: 10.50))
  end
  # pinned: legacy quirk — gateway retries 3xx twice before surfacing; preserve until post-cutover
  test "timeout after two internal retries surfaces {:error, {:gateway, :timeout}}"
end
```

## Step 3 — Ship the Route-by-Flag Shim

Reversibility matters here (payments), so pattern 3 from shim-and-strangler.md:

```elixir
defmodule Payments do
  def charge(req), do: route(:charge, req)
  def authorize(req), do: route(:authorize, req)
  defp route(op, req) do
    if Application.get_env(:payments, :use_gateway, false),
      do: apply(Payments.Gateway, op, [req]),
      else: apply(legacy_adapter(op), [req])
  end
  defp legacy_adapter(:charge),    do: &LegacyPaymentClient.purchase/1
  defp legacy_adapter(:authorize), do: &LegacyPaymentClient.auth/1
end
```

`LegacyPaymentClient` is itself an **Adapter** (GoF) normalizing the vendor
SDK's shapes to `Payments.Contracts` — the error taxonomy is translated in
exactly one place. Contract suite green with the flag off (default): zero
behavior change at ship time.

## Step 4 — Parallel Tracks Behind the Frozen Interface

| Track | Owner | Work | Files |
|---|---|---|---|
| shared | coordinator | contracts, shim, contract tests, flag plumbing | `contracts.ex`, `Payments`, config |
| A | agent-a | build `Payments.Gateway` to satisfy the contract suite | `lib/payments/gateway/**` |
| B | agent-b | build the vendor adapter / fix contract-normalization gaps | `lib/payments/legacy_adapter.ex` |
| C | agent-c | recurring billing: separate contract + new implementation | `lib/payments/recurring/**` (own contract, not shared) |

No overlap: A and B meet only at the contract suite, which arbitrates. Track
B finds the legacy SDK swallows a mid-refund error the contract pins — filed
to the coordinator as a contract decision ("is swallowing pinned or a bug?"),
decided as "bug; contract updated, both paths must now surface it." That is
one interface change handled by the process, not a track fork.

## Step 5 — Gate, Then Migrate Callers

Integration gate: whole build + full suite (flag both ways) after each merge.
Caller migration, leaf-first: test factories → admin refund tool → 4 checkout
paths → remaining 18 sites in batches. Each batch: contract suite + its own
tests, one commit. Callers that needed the *old* shapes (e.g. vendor txn ids)
are updated to the normalized shapes as part of their batch — never
before their batch.

## Step 6 — Cutover and Removal

1. Flag flips on in staging (mirrored traffic, one week): contract + monitoring parity.
2. Flag flips on in production. Rollback plan = flag off; needed once (a currency-rounding case the contract had pinned to legacy behavior; legacy was wrong — fixed as a post-cutover behavior change with its own test).
3. Reference count for `LegacyPaymentClient` → 0 (grep + compile).
4. Shim's legacy branch, the adapter, the vendor dep, and the flag all removed in one commit. Contract tests remain — now pinning `Payments.Gateway` directly.

## Timeline and Takeaways

| Week | Milestone |
|---|---|
| 1 | interface + contract tests + shim shipped (zero behavior change) |
| 2–3 | tracks A–C in parallel; one contract revision via escalation |
| 3 | integration gate; caller migration begins |
| 4 | callers done; flag cutover; legacy + shim removed |

Takeaways: the interface existed before the implementation, so three tracks
never negotiated mid-flight; the route-by-flag made a payments cutover
reversible; the contract suite — not goodwill — was the arbiter when tracks
disagreed about what "legacy behavior" was.
