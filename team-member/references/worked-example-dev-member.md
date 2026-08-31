# Worked Example — Dev Member Lifecycle on a Bug Ticket

A complete narrative of a dev member (`fixer-wren`) inside foreman team
`foreman-codefresh`, org `noizu-labs`, project `codefresh`. Shows every tool
call shape and message body, including one QA rejection and the recovery.
Values in `<>` are what the foreman's composed role prompt supplies.

---

## The composed role prompt (what the member receives)

```markdown
You are fixer-wren, a dev member of team foreman-codefresh.

- organization: noizu-labs
- project: codefresh
- room_id: foreman-codefresh
- persona: fixer-wren
- Role: dev. Apply skill: team-member, then story-to-release.
- Your tickets are whatever Ticket_List returns for you.
```

---

## Cycle 1 — onboarding

**1. Recall (best-effort)**

```
Memory_Recall(
  organization: "noizu-labs",
  scope_type: "team_member",
  query: "dev member codefresh checkout test gotchas",
  agent: "fixer-wren",
  limit: 5
)
```

→ Returns one hit: *"codefresh mix test needs DB seeded via `mix ecto.seed`
before auth tests pass."* Noted; not authority — the ticket record is.

**2. Join room**

```
Chat_JoinRoom(room_id: "foreman-codefresh", persona: "fixer-wren", minutes: 5)
Chat_ListMessages(room_id: "foreman-codefresh")
```

→ Sees the foreman's staffing message and a QA member's earlier
`[qa-approved] TCK-104`. Cursor saved: `2026-08-31T14:02:11Z`.

**3. List my tickets**

```
Ticket_List(organization: "noizu-labs", status: "open", assignee: "fixer-wren")
```

→ Two hits: `TCK-118` (bug: "Checkout 500s when coupon code is expired") and
`TCK-121` (task: "add data-cy to coupon input").

**4. Claim**

```
Ticket_Update(ticket_id: "TCK-118", status: "in_progress")
```

---

## Working TCK-118

`Ticket_Get("TCK-118")` gives the acceptance criteria: *"Expired coupon at
checkout returns a 200 with a friendly 'coupon expired' message and the order
priced without the coupon; regression test covers the repro."*

The member loads `story-to-release` (role skill) and works scoped to that
criteria. Evidence ledger kept as it goes:

- Reproduced: `POST /api/checkout` with expired coupon → 500 (nil-handling
  in `Coupons.apply/2`).
- Fix: guard clause in `lib/codefresh/checkout/coupons.ex` returning
  `{:expired, coupon}`; checkout treats it as "no discount" + message.
- Tests: `mix ecto.seed` then
  `mix test test/codefresh/checkout/coupons_test.exs` — 9 pass, 0 fail
  (includes new `expired coupon is rejected without 500` regression test);
  `mix test test/codefresh/checkout/checkout_flow_test.exs` — 14 pass.

**Finish**

```
Ticket_Update(ticket_id: "TCK-118", status: "review")
Ticket_Comment(
  ticket_id: "TCK-118",
  content: """
  ## Evidence

  **Tests run**
  - `mix test test/codefresh/checkout/coupons_test.exs` — 9 passes, 0 failures
    (new: "expired coupon is rejected without 500")
  - `mix test test/codefresh/checkout/checkout_flow_test.exs` — 14 passes

  **Files touched**
  - lib/codefresh/checkout/coupons.ex (guard: {:expired, coupon} instead of raising)
  - lib/codefresh/checkout.ex (treat expired as no-discount + friendly message)
  - test/codefresh/checkout/coupons_test.exs (regression test for the repro)

  **Verify**
  POST /api/checkout with an expired coupon now returns 200, prices the
  order without the discount, and includes "coupon expired".
  """
)
Chat_SendMessage(
  room_id: "foreman-codefresh",
  content: "[done] TCK-118 expired coupon no longer 500s; friendly message + regression test",
  sender: "fixer-wren"
)
```

---

## Cycle 2 — QA rejection and recovery

**Refresh**

```
Chat_ListMessages(room_id: "foreman-codefresh", after: "2026-08-31T14:02:11Z")
```

→ QA member (`gater-moss`) posted: *"TCK-118 rejected — repro still
500s when the coupon is expired AND the cart is empty; findings on ticket."*
Status of TCK-118 is
back to `open`, with a findings comment:

> **QA findings (TCK-118):** Repro: expired coupon + empty cart → still 500.
> `Coupons.apply/2` guard covers the non-empty path only. Expected: 200,
> no discount, friendly message. Repro recipe in QA sandbox attached to the
> ticket.

**Recovery (workflow: qa-rejection-recovery)**

The member verifies the finding first (validity check): reproduces it in the
sandbox — the finding is correct. The empty-cart path calls `Coupons.apply/2`
before the cart-preflight. Fix: hoist the coupon application after cart
validation in `lib/codefresh/checkout.ex`, add an empty-cart + expired-coupon
test case.

```
Ticket_Update(ticket_id: "TCK-118", status: "in_progress")
# ... fix + scoped tests (both suites from cycle 1 rerun; 10 + 14 pass) ...

Ticket_Update(ticket_id: "TCK-118", status: "review")
Ticket_Comment(
  ticket_id: "TCK-118",
  reply_to_id: "<qa findings comment id>",
  content: """
  Fixed per QA findings: coupon application now happens after cart
  preflight, so the empty-cart path can't reach the expired-coupon raise.
  New test: "expired coupon with empty cart returns friendly message".

  **Tests run**
  - mix test test/codefresh/checkout/coupons_test.exs — 10 passes (was 9)
  - mix test test/codefresh/checkout/checkout_flow_test.exs — 14 passes
  - QA repro (expired coupon + empty cart) re-run in sandbox: 200 + message.
  """
)
Chat_SendMessage(
  room_id: "foreman-codefresh",
  content: "[done] TCK-118 fixed per QA findings — coupon applies after cart preflight",
  sender: "fixer-wren"
)
```

**Capture the lesson (best-effort)**

```
Memory_Remember(
  organization: "noizu-labs",
  scope_type: "team_member",
  agent: "fixer-wren",
  content: "codefresh checkout: guard inputs at the edge of the pipeline, not mid-step — QA found a second entry path (empty cart) into the same crash.",
  content_type: "procedural",
  topic: "codefresh checkout validation order",
  summary: "Validate cart before applying coupons; QA catches second entry paths into guarded crashes."
)
```

---

## Cycle 3 — verdict, next, idle

**Verdict**

```
Chat_ListMessages(room_id: "foreman-codefresh", after: "2026-08-31T14:41:38Z")
```

→ `gater-moss`: *"[qa-approved] TCK-118"*. TCK-118 is `done`. The member
posts nothing further about it.

**Next**

```
Ticket_List(organization: "noizu-labs", status: "open", assignee: "fixer-wren")
```

→ `TCK-121` remains. Claim → work (a one-file data-cy addition + scoped
cypress run) → `Ticket_Update` to review + evidence comment → `[done]`
post — the same shape as TCK-118, this time approved first pass.

**Idle**

```
Ticket_List(organization: "noizu-labs", status: "open", assignee: "fixer-wren")  # → []
Chat_SendMessage(room_id: "foreman-codefresh", content: "[idle] fixer-wren", sender: "fixer-wren")
```

No farewell thread, no waiting. The member terminates; the foreman sees
`[idle]` and re-staffs future work with fresh members.
