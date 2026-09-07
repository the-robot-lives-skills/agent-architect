# Enterprise Patterns as Refactor Destinations (PoEAA)

Fowler's *Patterns of Enterprise Application Architecture* supplies the
architectural-scale destinations — the shapes a refactor lands *in* once the
mechanical moves (Extract Class, Move Function) have opened the seam. These
are the patterns most often worth reaching for when untangling a legacy
service; each entry says when the destination earns its cost and when it
doesn't.

## Layering First

PoEAA's foundational rule: separate **presentation → domain → data source**,
with dependencies pointing downward only. Most legacy pain is a layering
before it is anything else. Diagnose layering before choosing any
pattern below:

| Smell | Layering diagnosis |
|---|---|
| Domain objects speak SQL / HTTP / JSON | data-source concerns leaked into domain — a layering violation |
| Business rules live in controllers/views | domain collapsed into presentation |
| One change touches schema + UI + logic | layers not separated at all — extract the domain first |

If the code has no domain layer, **Service Layer + Domain Model (or Table
Module)** is the destination; Repository and Gateway are how the domain talks
to everything else.

## The Pattern Destinations

| Pattern | Refactor destination for | Worth it when | Not worth it when |
|---|---|---|---|
| **Repository** | data access tangled through business logic | domain logic must be testable without the DB; storage may change; multiple persistence backends | a thin CRUD app where the ORM *is* the repository |
| **Gateway** | calls to an external system (payment API, mailer, LLM provider) smeared across the codebase | you need one seam to mock/swap/version the external world | one caller, never mocked — a module function suffices |
| **Service Layer** | use-case orchestration duplicated across controllers/handlers | multiple entry points (web, CLI, jobs) share use-cases | single entry point, thin pass-through would be all it is |
| **Domain Model** | business rules scattered as procedures over anemic rows | rules are rich, interrelated, and churn | the app is forms-over-data — Table Module or plain SQL is honest |
| **Table Module / Table Data Gateway** | row-per-object overhead on tabular batch processing | bulk operations dominate; OO identity adds nothing | rich per-entity behavior exists |
| **Data Mapper** | ORM entities double as domain objects and both roles hurt | domain model must be persistence-ignorant and it genuinely matters | the ORM's active-record pattern is carrying the domain fine |
| **Unit of Work** | multi-repo writes with no transactional boundary; partial writes on failure | a use-case touches 2+ aggregates atomically | single-repo writes already transactional via the ORM session |
| **DTO** | domain entities serialized to clients directly (leaking internals, breaking on refactor) | API contract must be decoupled from domain so each can evolve | the "API consumer" is the same app one layer over |
| **Lazy Load** | loading an object graph is slow but most uses need a fraction | the graph is big and access is sparse | most accesses use most of the graph — eager load is simpler |

## Pattern Selection Heuristics

1. **Name the seam, then the pattern.** "The payment call" → Gateway. "Where orders are stored" → Repository. A pattern without a seam sentence is decoration.
2. **Gateway before Repository for externals.** Anything across the network boundary is a Gateway, not a Repository — Repositories are for *your* domain's persistent collections.
3. **DTOs at trust/API boundaries only.** Internal layer-to-layer DTOs are ceremony unless serialization shape genuinely diverges from domain shape.
4. **Unit of Work last.** It coordinates; introduce it only after Repositories exist to coordinate.
5. **One direction of dependency.** Every pattern above is worth nothing if domain still imports the framework — flip the import direction as part of the move.

## When a Pattern Refactor Is Worth It — the Cost Test

A pattern destination pays rent when **at least two** hold:

| Test | Evidence to look for |
|---|---|
| Testability | a test today requires a live DB / external service and it hurts |
| Rate of change | the tangled area churns in git history, or a known change is coming |
| Multiplicity | 2+ real implementations or callers exist (or the seam enables parallel agent tracks — the sanctioned seam reason) |
| Divergence risk | domain and infrastructure currently couple such that one change forces the other |

Zero or one → do the cheap version (module functions, thin wrapper) and
revisit when the evidence arrives.

## Sequencing a Layering Extract

Typical order for untangling, one commit per step (see refactor-catalog-fowler.md):

1. Contract tests pin current behavior of the tangled unit.
2. **Extract Class** the domain logic out of the transport/persistence shell.
3. **Gateway/Repository** the external calls behind an interface the domain depends on.
4. **Service Layer** the orchestration that callers currently duplicate.
5. **DTO** only if an external API boundary exists.
6. Shim the old public API to delegate to the Service Layer; migrate callers per shim-and-strangler.md; remove the shim.
