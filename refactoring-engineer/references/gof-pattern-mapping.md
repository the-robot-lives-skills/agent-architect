# Smell → GoF Pattern Mapping

The GoF catalog as refactor **destinations**: a smell justifies the trip, the
pattern is where you land. The reverse direction — starting from a pattern and
looking for somewhere to put it — is how architecture astronautics happens.
Every row below has a smell gate; if the gate fails, don't add the pattern.

## The Mapping

| Smell | Destination | Gate (all required) | First Fowler moves |
|---|---|---|---|
| Conditional soup — type/flag switch repeated per variant, and grows with each new variant | **Strategy** (algorithm varies) or **State** (behavior varies with lifecycle phase) | switch appears in 2+ places; new variants arrive regularly | Decompose Conditional → Extract Function per branch → Replace Conditional with Polymorphism |
| Incompatible interfaces — new component, legacy caller (or vice versa) | **Adapter** | you cannot modify one side; both sides are otherwise stable | Extract Function the call-shape; wrap |
| Sprawling construction — 5+ constructor params in inconsistent combos, telescoping constructors | **Builder** (step-wise) or **Factory Method/Abstract Factory** (family selection) | construction combos are real, not speculative | Introduce Parameter Object first; the factory only if selection logic is duplicated |
| Whole class per feature-flag combination | **Template Method** (invariant skeleton, variant steps) | the skeleton is stable; steps vary | Pull Up Method for the skeleton; Extract Function per step |
| Same interface, cross-cutting additions (logging, metrics, auth wrappers) stacked per config | **Decorator** | 2+ orthogonal add-ons that must compose in varying orders | Extract Class per concern, then wrap |
| Many objects updated when one changes; update lists hand-maintained | **Observer** | 2+ subscribers, dynamic membership | Extract Function the notify logic first |
| Client code `case`-selects families of related products | **Abstract Factory** | families genuinely co-vary | Consolidate the selects into one selection point |
| One global instance everyone reaches into | **(avoid) Singleton as destination** | — | prefer passing the dependency; see anti-patterns |

## Worked Micro-Example — Conditional Soup → Strategy

```elixir
# Before: churns every new payment method
def charge(order) do
  case order.method do
    :card -> Card.charge(order.total, order.card_token) |> add_fee(0.029)
    :ach  -> Ach.debit(order.total, order.account_id) |> add_fee(1.00)
    :wire -> Wire.request(order.total, order.bank)   # no fee yet...
  end
end

# After: Strategy behind a registry — new method = one new module, no edit
defmodule Payments do
  def charge(order), do: provider(order.method).charge(order) |> apply_fees()
  defp provider(:card), do: Payments.Card
  defp provider(:ach),  do: Payments.Ach
end
```

Contract tests pin `charge/1` behavior per method **before** the move; the
registry version must pass the same tests.

## Anti-Pattern Warnings — Don't Add Patterns Without a Smell

| Reflex | Why it's wrong | Do instead |
|---|---|---|
| Interface for every class "so we can mock" | speculative multiplicity; double the surface to maintain | extract the interface at the first seam that needs one (a test seam or a swap is a real reason) |
| Singleton "because config" | hidden global state, test pollution, fake multiplicity | explicit dependency passing |
| Abstract Factory for one product family | ceremony with nothing to vary | a plain function returning the thing |
| Decorator stacking where a flag param would do | compose-order bugs beat the flag's ugliness | Decorator only when orders genuinely vary |
| Bridge "for future platforms" | the future platform never comes | Replace Inheritance with Delegation when inheritance hurts *today* |
| Visitor for a 2-type hierarchy | pattern cost exceeds walk cost | a function with a two-clause case |

**The smell gate, stated once:** a pattern is justified when it removes
duplication that would otherwise grow, isolates a boundary you cannot control,
or turns churn into addition. "Would be more OO," "might need it later," and
"the textbook says" are not smells.

## Relation to the Other Catalogs

- **Mechanics** (how to move safely): `refactor-catalog-fowler.md` — always the *first* hop toward any destination above.
- **Architecture** (where domains meet persistence/transport): `enterprise-patterns-poeaa.md` — Repository/Gateway/Service Layer are PoEAA patterns; this file covers the in-domain object-structure patterns.
- **Parallelization**: Strategy registries and Adapter seams are excellent frozen interfaces for agent tracks — see `parallel-decomposition.md`.
