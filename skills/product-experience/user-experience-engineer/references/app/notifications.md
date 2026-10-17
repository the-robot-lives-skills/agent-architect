# Notifications

> The system that decides whether, where, and how urgently to interrupt a user who isn't looking at the screen right now — as distinct from feedback for a user who is.

`./overlays.md §6` covers *transient in-page feedback* (toasts, banners) for a user actively looking at the app. This file covers the *notification system*: the object model, inbox, badges, channels, and preferences that decide what reaches a user who is elsewhere — in another tab, another app, or away entirely.

## Table of Contents

- [1. The Channel Matrix](#1-the-channel-matrix)
- [2. The Routing Rule](#2-the-routing-rule)
- [3. The Notification Object Model](#3-the-notification-object-model)
- [4. The Inbox Surface](#4-the-inbox-surface)
- [5. Badge Counts](#5-badge-counts)
- [6. Grouping & Batching](#6-grouping--batching)
- [7. Real-Time Delivery](#7-real-time-delivery)
- [8. Preference Architecture](#8-preference-architecture)
- [9. Transactional Email as an App Surface](#9-transactional-email-as-an-app-surface)
- [10. Push Permission Priming](#10-push-permission-priming)
- [11. Notification Fatigue as a Design Failure](#11-notification-fatigue-as-a-design-failure)
- [12. Accessibility](#12-accessibility)
- [13. Failure Modes](#13-failure-modes)
- [References](#references)

---

## 1. The Channel Matrix

Seven channels, each with a different cost to the user and a different guarantee of reaching them. Choosing a channel is choosing how much of the user's attention you're willing to spend to make sure they see something.

| Channel | Latency | Interruption cost | Persistence | Reaches user when away | Belongs on it |
|---|---|---|---|---|---|
| **In-app inbox** | Real-time to next visit | None (passive until opened) | Durable, until read/archived | No | Anything worth remembering, whether or not it's urgent |
| **Toast** | Real-time | Low (auto-dismisses) | None — gone in 4–8s | No | Only the in-the-moment case; see [./overlays.md §6.3](./overlays.md#63-notification-center-vs-toast) |
| **Badge/count** | Real-time | None until noticed | Durable until cleared | No | A glanceable summary pointing at the inbox — never the sole channel for anything actionable |
| **Email** | Minutes (batched) to real-time (transactional) | Medium — lands in a shared, high-volume inbox | Durable indefinitely | Yes | Anything the user needs even if they don't open the app for days |
| **Push (mobile/desktop)** | Seconds | High — interrupts whatever the user is doing on that device | Durable in the OS notification center until cleared | Yes | Time-sensitive, individually meaningful events only |
| **SMS** | Seconds | Very high — treated as urgent by convention, costs money in some regions | Durable in the user's messages | Yes | Security codes, critical alerts, and only what the user explicitly opted into at this cost |
| **Webhook / Slack** | Seconds | Depends on the receiving system/channel | Durable in the destination system | Yes, if the destination is monitored | Team-facing or automation-facing events, not individual user notifications |

**Do:** treat the in-app inbox as the durable source of truth and every other channel as a *delivery mechanism* pointing back at it. An event that only ever exists as a toast or a push notification, with no inbox record, cannot be reviewed later — see [§3](#3-the-notification-object-model).
**Don't:** use push or SMS as a default channel for anything the user hasn't explicitly indicated is worth that interruption cost. Both carry reputational cost per §11 — every unwanted push measurably increases the odds of a disabled permission or an uninstalled app.

---

## 2. The Routing Rule

Before wiring an event to any channel, answer three questions in order. The answers determine which channels are eligible — not preference, not "let's send everything everywhere."

```mermaid
flowchart TD
    A[Event occurs] --> B{Does the user need\nto act on it?}
    B -- yes, time-sensitive --> C{Will they see it if\nthey're not in the app?}
    B -- no, informational only --> G[In-app inbox + badge only]
    C -- must reach them even if away --> D[Push and/or email, plus inbox record]
    C -- fine if seen next visit --> E[In-app inbox + badge, no push]
    D --> F{Is it meaningful alone,\nor only in aggregate?}
    F -- alone --> H[Individual notification]
    F -- only in aggregate --> I[Batch/digest — see Section 6]
```

1. **Does the user need to act on it?** If not, it never earns push, SMS, or a standalone email — it's an inbox entry and, at most, a badge increment. An "informational" event that interrupts a device is the single most common cause of notification fatigue (§11).
2. **Does it need to reach them when they're away?** If the answer is no — the user will naturally revisit the app and see it — it stays in the inbox. Only events that lose value by waiting (an approval blocking someone else, a security alert, a message from a person expecting a timely reply) earn an away-reaching channel.
3. **Is it individually meaningful, or only meaningful in aggregate?** "Kim commented on your document" is meaningful alone. "Someone viewed your profile" is not — 40 profile views is a data point, one profile view is noise. Aggregate-only events go through the batching/digest path (§6), never as 40 individual pushes.

---

## 3. The Notification Object Model

Every notification is a fact of the shape **actor did verb to object, relevant to target**, at a timestamp, with a read state and an optional actionable payload. This shape is not optional scaffolding — it's the reason grouping, digesting, and rendering a coherent inbox are possible at all.

```ts
interface Notification {
  id: string;
  actor: { id: string; name: string; avatarUrl?: string } | { system: true; name: string };
  verb: string;                    // "commented", "approved", "assigned", "failed", "mentioned"
  object: { type: string; id: string; label: string };      // the thing acted upon
  target?: { type: string; id: string; label: string };     // the containing context, if different from object
  createdAt: string;               // ISO-8601
  readAt: string | null;
  archivedAt: string | null;
  groupKey?: string;                // notifications sharing this key may collapse into one row — see §6
  actionable?: {
    primaryAction: { label: string; href: string };
    secondaryAction?: { label: string; href: string };
  };
  channelsSent: Array<"inbox" | "toast" | "push" | "email" | "sms">;
}
```

**Why the shape matters for grouping:** "3 people commented on Invoice #104" is only renderable as one row because three `Notification` objects share `object` (`Invoice #104`) and `verb` (`commented`) but differ in `actor`. Without a consistent actor/verb/object/target decomposition, a batching system has nothing structured to fold on — it would have to parse rendered strings, which is exactly backwards. Design the object model before designing the inbox UI; the UI falls out of the model, not the reverse.

**`target` vs `object`:** a comment on a task inside a project has `object = the task` and `target = the project` — this lets the inbox show "…in Atlas Migration" as context without it being the primary subject line.

---

## 4. The Inbox Surface

### 4.1 Anatomy

```
┌──────────────────────────────────────────────────────────────────────────┐
│  Notifications                    All · Mentions · Approvals   [⋯] [×]   │  filter tabs by type
├──────────────────────────────────────────────────────────────────────────┤
│  ● Kim and 2 others commented on Invoice #104           2m ago     [Reply]│  unread: dot + bold
│  ○ Your export "Q3 report.csv" is ready                12m ago  [Download]│  read: no dot, regular weight
│  ○ Run atlas-4192 failed                                 1h ago     [View]│
│  ● Jo requested your approval on "Vendor contract"        3h ago  [Approve]│
├──────────────────────────────────────────────────────────────────────────┤
│                    [ Mark all as read ]         [ Load more ]            │  footer, unbounded stream
└──────────────────────────────────────────────────────────────────────────┘
```

| Element | Spec | Reason |
|---|---|---|
| Unread indicator | Filled dot + bold subject line | Two redundant signals (shape + weight) survive color-blindness and grayscale contexts |
| Type filter tabs | All / Mentions / Approvals / (product-specific types) | An unbounded stream of mixed types becomes unscannable past ~20 entries without a way to isolate one kind |
| Per-item primary action | Inline button matching the `actionable.primaryAction` from the object model | Lets the user resolve a notification without leaving the inbox — resolving in place is what makes "mark all as read" meaningful rather than a lie |
| Timestamp | Relative, per [./data-display.md §3](./data-display.md#3-typographic-rules-for-data) date conventions | Same recency-legibility rules apply here as in any list |

### 4.2 Unread State and How It's Cleared

| Action | Effect |
|---|---|
| Opening the inbox | Does **not** mark everything read — only viewing/scrolling past an item, or explicit "Mark all as read," clears unread state | Auto-marking on open means a user who glances and closes never actually saw the content, but it's now gone from their unread count — this is the #1 cause of "I know I had a notification but I can't find it now" |
| Clicking an item's primary action | Marks that item read | Acting on something implies having seen it |
| "Mark all as read" | Bulk-clears unread state without archiving | Read ≠ archived — a read notification is still visible in the list until the user explicitly archives or it ages out |

### 4.3 Filtering by Type

Filter tabs should reflect the taxonomy the user actually cares about (mentions, approvals, system alerts), not the internal event-type enum. If the product has more than ~6 event types, group them under 3–5 user-facing tabs rather than exposing every internal type as its own tab.

### 4.4 Mark-All-Read, Archive vs Delete

| Action | Effect | Recoverable |
|---|---|---|
| Mark as read | Clears the unread dot; item stays in the list | N/A — not destructive |
| Archive | Removes from the default view; retrievable via an "Archived" filter | Yes, always |
| Delete | Permanently removes the notification record | Should mirror the record's real deletability — if the underlying event (a comment, an approval) still exists, prefer archive-only and never offer true delete, since deleting the *notification* while the *event* persists is confusing bookkeeping the user didn't ask for |

**Do:** default to archive, not delete, as the "clear this" action. Most notification systems don't need a delete concept at all.

### 4.5 Empty State

A cleared inbox should feel like an accomplishment, not a dead end — one line and no more: "You're all caught up." Never show a bare icon with no text, per the same rule as zero-results states in [./search-and-findability.md §10](./search-and-findability.md#10-zero-results-design).

### 4.6 Pagination of an Unbounded Stream

Notification streams are unbounded and append-only — new items arrive continuously. Use **cursor-based "Load more"**, not numbered pagination (per [./data-display.md §8](./data-display.md#8-pagination-infinite-scroll--load-more), this is exactly the "logs, event streams" case that table favors cursor+load-more over page numbers): a numbered page 3 of a live stream shifts under the user as new notifications arrive above it, while a cursor anchored to "everything older than the last item I saw" doesn't.

---

## 5. Badge Counts

### 5.1 What Counts

A badge counts **unread, unarchived, actionable-or-meaningful** notifications — not every row ever created. Counting archived or already-acted-on items inflates the number past what the user experiences as "things I haven't dealt with," which is the only thing a badge should represent.

### 5.2 Dot vs Number

| Signal | Use when |
|---|---|
| **Bare dot** (no number) | The exact count doesn't matter to the decision to check — e.g., a settings section with unread items, where "some" is all the user needs to know |
| **Number** | The magnitude itself is informative — an approvals queue where "12 pending" vs "1 pending" changes urgency |

### 5.3 The >99 Rule

Cap the displayed number at **99+** (or a locale-appropriate equivalent). A badge reading "1,247" is not more informative than "99+" — past a small number, the exact count stops changing behavior, and a large precise number just looks alarming or broken.

### 5.4 Why an Unread Count That Never Reaches Zero Trains Users to Ignore It

A badge is a promise: "this number, once you address it, goes away." If the count structurally can't reach zero — because it includes non-actionable informational noise, or because new items arrive faster than any user could plausibly clear them — users learn within days that the number is decorative, and they stop checking it even when a genuinely urgent item is buried in it. This is the badge-level version of fatigue (§11): the fix is almost never a UI tweak, it's routing fewer things into the badge's count in the first place (§2).

---

## 6. Grouping & Batching

### 6.1 "3 People Commented," Not 3 Rows

When multiple notifications share `object` and `verb` within a time window, collapse them into one row naming the actors and the count:

```
● Kim, Jo, and Sam commented on Invoice #104          2m ago
```

- Up to 2 actors: name both ("Kim and Jo commented…").
- 3+: name the first, count the rest ("Kim and 2 others commented…").
- Clicking the group opens the object with all the underlying comments visible — the group is a rendering collapse, not a data loss; every underlying `Notification` object still exists and is individually accessible.

### 6.2 Time-Window Collapsing

Group notifications sharing a `groupKey` that arrive within a rolling window (typically 15–30 minutes for high-frequency events like comments, longer for lower-frequency ones like approvals) into a single row, and keep extending the window while new matching events keep arriving — don't hard-cut at a fixed clock boundary that could split one burst of activity into two rows.

### 6.3 Digest Cadence

| Frequency of underlying events | Digest cadence | Reason |
|---|---|---|
| Continuous, low individual value (activity feed items, views) | Daily or weekly digest email only — never individual pushes | Individually near-worthless; valuable only as a rollup |
| Several per day, each somewhat meaningful | Real-time in-app + optional daily email digest | In-app is fine at this volume; email digest avoids inbox spam for users who don't live in the app |
| Rare, individually significant (an approval, a mention, a failure) | Real-time on every eligible channel per §2's routing rule | Batching a rare, meaningful event delays exactly the case where speed matters most |

Let users choose digest frequency per notification type in the preference matrix (§8) rather than hard-coding one cadence for the whole product.

---

## 7. Real-Time Delivery

### 7.1 The "Don't Shift the Reading Position" Rule

A new notification arriving while the user is actively reading the inbox must **never** insert itself above the item currently in view and push the user's reading position down. This is the same principle as a chat app that doesn't yank you away from a scrolled-up conversation when a new message arrives elsewhere.

Implementation pattern:
- If the user is scrolled to the top of the list (viewing the newest items), a new arrival may prepend live, since it doesn't displace anything they were reading.
- If the user has scrolled down (reading older items), queue new arrivals and show a small, dismissible "3 new" pill anchored above the visible viewport that the user can click to jump to and reveal — never auto-insert.

### 7.2 Delivery Mechanism

Real-time in-app delivery is typically a WebSocket or SSE push updating a local store, which then renders using the same component the initial page-load fetch renders — never a separate rendering path for "live" vs "loaded" notifications, since divergent code paths are how live items end up missing fields the loaded ones have.

---

## 8. Preference Architecture

### 8.1 The Per-Type × Per-Channel Matrix

```
                          In-app   Email   Push   SMS
Comments on my items        ●       ○       ○      —
Mentions                    ●       ●       ●      —
Approval requests           ●       ●       ●      ○
Weekly summary               —       ●       —      —
Security alerts              ●       ●       ●      ●   (SMS locked on — see below)
```

- Rows = notification types (from the taxonomy in §4.3); columns = channels from §1.
- Cells are independently toggleable except where a type has a mandatory channel (security alerts should not be fully mutable — see below).
- Store the matrix per user, and expose it as one settings page, not scattered per-feature toggles — a user who wants to reduce email volume overall should find every email-producing type in one place.

### 8.2 Sensible Defaults

| Type category | Default state | Reasoning |
|---|---|---|
| Directly addressed to the user (mention, assignment, direct message) | All channels the user has enabled globally | High individual relevance justifies the interruption by default |
| About the user's own created content (someone commented on their doc) | In-app + email, push off by default | Meaningful, but rarely time-critical enough to justify default device interruption |
| Ambient/aggregate (activity feed, views) | In-app only, off for email/push by default | Per the routing rule in §2 — never earns an away-reaching channel by default |
| Security-relevant (new login, password change) | All channels, with limited or no opt-out | The cost of a missed security alert outweighs the cost of an unwanted one |

### 8.3 Mute/Snooze Per Object

Beyond the global type × channel matrix, let users mute notifications on a **specific object** ("Mute this thread," "Snooze this project for 1 week") without changing their global preferences. This is the difference between "I don't want mention notifications" (a preference) and "I don't care about this one noisy thread" (a per-object override) — conflating the two forces users into an all-or-nothing choice they didn't want.

### 8.4 Do-Not-Disturb Hours

| Rule | Spec |
|---|---|
| Scope | Applies to push and SMS only — email and in-app inbox entries still land, just without a device interruption | The record shouldn't be delayed, only the interruption |
| Timezone | Based on the user's device/profile timezone, not server time | A DND window computed in the wrong timezone is worse than no DND window |
| Override | Security-critical alerts may bypass DND — say so explicitly in the settings copy so it isn't a surprise | A user must never discover a DND bypass by being woken up unexpectedly with no prior disclosure |
| Queuing | Suppressed pushes during DND are delivered as a single batched push at the window's end, not as a flood the instant DND lifts | Dumping 14 pushes at 8:00am the moment DND ends recreates the interruption the feature exists to prevent |

### 8.5 Unsubscribe That Actually Works

Every email notification includes an unsubscribe link (or a "Manage preferences" link for anything short of full unsubscribe) that:
- Requires **no login** to act on — the recipient may not have an active session, and forcing one is a common reason unsubscribes silently fail.
- Takes effect **immediately**, not "within a few business days."
- Unsubscribes from that **specific type**, with a link to the full preference matrix (§8.1) for broader changes — a global unsubscribe from one email should not be the only option when the user might want to keep other types.

### 8.6 The Legal/CAN-SPAM Edge

Transactional email (§9) — receipts, password resets, direct replies to the user's own action — is generally exempt from unsubscribe requirements under CAN-SPAM and similar regimes. **Marketing or engagement email is not**, even when it's triggered by in-app activity (a "you have unread notifications" nudge email is marketing-adjacent, not transactional). Classify each email type correctly before deciding whether it needs an unsubscribe link — misclassifying a promotional digest as "transactional" to dodge the unsubscribe requirement is a compliance risk, not a growth hack.

---

## 9. Transactional Email as an App Surface

Transactional email is not an afterthought CC of an in-app event — for a user who isn't currently in the app, it may be the *only* surface they see. Design it with the same rigor as an in-app screen.

| Element | Rule | Reason |
|---|---|---|
| **Subject-line formula** | `{Actor/System} {verb} {object}` — mirror the notification object model directly: "Kim commented on Invoice #104," "Your export is ready" | A subject line that requires opening the email to understand what happened has already failed the inbox-scanning test every user applies |
| **Preheader** | The next most useful fact (a snippet, a due date, a count), since most clients show ~40-90 characters of it next to the subject | Wasting the preheader on "View this email in your browser" throws away free real estate every recipient sees before opening |
| **Single primary action** | One button, one clear verb ("View comment," "Approve," "Download"). Secondary actions as plain text links below, never a second competing button | Multiple equally-weighted CTAs force the recipient to parse intent that the notification object model already resolved server-side — the email should tell them, not ask them |
| **Plain-text fallback** | Every HTML email ships a plain-text `multipart/alternative` version with the same primary action's URL spelled out | Plain-text clients, accessibility tools, and spam filters all rely on it; an HTML-only transactional email is a silent failure for a nontrivial slice of recipients |
| **Deep link that survives login** | The button's URL encodes the destination and survives an auth redirect — clicking "View comment" from a logged-out state should land on that comment after login, not on a generic dashboard | Losing the destination after a forced login is the most common way a transactional email's entire purpose is defeated |
| **Dark-mode caveats** | Email clients apply dark mode inconsistently (some invert colors client-side, ignoring your CSS). Set explicit background colors on every container element rather than relying on transparency, and test actual rendering in at minimum Apple Mail, Gmail, and Outlook dark modes | A logo or button that "looks fine" in your editor can render as invisible white-on-white or illegible text after an email client's own dark-mode color inversion |

---

## 10. Push Permission Priming

**Never prompt for push permission on first load.** A cold permission prompt, before the user has any idea what they'd be opting into, produces the lowest possible opt-in rate and — critically — a denial is difficult or impossible to re-prompt for on most platforms, so a wasted first attempt can permanently close the channel.

**Ask after the user has done something that implies value:**

| Trigger | Why it works |
|---|---|
| User completed an action whose result they'd want to know about asynchronously (kicked off a long export, sent an invite awaiting a reply) | The value of push is now concrete and specific ("get notified when this finishes") rather than abstract |
| User has opted into an in-app notification type that would benefit from push (checked "Notify me" on a specific thread) | They've already expressed the underlying intent; push is just the delivery upgrade |
| User has used the product across N sessions (a rough proxy for "this is a habit, not a bounce") | Filters out permission prompts shown to users who churn before push would ever matter |

**Priming pattern:** show an in-app, dismissible explanation *before* the OS-level prompt — "Want a push notification when your export finishes?" with Yes/Not now — and only trigger the actual OS permission dialog after an affirmative click. This "soft ask" lets a "no" cost nothing (re-askable anytime) while reserving the OS's one-shot prompt for a moment you're confident will get a yes.

---

## 11. Notification Fatigue as a Design Failure

Fatigue is not a user attitude problem to route around with copy — it's a measurable signal that the routing rule (§2) or the volume defaults (§8.2) are wrong, and it should be tracked with the same rigor as any other product health metric.

| Signal | What it indicates | Threshold worth investigating |
|---|---|---|
| **Open rate** (notifications opened / notifications delivered) | A falling open rate over time on a given type means that type has stopped earning attention — either it's too frequent, or it stopped being relevant | A sustained drop of >20% relative over a month on any one type |
| **Mute rate** (% of users who mute a type within 7 days of first receiving it) | Direct, unambiguous rejection signal — users don't mute things they value | >10% mute rate on a type in its first week strongly suggests the type shouldn't be on by default |
| **Time-to-open** | A growing median time-to-open suggests the notification is being deprioritized mentally even when eventually opened — an early warning ahead of an outright mute | A steady upward trend over successive weeks, independent of the absolute value |
| **Push permission revocation rate** | The most expensive failure — once revoked, the channel is closed to *every* future type, not just the one that caused fatigue | Any sustained upward trend; this metric should have an owner and an alert, not just a dashboard |

**Do:** treat a rising mute rate on a notification type as a bug report, and fix it by narrowing the routing (fewer events qualify) or the default channel (drop from push to in-app-only), not by making the mute button harder to find.
**Don't:** add a notification for every new feature by habit. Every new type competes for the same finite attention budget every other type already drew down — audit the existing set before adding to it, not after fatigue shows up in the metrics.

---

## 12. Accessibility

| Requirement | Detail |
|---|---|
| `aria-live="polite"` region for arriving notifications | New in-app notifications announce without interrupting whatever the screen reader user is currently doing — never `assertive`, which would cut off their current reading mid-sentence |
| Focus is never stolen | A notification arriving must not move keyboard focus away from what the user is doing — the badge count updates and the live region announces, but the DOM focus stays put, mirroring the "don't shift the reading position" rule in [§7.1](#71-the-dont-shift-the-reading-position-rule) |
| Count announced, not just visually updated | The live region includes the new count in its announcement text ("3 new notifications"), since a screen-reader user can't see a badge number update silently |
| Inbox list is a real list | `role="list"`/`role="listitem"` (or native `<ul>`/`<li>`) so assistive tech reports position and total count, matching the list semantics used elsewhere per [../patterns/accessibility.md](../patterns/accessibility.md) |
| Per-item actions are real, labeled controls | An inline "Approve" button needs an accessible name that includes context ("Approve Vendor contract"), not a bare "Approve" repeated identically across every row |
| Read/unread state exposed to AT | Don't rely on bold weight and a colored dot alone — expose unread state via `aria-label` prefix ("Unread: Kim commented on…") or `aria-current`/`aria-selected` conventions consistent with the rest of the app |

### Section checklist

- [ ] Every event routed through the three routing questions in [§2](#2-the-routing-rule) before a channel is chosen
- [ ] Notification object model (actor/verb/object/target/timestamp/read state/actionable payload) defined before the inbox UI is built
- [ ] Inbox supports type filtering, mark-all-read, archive (not delete-by-default), and an honest empty state
- [ ] Unread state cleared only by genuine viewing/action or explicit "mark all read" — never by merely opening the panel
- [ ] Badge count excludes archived/non-actionable noise; capped at 99+; dot vs number chosen per §5.2
- [ ] Related notifications grouped ("3 people commented"), with a sensible rolling time window
- [ ] Digest cadence configurable per type, defaulting per the volume/value table in §6.3
- [ ] Real-time arrivals never shift the user's reading position
- [ ] Preference matrix covers every type × channel combination in one settings page, with sensible per-category defaults
- [ ] Per-object mute/snooze available independent of global preferences
- [ ] DND hours suppress push/SMS only, respect device timezone, batch on release, and disclose any security bypass
- [ ] Unsubscribe requires no login, takes effect immediately, and scopes to the specific type
- [ ] Transactional vs marketing email classified correctly for unsubscribe/CAN-SPAM purposes
- [ ] Every transactional email has a formulaic subject line, a useful preheader, one primary action, a plain-text fallback, a login-surviving deep link, and verified dark-mode rendering
- [ ] Push permission is never requested on first load; primed with a dismissible in-app ask tied to a concrete value moment
- [ ] Open rate, mute rate, time-to-open, and push-revocation rate tracked per notification type with an owner
- [ ] `aria-live="polite"` used for arrivals; focus never stolen; counts announced; inbox uses real list semantics

---

## References

- [./overlays.md](./overlays.md) — transient in-page feedback (toasts, banners), the surface this file's channel matrix builds on
- [./states.md](./states.md) — empty/loading/error state patterns applied to the inbox's own states
- [./data-display.md](./data-display.md) — list rendering, pagination-of-unbounded-streams conventions reused for the inbox
- [./search-and-findability.md](./search-and-findability.md) — filtering the inbox by type, zero-state design principles shared with zero-notification states
- [./app-shell.md](./app-shell.md) — badge placement in the shell, status-bar-level system notices
- [./onboarding-and-settings.md](./onboarding-and-settings.md) — where the preference matrix lives in settings, first-run priming copy
- [./ai-surfaces.md](./ai-surfaces.md) — AI-generated notification summaries and digest content
- [./collaboration.md](./collaboration.md) — presence and activity signals that feed the notification object model
- [../patterns/components.md](../patterns/components.md) — badge, list, and button component conventions
- [../patterns/interaction.md](../patterns/interaction.md) — motion and timing for arriving notifications
- [../patterns/accessibility.md](../patterns/accessibility.md) — live regions, list semantics, focus management
- [../design-tokens.md](../design-tokens.md) — badge color and elevation tokens
- [../eval/rubrics/app-ui-rubric.md](../../eval/rubrics/app-ui-rubric.md) — scoring notification design in a design review

---

*Version: 0.1.0*
