# Shims and Strangler Cutover

A shim is a small adapter that honors the **target interface** while
delegating to the **legacy implementation**. It is the hinge of interface-first
refactoring: it lets every existing caller keep working the moment the new
interface exists, lets parallel tracks rebuild internals behind it, and lets
the legacy path die gradually — strangler-fig style — instead of in a
big-bang cutover.

## Shim Patterns

### 1. Pass-through adapter (the default)

New interface delegates to the old implementation. Callers migrate to the new
interface at their own pace; behavior is byte-identical because it *is* the
same code.

```elixir
defmodule Orders.Repo do
  @moduledoc "Target interface. SHIM: delegates to legacy OrdersService."
  alias Orders.OrdersService   # legacy

  def fetch(id),        do: OrdersService.get_order(id)
  def by_customer(cid), do: OrdersService.orders_for_customer(cid)
  def save(order),      do: OrdersService.persist_order(order)
end
```

Use when: the old API is callable as-is and the seam is mainly nominal.
Note the opposite direction too — when callers are too many to migrate
quickly, put the shim *in front of the legacy name*: keep `OrdersService`
as the delegating facade and let new code call `Orders.Repo`.

### 2. Delegating facade

Shim keeps the legacy public surface but internally routes to new modules as
they come online, piece by piece. The legacy class shrinks until it is only
delegation.

```elixir
defmodule OrdersService do   # legacy facade, shrinking
  def get_order(id),        do: Orders.Repo.fetch(id)      # migrated
  def orders_for_customer(cid), do: legacy_query(cid)      # not yet
end
```

Use when: caller migration is slow, or you want each migrated function to
ship independently.

### 3. Route-by-flag

Shim checks a flag/config to route each call to old or new implementation.

```elixir
def charge(req) do
  if enabled?(:new_payment_client) do
    Payments.Gateway.charge(req)
  else
    LegacyPaymentClient.charge(req)
  end
end
```

Use when: you need production reversibility (cutover risk is real — payments,
auth). **Cost:** both paths must be maintained and both tested. Drop the flag
as soon as confidence allows; permanent flags are scar tissue.

## Strangler-Fig Cutover

1. Ship the shim (pattern 1) + contract tests pinning current behavior.
2. Rebuild internals behind the interface (this is where parallel tracks run).
3. Migrate callers to the interface incrementally — the legacy path serves a shrinking population.
4. At 100% migration, delete legacy + shim.

The name: like the fig that grows around a tree until the host is dead wood
you can pull out. Each caller migration is a small, reversible, testable
commit — never a flag-day rewrite.

## Caller Migration Order

| Order | Callers | Why |
|---|---|---|
| 1 | Leaf callers (tests, scripts, single-use helpers) | zero blast radius; validates the shim |
| 2 | Peripheral features (admin views, reports) | real callers, low risk |
| 3 | Core feature paths | now the shim has burn-in |
| 4 | Internal callers inside the legacy module itself | the legacy path calling itself is what keeps it alive — flip these last, in dependency order |

After each batch: run the caller's tests + the contract suite; commit alone.

## Shim Removal Checklist

Execute only when reference count = 0 (verify by grep **and** a full compile —
dynamic dispatch hides references greps miss):

```yaml
shim_removal_checklist:
  - [ ] grep + compile confirm zero references to legacy path (incl. dynamic/string dispatch, config references)
  - [ ] contract suite green against the NEW implementation directly
  - [ ] full test suite green (not just contract tier)
  - [ ] route-by-flag: flag fully rolled to new path in all environments; flag read sites removed
  - [ ] legacy implementation deleted (not just unreferenced — dead code left behind defeats the refactor)
  - [ ] shim deleted in the same commit as its last consumer's migration or immediately after
  - [ ] docs/README/ADR note the final interface as canonical
  - [ ] final integration gate: whole build + tests green on a clean checkout
```

## When NOT to Shim

| Situation | Do instead |
|---|---|
| Trivial rename (mechanical, few callers) | Rename Function + fix callers in one commit |
| Few callers (< ~5) and low risk | migrate directly; a shim for 3 callers is ceremony |
| No parallelism and no rollback need — just a cleanup | straight Fowler moves per refactor-catalog-fowler.md |
| The "interface" would have exactly the old functions' shapes with no semantic gain | you've renamed a module; do the rename |

The shim earns its cost through **parallelism** (tracks work against a frozen
contract) or **rollback safety** (route-by-flag in production). Neither
present → don't build one.

## Anti-Patterns

- **Shim forever**: the strangler finished years ago; both paths still ship. Budget shim removal as part of the original work item, not "later."
- **Behavior drift in the shim**: a "temporary tweak" in the delegation means contract tests no longer describe the legacy path. Shims are byte-pass-throughs or flagged routes — nothing else.
- **Contract tests written after the split**: they then pin the new implementation, not the old behavior — the drift they exist to catch already happened.
- **Removing the shim and legacy in separate PRs weeks apart**: between them the tree carries a dead interface people start using again.
