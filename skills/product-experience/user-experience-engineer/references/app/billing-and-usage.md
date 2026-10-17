# Billing & Usage

> Money, meters, and quota inside the product — the screens where trust is won or lost, and where a hostile pattern is the fastest way to lose a customer who was otherwise happy.

## Table of Contents

- [1. The Surfaces](#1-the-surfaces)
- [2. Usage Meters](#2-usage-meters)
- [3. Quota States: The Designed Progression](#3-quota-states-the-designed-progression)
- [4. Graceful Degradation vs Hard Block](#4-graceful-degradation-vs-hard-block)
- [5. Upgrade Flow](#5-upgrade-flow)
- [6. Downgrade Flow](#6-downgrade-flow)
- [7. Cancellation](#7-cancellation)
- [8. Seats & Per-Seat Billing](#8-seats--per-seat-billing)
- [9. Invoices & Receipts](#9-invoices--receipts)
- [10. Payment Failure & Dunning](#10-payment-failure--dunning)
- [11. Currency, Tax & Locale](#11-currency-tax--locale)
- [12. Free Trial UX](#12-free-trial-ux)
- [13. Enterprise / Quote-Based Paths](#13-enterprise--quote-based-paths)
- [14. Accessibility & Numeric Clarity](#14-accessibility--numeric-clarity)
- [15. Anti-Patterns](#15-anti-patterns)
- [16. Billing Coverage Checklist](#16-billing-coverage-checklist)
- [References](#references)

---

## 1. The Surfaces

Billing is not one screen — it's a small IA of interlocking surfaces, each with a
distinct job. Treat missing surfaces as missing features, not polish:

| Surface | Must show | Common omission |
|---|---|---|
| **Plan / subscription page** | Current plan, price, billing period, renewal date, what's included, a clear path to change plan | Renewal date hidden until the invoice arrives |
| **Usage dashboard** | Every metered resource against its limit, reset date, trend | Metered but not shown anywhere until the limit is already hit |
| **Invoice history** | Every past invoice, downloadable, with date/amount/status | Invoices only emailed, no in-app history |
| **Payment methods** | Cards on file, default method, expiry, add/remove | Only one card allowed, no way to add a backup before the old one expires |
| **Seat management** | Active seats, pending invites, per-seat cost, add/remove | Pending invites not counted, so seat count silently exceeds the plan |
| **Upgrade / downgrade flow** | Plan comparison, effective-date rules, proration amount | Proration described in words with no actual number |
| **Cancellation** | What happens to data, when, and by when — reachable in one place | Buried behind a support-ticket requirement |

Every surface above links to at least one other (usage dashboard links to upgrade;
invoice history links to payment methods; plan page links to cancellation) — billing
IA fails when a user has to leave the section entirely (open a support chat, send an
email) to take an action the product could resolve in two clicks.

---

## 2. Usage Meters

### 2.1 What Every Meter Must State

A usage meter that shows only a number and a bar is incomplete. Each metered
resource needs:

```
API requests                                    84,210 / 100,000
████████████████████████████████░░░░  84%
Resets in 6 days (Nov 1, 00:00 UTC)

Projected to hit limit: Oct 29 (3 days before reset), at current pace
```

| Element | Why it's required |
|---|---|
| **Current value and limit, with the unit stated plainly** ("requests," "GB," "seats") | A bare percentage or bare count without a unit is unreadable outside the one screen it lives on (a Slack notification, an email digest) |
| **Reset date and timezone** | "Resets in 6 days" alone forces mental math against an unstated clock; state the actual date and, since billing periods are timezone-sensitive, the timezone or an anchor like "UTC" |
| **Projection to period end** | A raw current-vs-limit number doesn't answer the question the user actually has — "will I run out before this resets?" — project current pace forward and say so plainly when the trend crosses the limit before reset |
| **Per-resource breakdown** | If "usage" aggregates several sub-resources (API calls by endpoint, storage by project), show the breakdown on request — the top-line meter answers "am I close," the breakdown answers "why," and a user trying to reduce usage needs the second one |
| **Historical trend** | A small chart of the last 3-6 billing periods turns "84%, is that normal?" into a visibly answerable question, and it's usually the first thing a customer wants before deciding whether to upgrade |

### 2.2 Never Let the User Discover a Limit by a Failure

**This is the central rule of this whole section.** A quota should be visible,
projected, and warned about well before it is hit. The failure mode that destroys
trust fastest is a customer who submits a form, calls an API, or clicks "send," and
the *first* time they learn a limit exists is a 429 or an error toast mid-task. By
that point the meter has already failed at its job regardless of how good the error
message is.

---

## 3. Quota States: The Designed Progression

Design quota as a sequence of states, not a single limit line. Each state has a
distinct UI treatment and a distinct action available to the user — treat any state
that has neither as unfinished work.

| State | Threshold | UI treatment | User action offered |
|---|---|---|---|
| **Normal** | 0-79% of limit | Meter present wherever usage lives; no proactive interruption | None needed |
| **Approaching** | ~80-99% | A visible but non-blocking banner or badge appears near the meter and, for consequential limits, a one-time email/in-app notification; copy states the number, not just "getting close" ("You've used 84,210 of 100,000 API requests this period") | Upgrade link, or a link to reduce usage (e.g., see the per-resource breakdown from §2.1) |
| **At limit** | 100% | The meter turns to its limit color (not necessarily red — reserve true alarm red for "over limit"/blocking); a persistent but dismissible banner explains what happens next | Upgrade, or explicit confirmation of what happens if nothing changes before reset |
| **Over limit** | Exceeds 100%, either via grace overage or a hard stop, depending on §4 | The blocking or degraded state itself, always paired with the exact unblocking action | Upgrade, wait for reset, or (where applicable) approve a one-time overage charge |
| **Hard stop** | Feature/write access disabled | A modal or full-page block on the specific blocked action — not a global app lockout unless the entire product is genuinely metered by that resource | Upgrade (with the price and effective date shown inline, not a "contact sales" dead end for a self-serve plan) |

The progression must be **traversed in order and visible at each step** — a plan
that only reveals a limit exists at "at limit" (skipping the 80% warning) has
designed only the last state and pretended the others don't need designing.

---

## 4. Graceful Degradation vs Hard Block

When a limit is actually exceeded, two responses are legitimate; a third is not.

| Response | What happens | Appropriate for |
|---|---|---|
| **Graceful degradation** | Core function continues at reduced capability (lower rate limit, read-only mode, lower resolution export) rather than stopping entirely | Resources where a full stop would be disproportionate to the overage (e.g., API rate limiting slows rather than rejects; a storage overage allows continued reads while blocking new uploads) |
| **Hard block** | The specific over-limit action is disabled until the user acts | Resources tied directly to cost-of-service (seats, paid API call volume) where continuing to accrue for free undermines the plan's meaning |
| Silent failure or ambiguous partial behavior | Nothing is communicated; the user experiences an unexplained error | **Never legitimate** — whichever of the two above applies, name it |

Whichever response applies, **always name the exact action that will unblock it**,
with no dead ends:

```
✗  Storage limit reached (50 GB / 50 GB)
   New uploads are paused until you free up space or upgrade.
   [ Upgrade to Pro — 200 GB, $49/mo ]     [ Manage files ]
```

Never present a block with only "Contact support" as the resolution path on a
self-serve plan — if the product has a self-serve upgrade path at all, the blocked
state must offer it directly, inline, with the price visible.

---

## 5. Upgrade Flow

### 5.1 Plan Comparison

Show plans side by side with the **current plan visibly marked**, not just listed
among equals — the user needs one glance to know "which one am I on" before
comparing anything else.

```
                    Starter          Pro (current)        Business
Price               $19/mo           $49/mo               $199/mo
API requests        10,000/mo        100,000/mo           1,000,000/mo
Seats               3                10                   Unlimited
Support             Email            Email + chat          Dedicated
                    [ Downgrade ]     Current plan          [ Upgrade → ]
```

### 5.2 Effective Timing and Proration, in Plain Numbers

State **what changes immediately vs. at renewal**, and never make the user guess:

- **Upgrades typically take effect immediately** (the user gets the new limits and
  features right away) with the price difference **prorated for the remainder of
  the current billing period** — and the actual number must appear before the user
  confirms, not just the word "prorated":

```
Upgrading from Pro ($49/mo) to Business ($199/mo), effective immediately.

  Prorated charge today (19 days remaining in your cycle):     $95.16
  Your next full invoice on Nov 1 will be:                     $199.00

  [ Confirm upgrade ]
```

- **Downgrades typically take effect at the next renewal**, not immediately — this
  avoids clawing back already-delivered service and, more importantly, avoids
  surprise mid-cycle feature loss. State the exact date the downgrade takes effect
  and what stays available until then.
- **No dark patterns in this math**: never round proration in the company's favor
  silently, never omit the "next full invoice" line so the customer only sees the
  small prorated amount and is surprised by the next full-price bill, and never
  pre-check an annual-billing toggle that changes the effective price shown.

---

## 6. Downgrade and the Honest "You Will Lose X"

A downgrade flow's job is to make the consequence concrete **before** confirmation,
not to talk the user out of it:

```
Downgrading to Starter removes, effective Nov 1:
  - 7 of your 10 seats (currently 8 active — you'll need to remove at least 1 before this can take effect)
  - API access above 10,000 requests/mo (you used 84,210 last period)
  - Custom domains (2 currently configured — these will stop resolving)

  Export your data first?  [ Download full export ]

  [ Cancel ]                                    [ Confirm downgrade for Nov 1 ]
```

- **List the specific things lost**, computed against the account's actual current
  usage/configuration — not a generic feature-diff table. "You'll lose custom
  domains" is abstract; "your 2 configured custom domains will stop resolving" is
  the fact the user needs to act on.
- **Block the downgrade, don't silently truncate data, when the current state
  doesn't fit the new plan** (8 active seats vs. a 3-seat plan) — require the user
  to resolve the conflict (remove seats) before the downgrade can take effect,
  rather than the system picking which 5 seats or which domains to cut.
- **Offer a data export** at the point of downgrade/cancellation whenever the
  downgrade removes access to data the user created (custom fields, historical
  reports beyond the new plan's retention window) — this is the same export
  machinery in [data-import-export.md §12](./data-import-export.md#12-export-design).

---

## 7. Cancellation

### 7.1 Cancellation Must Be as Easy as Signup

This is close to a legal requirement in several jurisdictions (the US FTC's "click
to cancel" rule and EU consumer-protection law both codify it), and it is good
practice regardless: **the cancel action must be reachable in the same number of
clicks, from the same place, with the same lack of friction as the signup/upgrade
flow it undoes.** If upgrading is one button on the plan page, canceling must be
too — not a support ticket, not a phone-only retention line, not an email address
buried in a help article.

### 7.2 Retention Offers: Once, Not a Gauntlet

Offering an alternative once is legitimate. Offering it repeatedly is a dark
pattern:

```
Before you go — would either of these help?
  ○ Pause your subscription for up to 3 months (no charge, resume anytime)
  ○ Downgrade to Starter ($19/mo) instead
  ○ No thanks, cancel my subscription

  [ Continue ]
```

- **Present pause and/or downgrade exactly once, on a single screen, alongside the
  actual cancel option presented with equal visual weight** — not as a smaller or
  grayed-out link beneath a prominent "keep my subscription" button.
- **Never chain multiple retention screens** ("are you sure?" → "here's a discount"
  → "are you REALLY sure?" → a survey required before the button appears). Each
  additional screen after the first is friction added purely to reduce completed
  cancellations, which is the definition of a retention gauntlet.
- A cancellation survey, if included, must be **optional and skippable**, and must
  never gate the actual cancel action behind its completion.

### 7.3 Confirm What Happens to Data, and When

State plainly, on the cancellation confirmation itself:

```
Canceling your subscription:
  - Access continues until the end of your current billing period (Nov 1)
  - Your data is retained for 30 days after that, then permanently deleted
  - You can export everything now or any time before deletion: [ Export my data ]

  [ Keep my subscription ]                       [ Confirm cancellation ]
```

Name the exact retention window and deletion date — "your data may be deleted" is
not sufficient; "deleted on [date]" is.

---

## 8. Seats & Per-Seat Billing

- **Adding a seat mid-cycle** prorates the new seat's cost for the remainder of the
  current period, using the same plain-number disclosure as §5.2 — never bill the
  full period amount for a seat added on day 25 of 30.
- **Pending invites count toward the seat total immediately**, not only once
  accepted. A plan with 10 seats and 8 accepted members plus 3 pending invites is
  full (11 of 10), and the UI must say so and block the 4th invite — an invite that
  silently doesn't count until acceptance lets an account quietly over-provision
  and get hit with a surprise true-up invoice or a hard block days later when the
  invites land.
- **Removing a seat** should state whether it's prorated as a credit against the
  next invoice (rare, since usage was still delivered) or simply reduces the
  seat count going forward with no partial refund (typical) — say which, plainly,
  before the removal is confirmed.

---

## 9. Invoices & Receipts

| Requirement | Detail |
|---|---|
| Downloadable PDF | Every invoice, past and current, downloadable as a real PDF (not only viewable in-browser) — accounting teams need the file, not a screenshot |
| Tax/VAT fields | Invoice includes the seller's tax ID, the customer's VAT/tax ID if provided, and the tax amount broken out as its own line, not folded into the total |
| Billing contact vs. account owner | The email that receives invoices/receipts is a separate, editable field from the account owner's login email — a common real need is "send invoices to accounting@, not to the founder's personal inbox" |
| Invoice status | Each invoice states paid/open/failed/refunded plainly, not just a date and amount |

---

## 10. Payment Failure & Dunning

Card declines happen constantly for reasons unrelated to trust (expired card,
issuer fraud hold, insufficient funds on a business card mid-month) — the dunning
sequence exists to recover the payment without punishing the customer prematurely.

### 10.1 The In-App Banner Sequence

| Stage | Timing (typical) | Banner / action |
|---|---|---|
| First failure | Day 0 | Non-blocking banner: "Your payment failed. We'll retry in 3 days — update your card to avoid interruption." Everything still works. |
| Retry failures continue | Days 3, 7, 14 (typical smart-retry schedule) | Banner escalates in visibility (color, persistence) but access is not yet restricted; each retry attempt is logged and visible in invoice history |
| Grace period ends | ~Day 14-21, configurable per product | Feature restriction begins — see §4 for graceful-degradation vs. hard-block choice; the banner states the exact restriction and the exact fix ("Update your card to restore full access") |
| Still unresolved | Beyond the grace period | Full hard block or auto-downgrade to a free tier if one exists, with data retained per the same policy as §7.3, not deleted |

### 10.2 Updating a Card Without Losing State

Updating the payment method must be a **two-field form (or a hosted payment
element) reachable directly from the dunning banner**, and on success must
**immediately clear the banner and retry the failed charge**, rather than requiring
the user to wait for the next scheduled retry. Never make the user re-enter
unrelated account information, re-select their plan, or lose any in-progress work
just to fix a card.

---

## 11. Currency, Tax, and Locale Formatting

- **Never present a price without its billing period and currency stated together**
  — "$49" is not a price; "$49/month" is. A bare number invites the single most
  common billing-page misreading (annual vs. monthly, or which currency).
- Format currency using the **user's locale conventions** for decimal/thousands
  separators and symbol placement (`$1,234.00` vs `1.234,00 €`), driven by the
  account's billing currency, not assumed from browser locale alone if the two can
  differ (a US-based reseller with EU customers, for instance).
- **Tax is calculated and disclosed at the point of price display, not only at
  final invoice**, wherever the applicable tax rate can be reasonably determined
  before purchase (known billing country/region) — a checkout that reveals VAT only
  on the emailed invoice after the charge already ran is a trust failure.
- Round all displayed and charged amounts to the currency's standard minor unit
  (cents, or the equivalent) and make sure the same rounding is used everywhere the
  number appears (upgrade preview, invoice, dunning notice) — a one-cent
  inconsistency between two screens reads as a bug even when it's just rounding.

---

## 12. Free Trial UX

- **Show days remaining plainly, without nagging** — a small, persistent, low-key
  indicator ("12 days left in your trial") beats a modal interruption on every
  login. Reserve a more prominent nudge for the final few days only (e.g., 3 days
  and 1 day remaining), not a countdown badge from day one.
- **State exactly what happens at expiry** before it happens: does the account
  auto-convert to a paid plan (requires a card on file, collected explicitly and
  disclosed at trial start, never silently), downgrade to a free tier, or lock?
  Whichever it is, restate it as the trial nears its end, not just once at signup
  three weeks earlier.
- **No surprise charge.** If a card was collected at trial start for
  auto-conversion, send an explicit reminder (email and in-app) a few days before
  the trial ends stating the exact amount and date the charge will occur. A trial
  that silently becomes a charge with no reminder is functionally the same as an
  unauthorized charge from the customer's point of view, regardless of what the
  terms of service technically permitted.

---

## 13. Enterprise / Quote-Based Paths

- A "Contact sales" tier is legitimate **alongside** self-serve plans, never as the
  *only* path for a product that otherwise supports self-serve billing — reserve it
  for genuinely custom needs (volume discounts, custom contracts, SSO/compliance
  requirements, invoicing terms).
  See §15 for why "contact sales" as the sole upgrade path from a hard block is an
  anti-pattern.
- Where an org is already on a negotiated/quote-based contract, the usage dashboard
  and quota-progression rules from §§2-4 still apply — a custom contract is not a
  reason to withhold usage visibility; if anything, custom limits need clearer
  display since they don't match the public pricing page a support rep would
  otherwise reference.

---

## 14. Accessibility & Numeric Clarity

| Requirement | How |
|---|---|
| Price and period always paired | Never rely on a visually adjacent but unlinked period label — state "$49/month" as one text node/phrase so screen readers and copy/paste both preserve the pairing |
| Meter progress announced | Usage meters use `role="progressbar"` with `aria-valuenow`/`aria-valuemax` and a text alternative stating the same numbers, not a color-only bar |
| Quota-state color is not the only signal | Approaching/at-limit/over-limit states (§3) pair color with an icon and text label — color-blind users must not rely on amber-vs-red alone to distinguish "warning" from "blocked" |
| Dunning banners are announced | Payment-failure banners use `role="alert"` on first appearance so assistive tech users don't miss a state that affects access |
| Numeric tables (invoices, usage breakdowns) | Real `<table>` markup with header associations, not styled `div` grids, so amounts are read in row/column context |
| Cancellation and downgrade confirmations | Follow the same focus-management and confirm-dialog rules as [forms.md §12](./forms.md#12-accessibility) and [forms.md §9](./forms.md#9-destructive-actions) |

---

## 15. Anti-Patterns

| Pattern | Why it's hostile | Do instead |
|---|---|---|
| **Hidden cancel** | Forces a support contact or phone call to leave; violates click-to-cancel rules in several jurisdictions | Cancel reachable in the same place and click-count as upgrade (§7.1) |
| **Price shown only after signup** | The user commits an account/email before learning the cost, reducing their ability to comparison-shop | Publish pricing before any signup gate |
| **Auto-upgrade on overage without consent** | Silently converts a usage spike into a billing surprise | Warn at the approaching/at-limit states (§3) and require explicit approval before any overage charge |
| **"Contact sales" as the only path** | Removes self-serve agency for customers the product otherwise supports self-serve | Reserve quote-based paths for genuinely custom needs (§13); keep self-serve upgrade available everywhere else |
| **Countdown pressure timers** ("Offer expires in 09:58") on billing pages | Manufactures urgency around a decision that has no real deadline, a classic dark pattern | State real dates only (trial end, renewal date) — never a fabricated countdown |
| **Multi-screen retention gauntlet** | Each added screen exists only to reduce completed cancellations | One retention screen, equal-weight cancel option (§7.2) |
| **Proration described in words only** | "Your card will be charged a prorated amount" with no number leaves the user to confirm blind | State the exact number before confirmation (§5.2) |
| **Pending invites excluded from seat count** | Lets an account silently over-provision past its seat limit | Count pending invites immediately (§8) |

---

## 16. Billing Coverage Checklist

- [ ] Plan page, usage dashboard, invoice history, payment methods, seat management, upgrade/downgrade, and cancellation are each reachable and each show the minimum content in §1
- [ ] Every usage meter states the unit, reset date/timezone, a projection to period end, and links to a per-resource breakdown
- [ ] Quota progression (normal → approaching → at limit → over limit → hard stop) is fully designed, not just the hard-stop state
- [ ] No limit is discovered by an in-task failure; the approaching state warns before the limit is hit
- [ ] Every blocked/degraded state names the exact action that unblocks it, inline
- [ ] Upgrade shows a plan comparison with the current plan marked and the actual prorated charge as a number
- [ ] Downgrade lists specific losses computed from current usage/config, blocks on unresolved conflicts, and offers a data export
- [ ] Cancellation is reachable in as few clicks as signup/upgrade
- [ ] Retention alternatives (pause, downgrade) are offered at most once, with cancel given equal visual weight
- [ ] Cancellation states the exact data-retention window and deletion date
- [ ] Adding/removing a seat is prorated correctly and disclosed in plain numbers; pending invites count toward the seat limit immediately
- [ ] Every invoice is a downloadable PDF with tax/VAT fields; billing contact is separate from account owner
- [ ] Dunning follows a defined banner escalation with a stated grace period and a card-update path that clears the banner and retries immediately
- [ ] Every displayed price states its billing period and currency together
- [ ] Tax is disclosed before purchase wherever determinable, not only on the final invoice
- [ ] Free trial shows days remaining without nagging, states exactly what happens at expiry, and never auto-charges without an explicit prior reminder
- [ ] Enterprise/quote paths exist alongside, never instead of, self-serve billing
- [ ] No anti-pattern from §15 is present anywhere in the billing surfaces
- [ ] Meters, dunning banners, and confirmations meet the accessibility requirements in §14

---

## References

- [../patterns/components.md](../patterns/components.md) — progress bar, banner, and table primitives used for meters and dunning
- [../patterns/interaction.md](../patterns/interaction.md) — timing for banner escalation and notification cadence
- [../patterns/accessibility.md](../patterns/accessibility.md) — live regions, focus management, color-independent state signaling
- [../eval/rubrics/app-ui-rubric.md](../../eval/rubrics/app-ui-rubric.md) — scoring billing/usage surfaces in a design review
- [./index.md](./index.md) — application UI file map and design sequence
- [./forms.md](./forms.md) — confirm-dialog copy formula and destructive-action rules reused for downgrade/cancellation
- [./states.md](./states.md) — quota, error, and degraded-state patterns this specializes for billing
- [./data-display.md](./data-display.md) — invoice and usage-history table conventions
- [./overlays.md](./overlays.md) — modal vs. inline placement for upgrade/downgrade/cancel confirmations
- [./dashboards.md](./dashboards.md) — usage-trend charting and per-widget failure applied to usage dashboards
- [./onboarding-and-settings.md](./onboarding-and-settings.md) — where plan, seats, and payment methods live within settings IA
- [./notifications.md](./notifications.md) — approaching-limit, dunning, and trial-ending notification channels and timing
- [./data-import-export.md](./data-import-export.md) — the data-export flow offered at downgrade and cancellation
- [./elegance-playbook.md](./elegance-playbook.md) — restraint and clarity in pricing and numeric presentation
- [./exemplars.md](./exemplars.md) — reference billing flows worth studying

---

*Version: 0.1.0*
