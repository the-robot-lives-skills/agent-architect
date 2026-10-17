# Application State Design

> The state matrix: every state a screen can be in, what triggers it, what the user sees, and what they can do about it.

## Table of Contents

- [1. The State Matrix](#1-the-state-matrix)
- [2. Empty States](#2-empty-states)
- [3. Loading States](#3-loading-states)
- [4. Optimistic Updates](#4-optimistic-updates)
- [5. Error States](#5-error-states)
- [6. Permission & Authorization States](#6-permission--authorization-states)
- [7. Offline, Stale & Degraded](#7-offline-stale--degraded)
- [8. Long-Running Work](#8-long-running-work)
- [9. Placement: Toast vs Inline vs Page](#9-placement-toast-vs-inline-vs-page)
- [10. Accessibility of State Changes](#10-accessibility-of-state-changes)
- [11. Implementation](#11-implementation)
- [12. State Coverage Checklist](#12-state-coverage-checklist)
- [References](#references)

---

## 1. The State Matrix

### 1.1 The Rule

**Design the empty state and the error state before the happy path.**

Reason: the happy path is the state you will see least in production and the state
you are least likely to get wrong. A list view with 40 rows of seed data looks fine
in any layout. The same view on day one (zero rows), after a bad filter (zero rows,
different cause), during a cold fetch (no rows yet), and after a 403 (rows exist but
are not yours) are four different screens with four different copy blocks and four
different actions. If you design them last, they get a centered gray "No data" and
the user is stuck.

A practical consequence: when you write the component, write the `switch` on state
first and fill in the populated branch last. See [11.1](#111-state-machine-view-renderer).

### 1.2 Canonical State List

Every data-backed view should have an explicit answer for each row. "N/A" is a valid
answer; *unconsidered* is not.

| State | Trigger | What the user sees | Action offered |
|---|---|---|---|
| **Ideal / populated** | Fetch succeeded, rows > 0 | The real content | Primary workflow actions |
| **Empty — first run** | Fetch succeeded, rows = 0, no filters, account is new | Teaching state: what this screen is for + a seed action | "Create your first X", "Import", "Load sample data" |
| **Empty — no results** | Fetch succeeded, rows = 0, search query present | Neutral "No matches for *term*" + the query echoed | Clear search, broaden query, search elsewhere |
| **Empty — filtered** | Fetch succeeded, rows = 0, filters active | "No X match these filters" + a summary of active filters | Remove filter chips individually, "Clear all filters" |
| **Partial** | Some sub-resources failed (widget 3 of 6 errored) | Working parts render; failed part shows a scoped inline error | Retry that region only |
| **Loading — initial** | First fetch, no cached data | Skeleton matching final layout | Cancel if >5s expected |
| **Loading — more** | Pagination / infinite scroll | Existing rows stay; skeleton rows or a spinner at the tail | "Load more" fallback if auto-load fails |
| **Refreshing / stale** | Background refetch, cache older than TTL | Existing data at full opacity + a subtle "Updating…" or timestamp | Manual "Refresh" |
| **Saving** | Mutation in flight | Submit button in loading state, form fields locked or optimistic | Cancel where the request is abortable |
| **Error — fetch** | 500 / network failure / timeout | Inline error region replacing the content area | Retry (primary), report with error id |
| **Error — permission** | 403 | "You don't have access to X" + who can grant it | Request access, switch account, go back |
| **Error — not found** | 404 / deleted while open | "This X no longer exists" | Back to list, create new |
| **Offline** | `navigator.onLine === false`, or repeated network errors | Persistent status bar; cached data marked stale; writes queued | Retry now; view queued changes |
| **Rate limited** | 429 | "Too many requests. Retrying in 12s." with a live countdown | Wait (auto), or upgrade plan link |
| **Degraded / read-only** | Maintenance flag, replica lag, billing hold | Banner at top of app shell; write controls disabled with tooltips | Read freely; link to status page |
| **Over quota** | Plan limit reached | Blocking state on the *create* path only, not on reads | Upgrade, delete existing, contact sales |

### 1.3 State Precedence

When two states are simultaneously true, render the higher-precedence one. Do not
render a skeleton inside an offline banner inside a permission error.

```mermaid
flowchart TD
    A[Render request] --> B{Authorized?}
    B -- no --> P[Permission state]
    B -- yes --> C{Resource exists?}
    C -- no --> N[Not-found state]
    C -- yes --> D{Fetch errored?}
    D -- yes --> E{Offline?}
    E -- yes --> O[Offline state + cached data]
    E -- no --> ER[Error state + retry]
    D -- no --> F{Have data?}
    F -- no --> G{First load?}
    G -- yes --> S[Skeleton]
    G -- no --> EM{Filters or query active?}
    EM -- yes --> NR[Empty: no results / filtered]
    EM -- no --> FR[Empty: first run]
    F -- yes --> H[Populated + optional stale/refreshing chrome]
```

Precedence order, highest first: **permission → not-found → offline → error → empty → loading → populated.**
Reason: loading and populated are the only states the user can act *through*; every
other state is a wall, and showing a wall behind a wall wastes a screen.

---

## 2. Empty States

### 2.1 Anatomy

```
┌───────────────────────────────────────────────┐
│                                               │
│                  ┌─────┐                      │  1. Illustration or icon
│                  │  ▤  │                      │     56-96px, muted, optional
│                  └─────┘                      │
│                                               │
│         No invoices yet                       │  2. Headline
│                                               │     Sentence case, <= 6 words
│   Invoices you create or import appear        │  3. Explanation
│   here. They sync to your accounting          │     1-2 sentences, <= 140 chars
│   export nightly.                             │     Say what the screen is FOR
│                                               │
│      ┌──────────────┐   ┌──────────────┐      │  4. Primary action (filled)
│      │ New invoice  │   │   Import…    │      │  5. Secondary action (outline)
│      └──────────────┘   └──────────────┘      │
│                                               │
│           How invoices work →                 │  6. Learn-more link (tertiary)
│                                               │
└───────────────────────────────────────────────┘
   max-width: 420px, centered in the content region
```

Only #2 and #4 are mandatory. Drop the illustration in dense/enterprise UIs and in
any empty state the user will see repeatedly (a filtered table) — a full illustration
for a routine "no matches" reads as melodrama.

### 2.2 First-Run vs No-Results

These are the two empty states teams most often collapse into one. They have opposite
jobs.

| | Empty — first run | Empty — no results |
|---|---|---|
| **Cause** | The user has done nothing yet | The user's query/filter excluded everything |
| **Emotional register** | Invitational, teaching | Neutral, factual |
| **Job** | Explain the feature; get to first value | Get the user back to results fast |
| **Headline** | "No invoices yet" | "No invoices match *acme*" |
| **Body** | What this screen does and why it matters | Nothing, or one line on what was searched |
| **Illustration** | Yes — this is a moment worth investing in | No — it is noise on a repeated state |
| **Primary action** | Create / import / seed sample data | Clear search / clear filters |
| **Apology** | None ("Sorry, nothing here" is not welcoming) | **None.** Never "Sorry" — the user did nothing wrong |
| **Frequency** | Once per account per feature | Many times per session |

**Do:**
- Echo the query verbatim in the no-results headline so the user can spot their typo.
- Offer to relax the *narrowest* filter specifically: "No results with **status: archived**. Search all statuses?"
- Offer a seed path in first-run empty: sample data, an import, or a template. A create-button-only empty state strands users who don't yet know what a good record looks like.
- Keep the empty state inside the same layout frame as the populated state (same header, same toolbar), so the user's filters remain visible and editable.

**Don't:**
- Don't hide the search box or filter bar in the no-results state — the user needs the exact controls that caused it.
- Don't use the same component for both cases with only the string swapped; the action differs, which is the whole point.
- Don't show a first-run empty state to a user whose data merely failed to load. That is an error, and telling a user with 4,000 invoices "Create your first invoice" destroys trust.
- Don't animate empty-state illustrations on a state the user hits repeatedly.

### 2.3 Empty States in Sub-Regions

A table cell, a sidebar section, a chart, and a dropdown all need empty treatment,
and none of them should get the full anatomy above.

| Region | Treatment | Max height |
|---|---|---|
| Table (full) | Centered anatomy without illustration, inside `<tbody>` spanning all columns | Match ~6 rows |
| Sidebar section | One muted line, 13px: "No saved views" | 1 line |
| Chart | Axes still drawn, centered "No data for this range" | Chart height |
| Dropdown / combobox | "No matches" as a non-focusable option row | 1 option |
| Card grid | One line + a ghost "add" card as the primary action | 1 card |

---

## 3. Loading States

### 3.1 Choose by Expected Latency

Measure p50 and p95 for the endpoint; pick on p95.

| Expected latency | Technique | Why |
|---|---|---|
| **< 100ms** | Nothing. Render the result. | Below the perceptual threshold for causality — an indicator that flashes for 60ms reads as a glitch, not as feedback. |
| **100–300ms** | Nothing for reads. For writes, disable the trigger only. | The user's attention is still on the control they clicked; a spinner adds noise without adding information. |
| **300ms – 1s** | Inline spinner in the triggering control, or a delayed skeleton. | Past 300ms the UI feels unresponsive without an ack. |
| **1–5s** | Skeleton matching the final layout (reads) / button loading state + disabled form (writes). | Long enough for the user to look away; the skeleton preserves layout and sets an expectation of shape. |
| **> 5s** | Determinate progress if measurable; otherwise skeleton + a "still working" message at 10s and a cancel affordance. | Unbounded indeterminate spinners over 5s are read as "hung". |
| **Unknown / long-running** | Move it to a background job. Ack immediately, notify on completion. | See [8. Long-Running Work](#8-long-running-work). |

### 3.2 Skeleton vs Spinner vs Progress

| | Skeleton | Spinner | Progress bar | Optimistic |
|---|---|---|---|---|
| **Use when** | Layout of the result is known ahead of time | Small, localized, shape unknown | Percentage is genuinely measurable | Write is low-risk and near-certain to succeed |
| **Avoid when** | Result layout varies wildly (search across types) | The region is large (>1/3 viewport) — a lone spinner in a big empty box | You'd have to fake the percentage | Failure is costly, irreversible, or common |
| **Typical placement** | In-place, in the content region | Inside the button or beside the label | Top of the region, or in a status row | The final UI, immediately |
| **Perceived speed** | Fastest | Slowest | Fast when honest | Instant |

**Never fake a progress bar.** A bar that sits at 90% for 20 seconds is worse than a
spinner, because it made and broke a promise.

### 3.3 Anti-Flicker Rules

Three separate failure modes, three separate fixes.

| Problem | Rule | Value |
|---|---|---|
| Indicator flashes on fast responses | Delay before *showing* the indicator | **200–300ms** (use 250ms) |
| Indicator flashes off instantly after appearing | Minimum *display* duration once shown | **400–500ms** |
| Content jumps when data arrives | Skeleton geometry must match final geometry | Same line count, same heights, same paddings |

```css
/* Delay-then-hold loading indicator. No JS timers needed for the delay. */
.loading-indicator {
  opacity: 0;
  animation: loading-appear 0s linear 250ms forwards; /* 250ms delay */
}
@keyframes loading-appear { to { opacity: 1; } }

@media (prefers-reduced-motion: reduce) {
  .loading-indicator { animation-duration: 0.01ms; }
}
```

```css
/* Skeleton primitive. Shape it with width/height utilities at the call site. */
.skeleton {
  --skeleton-base: var(--color-surface-2, #e9eaec);
  --skeleton-sheen: var(--color-surface-3, #f4f5f6);
  background: linear-gradient(
    90deg,
    var(--skeleton-base) 0%,
    var(--skeleton-sheen) 40%,
    var(--skeleton-base) 80%
  );
  background-size: 200% 100%;
  animation: skeleton-shimmer 1.4s ease-in-out infinite;
  border-radius: var(--radius-sm, 4px);
  /* Occupy space even when empty so the row keeps its height. */
  display: block;
}
.skeleton--text  { height: 1em; margin-block: 0.25em; }
.skeleton--title { height: 1.5em; width: 40%; }
.skeleton--avatar{ height: 32px; width: 32px; border-radius: 50%; }

@keyframes skeleton-shimmer {
  from { background-position: 200% 0; }
  to   { background-position: -200% 0; }
}

@media (prefers-reduced-motion: reduce) {
  .skeleton { animation: none; background: var(--skeleton-base); }
}
```

**Do:**
- Build the skeleton from the *same layout component* as the real row, with children swapped for `.skeleton` blocks. Hand-drawn skeletons drift from the real layout within two sprints.
- Render exactly as many skeleton rows as the page size, capped at what fits the viewport (typically 5–10). Twelve skeleton rows for a 3-row result is a bigger layout shift than no skeleton at all.
- Keep the page header, toolbar, and filters live and interactive during a content-region load. Only the region that is actually changing should be skeletonized.

**Don't:**
- Don't skeleton a refetch of data you already have. Show the old data — that is [3.4](#34-refreshing-and-stale-data).
- Don't full-page-spinner a route transition when the shell is already known; render the shell and skeleton the content region. See [../app/app-shell.md](./app-shell.md).
- Don't animate skeletons under `prefers-reduced-motion: reduce`.

### 3.4 Refreshing and Stale Data

Once data has been shown, never take it away to show a loading state. Rule:
**first load gets a skeleton; every subsequent load keeps the previous data.**

| Signal | When | Treatment |
|---|---|---|
| Silent | Background poll < 30s interval, data unchanged | Nothing at all |
| Subtle | Background refetch in flight | 2px indeterminate bar at the top of the region, or a small spinner beside "Updated 2m ago" |
| Explicit | User pressed Refresh | Spinner inside the Refresh button; disable it while in flight |
| Stale marker | Data older than a domain-meaningful TTL (e.g. 5min for metrics) | "Updated 14m ago" in muted text, with a Refresh control beside it |
| Conflict | Server data changed under an open editor | Inline banner: "This record was updated by Dana. **Reload** / **Keep mine**" |

Never dim existing data below 100% opacity while refreshing — dimming is a disabled
signal, and the data is still valid and still readable.

---

## 4. Optimistic Updates

### 4.1 When It Is Safe

Apply the change to the UI before the server confirms only when **all** hold:

1. Failure probability is low (< ~1%) — a simple write against data you just read.
2. The action is reversible or idempotent (toggle, reorder, rename, add-to-list).
3. You can render the pre-mutation value locally (you have the whole record).
4. A rollback is not destructive to work the user did in the interim.

| Action | Optimistic? | Why |
|---|---|---|
| Toggle "favorite" | Yes | Trivially reversible, near-zero failure |
| Reorder a list | Yes | Visual, reversible, latency is very visible without it |
| Rename inline | Yes | Reversible; roll back to the old string |
| Add a comment | Yes, with a "sending" affordance | Reversible, but mark it pending so failure is legible |
| Delete a record | Yes **with an undo window** — see [4.3](#43-undo-window-instead-of-confirm) | Deletion is the case undo was invented for |
| Submit payment | **No** | Irreversible, money, users must see a real confirmation |
| Change permissions/roles | **No** | Security-sensitive; a false "you're an admin" is a lie |
| Anything the server rewrites (server-assigned id, computed totals, validation) | **No** | You cannot predict the result, so you'd show the wrong thing |

### 4.2 Rollback Presentation

If the request fails, three things must happen in this order:

1. **Revert the UI** to the pre-mutation value, immediately and without animation
   (an animated revert looks like a second user action).
2. **Explain it**, adjacent to the reverted element — not in a toast in the far
   corner, because the user's eyes are on the thing that just changed back.
3. **Offer retry** in that same explanation.

```tsx
// Minimal optimistic mutation with a legible rollback.
function useOptimistic<T>(initial: T, commit: (next: T) => Promise<T>) {
  const [value, setValue] = React.useState(initial);
  const [failure, setFailure] = React.useState<null | { previous: T; next: T }>(null);

  const apply = React.useCallback(async (next: T) => {
    const previous = value;
    setValue(next);            // 1. optimistic paint
    setFailure(null);
    try {
      const confirmed = await commit(next);
      setValue(confirmed);     // 2. reconcile with the server's truth
    } catch {
      setValue(previous);      // 3. revert, no transition
      setFailure({ previous, next });
    }
  }, [value, commit]);

  return { value, failure, apply, retry: () => failure && apply(failure.next) };
}
```

```tsx
{failure && (
  <p role="alert" className="field-error">
    Couldn’t save that change.{" "}
    <button type="button" className="link" onClick={retry}>Retry</button>
  </p>
)}
```

### 4.3 Undo Window Instead of Confirm

For reversible destructive actions, prefer **do it now + offer undo for 5–10s** over
a confirmation dialog. Reason: confirmation taxes 100% of actions to protect against
the ~2% that were mistakes, and users click through confirms reflexively — a dialog
they've dismissed 300 times stops being a decision point. An undo window taxes
nobody and actually catches the mistake.

Use a confirm dialog only when the action is **not** reversible within the window
(hard delete, sending an email, charging a card, revoking access that triggers
external side effects). See [forms.md §9](./forms.md#9-destructive-actions).

---

## 5. Error States

### 5.1 What a Good Error Message Contains

Six parts. The first three are mandatory.

| Part | Purpose | Example |
|---|---|---|
| **What happened** | Name the failure in the user's terms | "We couldn't save your invoice." |
| **Why** (if known and useful) | Prevents repeat attempts that will fail identically | "The customer record was deleted while you were editing." |
| **What to do** | The next concrete step | "Pick a different customer, or restore the deleted one." |
| **Retry affordance** | Recovery without a page reload | `[Retry]` button |
| **Error id** | Makes support tractable | "Reference: `err_7f3a2c`" (monospace, selectable) |
| **How to get help** | Only when self-recovery is impossible | "Contact support →" |

### 5.2 Message Rewrites

| Don't ship | Ship |
|---|---|
| "An error occurred." | "We couldn't load your projects." |
| "Error 500" | "Something went wrong on our end. Retrying usually works. (`err_7f3a2c`)" |
| "TypeError: Cannot read properties of undefined (reading 'map')" | "We couldn't display this report. We've logged the problem. (`err_9b1e40`)" |
| "Invalid input" | "Enter an email address like name@company.com" |
| "Request failed" | "That took too long to respond. Check your connection and retry." |
| "You do not have permission to perform this action." | "You need **Editor** access to change this. Ask Dana (workspace owner) for access." |
| "Oops! Something went wrong 😬" | Same as above, minus the cuteness — a user who just lost work does not want a joke |

**Do:**
- Write errors in second person about the user's object ("your invoice"), first person plural about your system's fault ("we couldn't", "on our end").
- Distinguish "you did something we can't accept" (fixable — say how) from "our system failed" (not the user's fault — say so and offer retry).
- Log the full technical detail server-side against the same error id you show.
- Preserve the user's input. An error that clears the form is a second, larger failure.

**Don't:**
- Don't expose stack traces, SQL, internal service names, or raw exception strings in the UI — they are unactionable for the user and are reconnaissance for an attacker.
- Don't blame the user ("You entered an invalid…"). State the requirement instead.
- Don't use exclamation marks or emoji in error copy.
- Don't say "Please try again later" without a retry button and without saying how much later.

### 5.3 Error Scope

Match the blast radius of the presentation to the blast radius of the failure.

| Failure scope | Presentation | Example |
|---|---|---|
| One field | Inline, under the field, `aria-describedby` | Invalid email |
| One action | Adjacent to the trigger, or a toast **with** a retry | Star toggle failed |
| One region/widget | Inline error card replacing that region only | Chart 3 of 6 failed to load |
| The whole view | Full content-region error state; shell and nav stay live | Primary list fetch failed |
| The whole app | Full-page error boundary + reload action | Root render crash |

Partial failure is the most-skipped case and the most common in a dashboard: a
region that fails must not take down the five regions that succeeded. Wrap each
independently-fetched region in its own boundary.

---

## 6. Permission & Authorization States

### 6.1 Hide vs Disable vs Show-and-Explain

| Situation | Treatment | Reason |
|---|---|---|
| The user's role can *never* have this capability | **Hide** | Showing it teaches a false model of their account and adds noise forever |
| The capability exists on a higher plan | **Show + explain**, with an upgrade path | This is a real, actionable path; hiding it hides the product |
| The user could have it via a grantable role | **Show + explain**, with "Request access" | The blocker is social, and the UI should route it |
| Blocked by the object's state, not the user (record locked, period closed) | **Disable + tooltip** stating the condition | The control will become available; its absence would be confusing |
| Blocked transiently (offline, read-only maintenance) | **Disable + tooltip**, plus a global banner | Same control, temporary condition |

**Decision rule:** *hide when the answer is permanent for this user, disable when the
answer is temporary for this object, explain when there is an action that changes the
answer.*

Never disable a control with no explanation. A disabled control with no tooltip and
no adjacent text is an unanswerable question; users conclude the app is broken.
Disabled elements are also not focusable, so the tooltip must be attached to a
wrapper that *is* focusable (or use `aria-disabled` and intercept activation).

### 6.2 The 403 View

```
┌───────────────────────────────────────────────┐
│  🔒                                           │
│  You don’t have access to Q3 Forecast         │  Name the specific object
│                                               │
│  This board is limited to the Finance team.   │  Why
│  Dana Okafor can add you.                     │  Who can fix it
│                                               │
│  [ Request access ]   [ Back to boards ]      │  Primary + escape hatch
│                                               │
│  Signed in as sam@acme.com · Switch account   │  The #1 real cause of a 403
└───────────────────────────────────────────────┘
```

Always include the current identity and a switch-account link: the single most common
cause of an unexpected 403 is being signed into the wrong account or workspace.

---

## 7. Offline, Stale & Degraded

### 7.1 Connection Loss

| Signal | Detection | UI |
|---|---|---|
| Browser offline | `navigator.onLine === false` + `offline` event | Persistent status bar at the top of the shell, `role="status"`: "You're offline. Changes are saved locally." |
| Server unreachable | 2 consecutive network errors on any request | Same bar, different copy: "Can't reach the server. Retrying…" with exponential backoff and a visible next-attempt countdown |
| Recovered | `online` event + one successful request | Bar turns positive for ~3s ("Back online. Syncing 2 changes."), then auto-dismisses |

`navigator.onLine === true` only means an interface is up — it does not mean your
API is reachable. Treat request failures, not the flag, as the source of truth; use
the flag only to explain the failure.

**Do:**
- Keep the app readable offline. Cached content should stay on screen, marked with a timestamp.
- Queue writes and show the queue depth ("2 changes waiting to sync"), with a way to inspect it.
- Disable actions whose semantics require the server (checkout, invite, publish) rather than queueing them silently.

**Don't:**
- Don't replace the whole app with an offline splash. The user loses their context and their unsaved work is invisible.
- Don't fire a toast per failed background request; one persistent status region, updated in place.

### 7.2 Degraded / Read-Only Mode

Triggered by maintenance windows, replica-only fallback, billing holds, or a
tripped circuit breaker.

- One banner in the app shell, `role="status"`, dismissible only if the condition is non-blocking.
- Copy states the restriction, the reason, and the expected end: "Read-only during maintenance. Editing returns at 03:00 UTC."
- Every write control is `aria-disabled` with a tooltip pointing at the banner. Do not let a form submit and fail — that loses input.
- Link to a status page when one exists.

### 7.3 Rate Limited and Over Quota

| | Rate limited (429) | Over quota (plan limit) |
|---|---|---|
| Nature | Temporary, self-resolving | Persistent until the user acts |
| Copy | "Too many requests. Retrying in **12s**." live countdown | "You've used all 50 projects on the Team plan." |
| Behavior | Auto-retry with backoff; do not require a user click | Block only the create path; all reads stay open |
| Action | None required; offer "Retry now" as a secondary | "Upgrade", "Delete a project", "Contact sales" |
| Placement | Inline at the point of failure | On the create control and in the create dialog |

Never degrade reads because of a write quota — locking a user out of data they
already own to upsell them is the fastest route to a churn event.

---

## 8. Long-Running Work

Anything over ~5 seconds should stop being a request and start being a job.

| Duration | Model | UI |
|---|---|---|
| 5–15s | Foreground with determinate progress | Progress bar + step label ("Validating 340 of 1,200 rows"), cancel button |
| 15s–5min | Background task, user stays on the page | Ack immediately ("Import started"), progress in a task tray/status region, in-app notification on completion |
| > 5min | Background job, user may leave | Ack + "We'll email you when it's done"; a jobs list showing status, started-at, and a result link |

**Do:**
- Return a job id immediately and make it linkable; a user who reloads must be able to find their job.
- Report progress in domain units ("340 of 1,200 rows"), not just a percentage — it tells the user whether the number they expected is the number being processed.
- Make cancel actually cancel server-side where possible, and say what happens to partial work ("Cancelling keeps the 340 rows already imported").
- Show terminal states with results: "Imported 1,180 rows. 20 rows failed. **Download error report**."

**Don't:**
- Don't block the UI behind a modal for a multi-minute job.
- Don't lose the job on navigation — that is the definition of a background job.
- Don't report only success/failure for a batch; partial success needs a per-item report.

---

## 9. Placement: Toast vs Inline vs Page

| The user must… | Placement | Notes |
|---|---|---|
| Fix a specific field | Inline, under the field | Never a toast — the toast is far from the field and will vanish |
| Know a background action succeeded | Toast, 4s, dismissible | Only when there is no visible evidence in the UI; if the row appeared, the row *is* the confirmation |
| Act on a failure | Inline, adjacent to the trigger, persistent | Errors requiring action must not auto-dismiss |
| Know the whole view failed | Inline in the content region | Full-region error state with retry |
| Know an app-wide condition | Banner in the shell, persistent | Offline, read-only, billing, incident |
| Make a decision before proceeding | Modal | Only when the flow genuinely cannot continue |

**One rule that prevents most toast misuse:** a toast may never be the only place an
error appears if the user has to do something about it. Toasts are for
acknowledgements, not for tasks. Details in [overlays.md §6](./overlays.md#6-feedback-channels).

---

## 10. Accessibility of State Changes

A state change that is only visual does not exist for a screen-reader user.

| Change | Technique |
|---|---|
| Content region begins loading | `aria-busy="true"` on the region; remove when done |
| Async result arrives (non-critical) | `aria-live="polite"` region announces it |
| Error requiring attention | `role="alert"` (implicitly assertive) — interrupts |
| Result count after filter/search | Polite live region: "12 results" — this is the single highest-value announcement in a filtered list |
| Row deleted from a list | Polite announcement "Invoice 104 deleted. Undo available." + move focus to the next row or the list container |
| Navigation to an error state | Move focus to the error heading (`tabIndex={-1}` + `.focus()`), so the next Tab starts somewhere sensible |
| Progress | `role="progressbar"` with `aria-valuenow/min/max`, or `aria-valuetext` for indeterminate steps |

```tsx
<div
  aria-busy={isLoading}
  aria-live="polite"
  aria-atomic="true"
  className="sr-only"
>
  {isLoading ? "Loading results" : `${results.length} results`}
</div>
```

**Do:**
- Render live regions into the DOM *before* the message arrives; a region inserted at the same moment as its text is frequently missed by assistive tech.
- Debounce live announcements for as-you-type search to ~500ms, matching the visible debounce, so the user isn't read a count per keystroke.
- Keep focus where the user left it during a background refresh. Never steal focus for a passive update.

**Don't:**
- Don't use `aria-live="assertive"` for anything a user did not initiate — it interrupts mid-sentence.
- Don't stack multiple live regions announcing the same event.
- Don't rely on color alone to mark a stale/error state (see [../patterns/accessibility.md](../patterns/accessibility.md)).

---

## 11. Implementation

### 11.1 State-Machine View Renderer

Write the switch first. Exhaustiveness checking makes an unhandled state a build
error rather than a blank screen.

```tsx
type ViewState<T> =
  | { kind: "loading" }
  | { kind: "loadingMore"; data: T[] }
  | { kind: "refreshing"; data: T[]; updatedAt: number }
  | { kind: "ready"; data: T[]; updatedAt: number }
  | { kind: "emptyFirstRun" }
  | { kind: "emptyNoResults"; query: string }
  | { kind: "emptyFiltered"; filters: Filter[] }
  | { kind: "errorFetch"; message: string; errorId: string; retry: () => void }
  | { kind: "errorPermission"; resource: string; owner?: string }
  | { kind: "errorNotFound"; resource: string }
  | { kind: "offline"; data?: T[]; updatedAt?: number };

function assertNever(x: never): never {
  throw new Error(`Unhandled view state: ${JSON.stringify(x)}`);
}

export function InvoiceListView({ state }: { state: ViewState<Invoice> }) {
  switch (state.kind) {
    case "loading":
      return <InvoiceListSkeleton rows={8} />;

    case "emptyFirstRun":
      return (
        <EmptyState
          illustration={<InvoiceGlyph />}
          headline="No invoices yet"
          body="Invoices you create or import appear here."
          primary={{ label: "New invoice", onClick: openCreate }}
          secondary={{ label: "Import…", onClick: openImport }}
          learnMore={{ label: "How invoices work", href: "/docs/invoices" }}
        />
      );

    case "emptyNoResults":
      return (
        <EmptyState
          headline={`No invoices match “${state.query}”`}
          primary={{ label: "Clear search", onClick: clearQuery }}
        />
      );

    case "emptyFiltered":
      return (
        <EmptyState
          headline="No invoices match these filters"
          body={summarizeFilters(state.filters)}
          primary={{ label: "Clear all filters", onClick: clearFilters }}
        />
      );

    case "errorPermission":
      return <PermissionState resource={state.resource} owner={state.owner} />;

    case "errorNotFound":
      return <NotFoundState resource={state.resource} />;

    case "errorFetch":
      return (
        <ErrorState
          title="We couldn’t load your invoices."
          detail={state.message}
          errorId={state.errorId}
          onRetry={state.retry}
        />
      );

    case "offline":
      return (
        <>
          <OfflineBanner />
          {state.data ? (
            <InvoiceTable rows={state.data} stale updatedAt={state.updatedAt} />
          ) : (
            <EmptyState headline="You’re offline" body="Reconnect to load invoices." />
          )}
        </>
      );

    case "refreshing":
    case "ready":
    case "loadingMore":
      return (
        <>
          <RegionProgress active={state.kind === "refreshing"} />
          <InvoiceTable
            rows={state.data}
            updatedAt={"updatedAt" in state ? state.updatedAt : undefined}
          />
          {state.kind === "loadingMore" && <InvoiceListSkeleton rows={3} />}
        </>
      );

    default:
      return assertNever(state);
  }
}
```

### 11.2 ErrorState Component

```tsx
type ErrorStateProps = {
  title: string;                 // What happened, in user terms
  detail?: string;               // Why, if known and useful
  errorId?: string;              // For support correlation
  onRetry?: () => void;
  supportHref?: string;
  variant?: "region" | "page";
};

export function ErrorState({
  title, detail, errorId, onRetry, supportHref, variant = "region",
}: ErrorStateProps) {
  const headingRef = React.useRef<HTMLHeadingElement>(null);

  // Move focus so keyboard users land on the explanation, not on stale content.
  React.useEffect(() => { headingRef.current?.focus(); }, []);

  return (
    <div
      role="alert"
      className={`error-state error-state--${variant}`}
      data-testid="error-state"
    >
      <WarningIcon aria-hidden="true" className="error-state__icon" />
      <h2 ref={headingRef} tabIndex={-1} className="error-state__title">
        {title}
      </h2>
      {detail && <p className="error-state__detail">{detail}</p>}

      <div className="error-state__actions">
        {onRetry && (
          <button type="button" className="btn btn--primary" onClick={onRetry}>
            Retry
          </button>
        )}
        {supportHref && (
          <a className="btn btn--ghost" href={supportHref}>Contact support</a>
        )}
      </div>

      {errorId && (
        <p className="error-state__meta">
          Reference <code>{errorId}</code>
        </p>
      )}
    </div>
  );
}
```

```css
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3, 12px);
  text-align: center;
  max-width: 42ch;
  margin-inline: auto;
  padding: var(--space-8, 32px) var(--space-4, 16px);
}
.error-state--region { min-height: 240px; justify-content: center; }
.error-state--page   { min-height: 60vh;  justify-content: center; }
.error-state__icon   { width: 32px; height: 32px; color: var(--color-danger, #c0342c); }
.error-state__title  { font-size: var(--font-size-lg, 18px); margin: 0; }
.error-state__title:focus-visible { outline: 2px solid var(--color-focus); outline-offset: 4px; }
.error-state__detail { color: var(--color-text-muted); margin: 0; }
.error-state__actions{ display: flex; gap: var(--space-2, 8px); margin-top: var(--space-2, 8px); }
.error-state__meta   { font-size: 12px; color: var(--color-text-subtle); margin: 0; }
.error-state__meta code { user-select: all; font-family: var(--font-mono); }
```

> Token names above (`--space-*`, `--color-*`, `--font-*`) follow
> [../design-tokens.md](../design-tokens.md). Substitute your project's scale rather
> than inventing new literals.

---

## 12. State Coverage Checklist

Per data-backed view, before it ships:

- [ ] Every row of the [state matrix](#12-canonical-state-list) has a decision (a designed state or an explicit N/A)
- [ ] First-run empty and no-results empty are **different** components with different actions
- [ ] No empty state apologizes
- [ ] Loading technique chosen from p95 latency, not from habit
- [ ] Spinner delayed 250ms and held 400ms minimum
- [ ] Skeleton geometry matches populated geometry (verified by toggling, no CLS)
- [ ] Refetch keeps previous data on screen; only first load skeletons
- [ ] Stale data shows an "Updated Xm ago" affordance with manual refresh
- [ ] Optimistic writes are limited to reversible, low-failure actions; rollbacks are explained adjacent to the element
- [ ] Every error message says what happened, why, and what to do
- [ ] No stack traces, SQL, or internal service names in user-facing copy
- [ ] Errors carry a copyable error id logged server-side
- [ ] Region-scoped failures don't take down sibling regions
- [ ] 403 view names the object, the required role, and the current identity with a switch-account link
- [ ] Offline keeps cached data readable and queues writes visibly
- [ ] Read-only/degraded shows one banner and disables (not silently fails) writes
- [ ] Jobs over 15s run in the background with a resumable, linkable status
- [ ] Result counts announced in a polite live region; errors use `role="alert"`
- [ ] `aria-busy` set on loading regions; focus moved to error headings
- [ ] All state animations respect `prefers-reduced-motion`

---

## References

- [../patterns/components.md](../patterns/components.md) — component state coverage, spinner and skeleton primitives
- [../patterns/interaction.md](../patterns/interaction.md) — feedback timing, motion and easing values
- [../patterns/accessibility.md](../patterns/accessibility.md) — live regions, focus management, contrast
- [../patterns/layout.md](../patterns/layout.md) — content regions that host these states
- [../patterns/responsive.md](../patterns/responsive.md) — state layouts at small widths
- [../design-tokens.md](../design-tokens.md) — color, space, and duration tokens used above
- [../eval/rubrics/rubrics.md](../../eval/rubrics/rubrics.md) — scoring state coverage in a design review
- [./app-shell.md](./app-shell.md) — where global banners and status regions live
- [./data-display.md](./data-display.md) — table and list empty/loading treatments
- [./dashboards.md](./dashboards.md) — per-widget partial failure
- [./forms.md](./forms.md) — saving, dirty state, and destructive-action states
- [./overlays.md](./overlays.md) — toasts, banners, and modal feedback placement
- [./elegance-playbook.md](./elegance-playbook.md) — restraint in empty-state art direction

---

*Version: 0.1.0*
