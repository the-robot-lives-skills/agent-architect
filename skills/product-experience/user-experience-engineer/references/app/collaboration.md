# Multiplayer & Collaboration

> Presence, concurrent editing, comments, mentions, activity, and sharing — the surfaces that make an app feel like other people are actually there.

## Table of Contents

- [1. Presence](#1-presence)
- [2. Real-Time Editing Conflicts](#2-real-time-editing-conflicts)
- [3. Comments & Annotations](#3-comments--annotations)
- [4. @Mentions](#4-mentions)
- [5. Activity Feed & Audit Trail](#5-activity-feed--audit-trail)
- [6. Sharing & Permission UI](#6-sharing--permission-ui)
- [7. Invitations & Pending States](#7-invitations--pending-states)
- [8. Ownership Transfer](#8-ownership-transfer)
- [9. Notifications Hand-Off](#9-notifications-hand-off)
- [10. Multiplayer-Safe Destructive Actions](#10-multiplayer-safe-destructive-actions)
- [11. Accessibility](#11-accessibility)
- [12. Implementation](#12-implementation)
- [13. Collaboration Coverage Checklist](#13-collaboration-coverage-checklist)
- [References](#references)

---

## 1. Presence

### 1.1 Avatar Stacks

```
┌──────────────────────────────────────────┐
│  (●A)(●B)(●C)(+4)              [Share]   │  ← overlapping circles, 24-32px,
└──────────────────────────────────────────┘     newest/most-recently-active first
```

| Rule | Value | Reason |
|---|---|---|
| Avatar size | 24-32px, overlapping by ~30% | Compact enough for a header, large enough to carry initials/photo legibly |
| Order | Most recently active first, not alphabetical | The people most likely to matter to "who's here right now" surface first |
| Overflow | Collapse beyond **5 visible avatars** into a `+N` chip | Beyond ~5 the stack itself becomes illegible; the count is more useful than five more overlapping circles |
| `+N` interaction | Click/hover expands a full list with names and roles | The stack is a glance; the list is the lookup |
| Idle avatar | Reduced opacity (~60%) or a small clock badge after ~5min of no activity | Distinguishes "here and working" from "tab open, stepped away" without removing them from the stack (removal reads as "left," which is a different fact) |
| Away/offline | Removed from the active stack; may remain in a separate "recently here" list if the product tracks last-seen | Keeps the active stack meaningful as *currently* here |

### 1.2 Cursors and Live Selection

For real-time co-editing surfaces (documents, canvases, spreadsheets):

- Each remote cursor carries a small name label attached to it, colored consistently
  per-user across the whole session (same color for that user's cursor, selection
  highlight, and avatar ring) — color is the binding mechanism between "who" and
  "where," so it must be stable, not reassigned per render.
- Fade a remote cursor's label after ~2-3s of no movement, keeping the cursor glyph
  itself visible — the label is a moment-of-arrival cue, not a permanent tag
  clutter-ing the canvas.
- Never let more than the essential info live in the cursor label (first name or
  handle only — not "Jane Doe · Editor · jane@company.com").

### 1.3 Privacy Considerations of Presence

Presence is data about a person's behavior, not just a UI nicety — treat it with the
same care as any other personal signal:

- Make presence broadcast **opt-out-able** where the product context calls for it
  (a personal workspace vs. a company-wide tool have different defaults) — at
  minimum, never broadcast presence on content a user cannot otherwise see (viewing
  a document via a permission you don't have shouldn't itself leak that you're
  looking at it to people who also can't see it).
- Do not surface exact idle duration or precise last-active timestamps to anyone
  other than the user themself and admins with a legitimate reason — "active 2m
  ago" is useful; "active for the last 6h 14m across 3 tabs" is surveillance.
  General timestamp precision guidance: [../patterns/components.md](../patterns/components.md).
- "Viewing now" on sensitive content (a salary record, a legal document) should be
  visible to *participants of that content*, not broadcast product-wide.

---

## 2. Real-Time Editing Conflicts

### 2.1 Strategy Comparison

| Strategy | What it guarantees | How it's communicated to the user | Use when |
|---|---|---|---|
| **Last-write-wins** | The most recent save wins; earlier concurrent writes are silently overwritten unless explicitly guarded | **Must** show a pre-save conflict check ("Dana changed this after you loaded it — Reload / Overwrite") rather than actually staying silent about the overwrite | Simple field-level edits with low concurrent-edit likelihood, or where a lock (below) is cheaper to add than CRDT infrastructure |
| **CRDT / operational transform** | Concurrent edits merge automatically at the character/operation level with no data loss | Ambient — remote edits simply appear, typically with a brief highlight flash on the changed region so the user notices without being interrupted | Real-time co-editing of the same document/canvas by multiple people simultaneously (the modern default for docs, whiteboards, code) |
| **Locking (pessimistic)** | Only one editor at a time; others are explicitly blocked from writing | An explicit "Dana is editing this — you have read-only access" banner, with a request-to-edit or a queue | Records where a true merge is meaningless (a financial ledger row, a form with cross-field validation that a merge could silently corrupt) |

**The rule that matters more than which strategy you pick:** whichever strategy is
in use, **never silently discard a user's typing.** Last-write-wins without a
pre-save check is the anti-pattern this rule exists to name — a user who spent five
minutes writing a paragraph must never watch it vanish with no warning because
someone else saved first.

### 2.2 "Someone Else Changed This" Banner

```
┌──────────────────────────────────────────────────────┐
│  ⚠ Dana updated this record while you were editing.  │
│     [ Reload their version ]   [ Keep my changes ]    │
└──────────────────────────────────────────────────────┘
```

- Appears the moment a conflicting write is detected — on save attempt at the
  latest, sooner if the transport supports a live conflict signal.
- Both options must be real: "Keep my changes" must actually preserve everything
  the user typed (a merge or an explicit overwrite-with-confirmation), never a
  button that claims to keep changes but quietly loses them.
- Where field-level granularity is available, offer a per-field or per-section
  choice rather than an all-or-nothing "reload vs. keep" when both edits touched
  different parts of the same record — this is the record-level analogue of the
  per-hunk accept/reject pattern in [ai-surfaces.md §6.2](./ai-surfaces.md#62-correction-mechanisms).

### 2.3 CRDT Ambient Merge Cues

Even when a CRDT makes conflicts structurally impossible, a remote edit landing with
zero visual acknowledgment reads as "did that just change, or did I misremember it?"
Give every incoming remote change a brief (400-800ms), low-intensity highlight —
a background color fade, not a layout-shifting animation — scoped to exactly the
characters/cells that changed, colored per the author's presence color from
[1.2](#12-cursors-and-live-selection).

---

## 3. Comments & Annotations

### 3.1 Anchored vs Standalone Threads

| | Anchored comment | Standalone thread |
|---|---|---|
| **Attaches to** | A specific span of content — a text range, a cell, a canvas region, a design layer | The document/record/page as a whole, no specific span |
| **Use for** | Feedback on a specific detail ("this number looks off," "rephrase this sentence") | General discussion, a question about the whole thing, meta-conversation |
| **Visual anchor** | A small marker/pin at the anchor point, opening the thread on click/hover | Lives in a dedicated comments panel/tab, not inline |
| **Orphan risk** | Yes — see [3.3](#33-orphaned-comments) | No |

### 3.2 Resolved State

- A comment thread has exactly three states: **open**, **resolved**, and (if the
  anchor is gone) **orphaned**. Don't add a fourth ad hoc state like "archived"
  unless the product genuinely needs a distinct retention policy for it.
- Resolving is reversible — a **Reopen** action must exist wherever resolved threads
  are visible, since "resolved" often means "I think this is handled," which is
  sometimes wrong.
- Show an **unresolved count**, not a total comment count, as the primary badge on
  a document/tab — the unresolved count is the actionable number; a rising total
  count that includes years of resolved chatter is not useful at a glance.
- Resolved threads collapse by default in the panel (title + resolved badge, click
  to expand) but remain fully readable — never hard-delete a thread on resolve.

### 3.3 Orphaned Comments

When the anchor (the text range, the cell, the layer) is deleted out from under a
comment, the comment must not silently vanish and must not silently reattach to the
wrong content nearby.

- Move the comment to a clearly labeled **"Unanchored comments"** section (in the
  comments panel, not inline, since there's no valid inline position anymore).
- Preserve the last-known anchor context as text ("was on: 'the Q3 numbers…'") so
  the thread is still meaningful without its live position.
- Never auto-delete an orphaned comment — deleting the content it was attached to
  is not the same action as deleting the feedback about it, and the two must not be
  conflated.

### 3.4 Comment Composer

- Rich text scope is intentionally narrow: bold/italic, links, and `@mentions` —
  comments are conversation, not authored content, and a full formatting toolbar
  signals the wrong weight for the surface.
- Support attaching a single image/screenshot inline (paste or drag) — this is the
  single highest-value rich-content addition for design/document feedback and
  covers the overwhelming majority of "let me show you" cases without a broader
  media pipeline.
- `Enter` submits the comment (short-form, chat-adjacent expectation);
  `Shift+Enter` for a newline — mirrors the composer convention in
  [ai-surfaces.md §8.1](./ai-surfaces.md#81-the-composer) so the app has one typing
  convention, not two.

---

## 4. @Mentions

### 4.1 Autocomplete

- Trigger on `@`, filter by name/handle as the user continues typing, ranked by
  relevance to the current context first (people already on this document/thread,
  then recent collaborators, then a full workspace search) — not a flat alphabetical
  list of the whole org.
- Show role/team as secondary text in the autocomplete row when the workspace is
  large enough that name alone is ambiguous ("Dana Okafor · Finance").
- Resolve to a stable reference (a user id), not to display text — a later name
  change must not break or silently repoint existing mentions.

### 4.2 Permission Implications

**Mentioning someone who cannot see the content they're being mentioned into is a
distinct, common failure mode — handle it explicitly, never silently.**

| Situation | Behavior |
|---|---|
| Mentioned user already has access | Normal mention; they get notified per [9](#9-notifications-hand-off) |
| Mentioned user lacks access, and the mentioning user has grant permission | Inline prompt at the moment of mentioning: "Dana doesn't have access to this document. **Grant access and notify**, or mention without access." |
| Mentioned user lacks access, and the mentioning user does *not* have grant permission | Explain the block plainly: "You can't grant Dana access. Ask [owner] to add them first." — never silently drop the mention with no explanation |
| Mentioned user lacks access and access is deliberately not granted | The mention still renders as plain text/name (not a broken link), and that person receives no notification, since notifying someone about content they can't open is worse than not mentioning them |

The failure this table exists to prevent: a mention that appears to succeed (the
`@name` renders, looks normal) while the mentioned person silently never finds out
and never gains access — the mentioning user believes they've looped someone in and
they have not.

---

## 5. Activity Feed & Audit Trail

### 5.1 What Belongs in Each

| | Activity feed | Audit trail |
|---|---|---|
| **Audience** | End users, collaborators on the content | Admins, compliance, security review |
| **Purpose** | "What's changed since I last looked" | "Prove exactly what happened, by whom, when, immutably" |
| **Granularity** | Human-meaningful events (renamed, commented, shared, status changed) | Every mutating action, including ones with no human-facing equivalent (a permission recalculation, a system-triggered change) |
| **Editable/deletable** | Can be pruned/collapsed for readability | Must be append-only and tamper-evident — an audit log a user or admin can edit is not an audit log |
| **Retention** | Typically shorter, tied to the content's own lifecycle | Typically longer, tied to compliance requirements, independent of the content's lifecycle (survives even if the content is deleted) |

Do not build one feed and label it both. A feed tuned for human readability (grouped,
collapsed, missing system-internal events) fails as an audit trail; a feed tuned for
completeness (every field-level diff, every automated recalculation) is unreadable
as a human activity stream.

### 5.2 Grouping and Collapsing

- Group repetitive events from the same actor within a short window (e.g. 10 edits
  to the same document within 2 minutes) into one line: "Dana made 10 edits ·
  2m ago," expandable to the individual events on click.
- Never group across different actors or different objects into one line — grouping
  exists to reduce noise from one person's rapid activity, not to obscure who did
  what.
- Cap the default feed depth (e.g. the last 20 events, or the last 24h) with a
  "Load earlier activity" control, rather than rendering a full unbounded history
  on every open.

### 5.3 Actor + Verb + Object + Time Formatting

Every activity line follows the same sentence shape so the feed can be scanned
without re-parsing structure per row:

```
[Avatar] Dana Okafor  renamed  "Q3 Forecast"  to  "Q3 Forecast (Final)"    2m ago
          actor        verb        object                                  time
```

- **Actor**: avatar + name, linking to their profile/presence where relevant.
- **Verb**: plain past-tense, consistent per action type across the whole product
  (always "renamed," never "renamed" in one place and "changed the name of" in
  another).
- **Object**: the specific thing acted on, linked if it still exists.
- **Time**: relative for recent events ("2m ago"), absolute on hover/tap (full
  timestamp with timezone) — matches general timestamp conventions in
  [../patterns/components.md](../patterns/components.md).

### 5.4 Filtering

Provide filters by **actor** (see only what a specific person did) and by **event
type** (see only comments, or only permission changes) at minimum. For audit trails
specifically, filtering must not be the only access path to unfiltered data —
compliance review needs the ability to export or view the complete unfiltered log,
since a filtered *view* is a convenience, not a substitute for the underlying record.

---

## 6. Sharing & Permission UI

### 6.1 Share Dialog Anatomy

```
┌────────────────────────────────────────────────────────┐
│  Share "Q3 Forecast"                              [×]  │
├────────────────────────────────────────────────────────┤
│  Invite by name or email                                │
│  ┌────────────────────────────────────┐  [Can edit ▾]  │
│  │  dana@                              │                │
│  └────────────────────────────────────┘                │
│                                          [ Send invite ] │
├────────────────────────────────────────────────────────┤
│  People with access                                     │
│  ●Sam (you) · Owner                                     │
│  ●Dana Okafor · Can edit ▾                    [Remove]  │
│  ●Finance team (12) · Can view ▾  ⓘ inherited [Remove]  │
├────────────────────────────────────────────────────────┤
│  General access                                         │
│  🔗 Anyone with the link · Can view ▾        [Copy link]│
│     ⚠ Anyone on the internet with this link can view    │
└────────────────────────────────────────────────────────┘
```

| Section | Contents |
|---|---|
| **Invite** | Name/email input with autocomplete against known collaborators; a role selector attached to the invite itself, not a separate step after |
| **People with access** | Every individual and group with explicit or inherited access, each with its own role selector and remove control |
| **General access / link sharing** | The link-level policy (restricted / anyone-in-org / anyone-with-link), separate from the named-person list above, because it's a fundamentally different trust boundary |

### 6.2 Link vs Invite

| | Named invite | Link sharing |
|---|---|---|
| **Identity** | Tied to a specific account; access can be revoked from that person specifically | Anyone possessing the link, until the link itself is revoked or expires |
| **Audit clarity** | Full — every action traces to a real identity | Degraded — actions by a link-holder may only trace to "anonymous" or a self-reported name, depending on the product's auth model |
| **Use for** | Anything requiring accountability (editing, approving, anything audit-relevant) | Read-only distribution, quick low-stakes sharing, external viewers without accounts |
| **Default expectation** | Persists until explicitly removed | Should default to the narrowest useful scope and, where the product supports it, an expiration |

### 6.3 Role Selector: Plain-Language Descriptions

Never show a bare role name with no description in the selector itself — "Editor"
alone doesn't tell a sharer whether an editor can also share, delete, or change
permissions.

```
Can view    — Can see this, cannot make changes
Can comment — Can see this and leave comments, cannot edit content
Can edit    — Can change content, cannot share with others or delete
Full access — Can edit, share, and delete
```

Show this description text inline in the dropdown (under or beside each option),
not only in a separate help doc — the decision is being made in this dropdown.

### 6.4 Expiring Links and "Anyone With the Link" Danger States

- Any link-sharing option must show an explicit expiration control (never, or a
  concrete date/duration) at the point the link is created or its scope widened —
  not buried in a settings page discovered later.
- **"Anyone with the link"** at edit-or-above capability is a danger state: require
  a distinct, harder-to-miss confirmation (a red/warning-styled inline notice, not
  a generic tooltip) before it can be set, and show a persistent warning badge on
  the share dialog for as long as it's active — this state is disproportionately the
  cause of real data-exposure incidents, and the UI should make it feel as
  consequential as it is.
- Provide a one-click "Stop link sharing" that immediately invalidates the existing
  link (issuing a new link on next enable, not reactivating the old one) so a leaked
  link can be neutralized without guessing whether disabling actually revoked it.

### 6.5 Effective vs Inherited Permissions

When access can come from multiple sources (direct grant, group membership,
inherited from a parent folder/workspace), the share dialog must show:

- **Where** a listed grantee's access comes from (a small "inherited from
  *Finance* workspace" label, per [6.1](#61-share-dialog-anatomy)'s example row).
- **The effective permission**, not just the directly-granted one, when multiple
  sources combine — if a user has "view" via a group and "edit" via a direct grant,
  show "edit" as the resolved outcome with both sources visible on hover/expand, not
  two conflicting rows.
- A visible note when a permission **cannot be reduced from this dialog** because it
  is fully inherited (e.g., "Remove" is disabled with a tooltip: "Inherited from the
  Finance workspace — manage there") rather than a Remove button that silently does
  nothing or only removes the direct grant while inherited access remains.

---

## 7. Invitations & Pending States

| State | What it looks like | What it means |
|---|---|---|
| **Invited, not yet accepted** | Grayed/dimmed avatar or a distinct "Pending" badge in the people-with-access list | The invite was sent but the person hasn't joined/accepted yet |
| **Invite expired** | Explicit "Expired" state with a **Resend** action | Prevents an invite from sitting silently unusable with no visible signal |
| **Invite revoked before acceptance** | Removed from the pending list; no notification needed if they never had access | — |
| **Accepted** | Moves to the normal active member state, with role as originally set (or as adjusted before acceptance) | — |

Never let a pending invitee's row look identical to an active member's row — someone
scanning "who has access" needs pending vs. active to be visually distinguishable at
a glance without reading each label.

---

## 8. Ownership Transfer

- Ownership transfer is a **named, deliberate action**, never a side effect of
  changing someone's role in the general role selector — offer it as its own
  control ("Transfer ownership…") that opens a dedicated confirmation flow.
- The confirmation must state what changes for the *current* owner (they typically
  become a Full-access collaborator, not removed) and require the new owner to be
  an existing collaborator already, not an arbitrary email — ownership shouldn't be
  transferable to someone who has never had access to evaluate what they're taking
  on.
- Where the product allows it, require acceptance from the new owner rather than a
  unilateral transfer — an unwanted ownership transfer (with its associated billing
  or liability implications) landing on someone without consent is a real harm
  class, not a hypothetical.
- Log ownership transfer in both the activity feed and the audit trail — of all
  events in [5](#5-activity-feed--audit-trail), this is one of the few that should
  never be groupable/collapsible per [5.2](#52-grouping-and-collapsing), regardless
  of how the general grouping rules are tuned.

---

## 9. Notifications Hand-Off

Presence, comments, mentions, and activity all *generate* events; how those events
reach a user who isn't currently looking at the screen is a separate concern, fully
specified in [./notifications.md](./notifications.md). The boundary this file
observes:

- A mention, comment reply, or share action always creates a durable notification-
  center entry, never a toast-only acknowledgment — see
  [overlays.md §6.3](./overlays.md#63-notification-center-vs-toast) for the general
  toast-vs-durable-record split, which applies identically here.
- What to notify on, how to batch/digest, and per-user notification preferences are
  [./notifications.md](./notifications.md)'s scope, not this file's — don't
  duplicate that logic here; link to it.

---

## 10. Multiplayer-Safe Destructive Actions

A destructive action in a multiplayer surface has an audience beyond the actor —
design for the people who aren't the one clicking Delete.

- **Never silently remove content another active participant is currently viewing
  or editing.** If User A deletes a section User B has open, User B must see an
  explicit in-place notice ("This section was deleted by Dana") rather than the
  content just disappearing or, worse, their subsequent edit silently failing.
- **Prefer soft-delete with a visible recovery window** (matching the undo-window
  pattern from [states.md §4.3](./states.md#43-undo-window-instead-of-confirm)) over
  an immediate hard delete for anything other participants could plausibly be
  relying on — a shared document, a shared board.
- **Attribute the destructive action** in the activity feed immediately, not after
  a delay — other participants need to know *who* deleted something and *when*
  before they go looking for it themselves.
- For truly irreversible multiplayer-affecting actions (deleting a whole shared
  workspace, revoking everyone's access at once), require a confirmation that names
  the blast radius explicitly: "This will remove access for **12 people** and
  delete **340 items**. This cannot be undone." — generic destructive-action
  confirmation guidance: [forms.md §9](./forms.md#9-destructive-actions).

---

## 11. Accessibility

| Requirement | Detail |
|---|---|
| **Announcing remote changes without hijacking focus** | Use a polite live region to announce a meaningful remote change ("Dana added a comment") without moving keyboard focus away from wherever the current user is working — matches the no-focus-steal rule in [states.md §10](./states.md#10-accessibility-of-state-changes) |
| **Presence not color-only** | Per-user color coding (cursors, highlights, avatar rings) must be paired with a name/initials, never color alone — colorblind users and anyone with more than a handful of active collaborators cannot reliably distinguish colors alone |
| **Cursor labels are not the only access to "who's here"** | A screen-reader user gets no benefit from a floating canvas label; the avatar stack (with real accessible names, not just images) in [1.1](#11-avatar-stacks) must independently convey the same information |
| **Comment anchors are keyboard-reachable** | A comment pin/marker embedded in canvas or document content must be a real focusable element (not a positioned `div` with a click handler only), reachable via `Tab` and operable via `Enter`/`Space` |
| **Role selectors and share dialog are fully keyboard-operable** | Every control in [6.1](#61-share-dialog-anatomy) — role dropdowns, remove buttons, the link toggle — must be reachable and operable without a pointer, since permission changes are exactly the kind of action that must not require a mouse |

---

## 12. Implementation

### 12.1 Presence Avatar Stack

```tsx
type Presence = { id: string; name: string; avatarUrl?: string; idle?: boolean; color: string };

export function PresenceStack({ people, max = 5 }: { people: Presence[]; max?: number }) {
  const visible = people.slice(0, max);
  const overflow = people.length - visible.length;

  return (
    <div className="presence-stack" role="group" aria-label={`${people.length} people here`}>
      {visible.map((p) => (
        <span
          key={p.id}
          className={`presence-avatar${p.idle ? " presence-avatar--idle" : ""}`}
          style={{ borderColor: p.color }}
          title={`${p.name}${p.idle ? " (idle)" : ""}`}
        >
          {p.avatarUrl
            ? <img src={p.avatarUrl} alt={p.name} />
            : <span aria-hidden="true">{initials(p.name)}</span>}
        </span>
      ))}
      {overflow > 0 && (
        <span className="presence-avatar presence-avatar--overflow" tabIndex={0}
              role="button" aria-label={`${overflow} more people`}>
          +{overflow}
        </span>
      )}
    </div>
  );
}

function initials(name: string) {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}
```

```css
.presence-stack { display: flex; }
.presence-avatar {
  width: 28px; height: 28px;
  border-radius: 50%;
  border: 2px solid var(--color-surface, #fff);
  outline: 2px solid transparent;
  margin-inline-start: -8px;
  display: flex; align-items: center; justify-content: center;
  font-size: 11px; font-weight: 600;
  background: var(--color-surface-2, #e9eaec);
}
.presence-avatar:first-child { margin-inline-start: 0; }
.presence-avatar--idle { opacity: 0.6; }
.presence-avatar--overflow { background: var(--color-surface-3, #d8dade); cursor: pointer; }
```

### 12.2 Conflict Banner

```tsx
type ConflictState = { theirVersion: unknown; myVersion: unknown; actorName: string } | null;

export function ConflictBanner({
  conflict, onReload, onKeepMine,
}: { conflict: ConflictState; onReload: () => void; onKeepMine: () => void }) {
  if (!conflict) return null;
  return (
    <div role="alert" className="conflict-banner">
      <WarningIcon aria-hidden="true" />
      <span>{conflict.actorName} updated this while you were editing.</span>
      <button type="button" className="btn btn--ghost" onClick={onReload}>
        Reload their version
      </button>
      <button type="button" className="btn btn--primary" onClick={onKeepMine}>
        Keep my changes
      </button>
    </div>
  );
}
```

### 12.3 Mention With Access Check

```tsx
async function insertMention(candidate: UserRef, doc: DocRef, currentUser: UserRef) {
  const hasAccess = await checkAccess(candidate.id, doc.id);
  if (hasAccess) return { mention: candidate, notify: true };

  const canGrant = await checkCanGrant(currentUser.id, doc.id);
  if (!canGrant) {
    return {
      mention: candidate,
      notify: false,
      warning: `${candidate.name} doesn't have access. Ask an owner to add them.`,
    };
  }

  // Surface the grant-and-notify choice in the composer UI rather than deciding silently.
  return { mention: candidate, notify: "pending-grant-decision" as const };
}
```

---

## 13. Collaboration Coverage Checklist

- [ ] Avatar stack shows recency-ordered presence, collapses beyond 5 into a `+N`, and distinguishes idle from active
- [ ] Presence broadcast respects content-level permissions — no leaking who's viewing something the viewer shouldn't see
- [ ] The chosen conflict strategy (LWW / CRDT / lock) is explicitly communicated to the user, not just implemented silently
- [ ] No concurrent edit is ever silently discarded; a conflict always surfaces a real choice
- [ ] Remote CRDT merges get a brief, per-author-colored highlight so changes aren't invisible
- [ ] Comments distinguish anchored vs standalone; resolved state is reversible; unresolved count (not total) is the badge
- [ ] Orphaned comments move to a labeled unanchored section instead of vanishing
- [ ] @mention autocomplete ranks by context relevance; mentions resolve to stable user ids
- [ ] Mentioning someone without access triggers an explicit grant-or-skip prompt — never a silent no-op
- [ ] Activity feed and audit trail are two distinct artifacts, not one feed serving both audiences
- [ ] Activity lines follow a consistent actor + verb + object + time format; repetitive same-actor events are grouped, never cross-actor
- [ ] Share dialog shows invite, per-person access, and general/link access as distinct sections
- [ ] Role selector shows a plain-language description for every role, inline in the dropdown
- [ ] "Anyone with the link" at edit-or-above requires an explicit, harder-to-miss confirmation and a persistent warning badge
- [ ] Links support expiration and a one-click revoke that actually invalidates the old link
- [ ] Effective permission (not just directly-granted) is shown when multiple sources combine; inherited-only grants are clearly labeled and not falsely removable
- [ ] Pending invitations are visually distinct from active members, with resend/expire handled explicitly
- [ ] Ownership transfer is its own deliberate flow, requires an existing collaborator as the target, and is never collapsed in the audit trail
- [ ] Destructive multiplayer actions notify affected active viewers in place and prefer a soft-delete/undo window
- [ ] Remote-change announcements use a polite live region and never steal keyboard focus
- [ ] Per-user color coding is always paired with a name, never color alone

---

## References

- [../patterns/interaction.md](../patterns/interaction.md) — base timing, motion, and feedback conventions
- [../patterns/accessibility.md](../patterns/accessibility.md) — live regions, focus management, color-alone violations
- [../patterns/components.md](../patterns/components.md) — avatar, badge, and timestamp primitives
- [../design-tokens.md](../design-tokens.md) — spacing and color tokens used above
- [../eval/rubrics/app-ui-rubric.md](../../eval/rubrics/app-ui-rubric.md) — scoring collaboration surfaces in a design review
- [./states.md](./states.md) — undo windows, conflict/stale-data states this file builds on
- [./overlays.md](./overlays.md) — share dialog as a modal, toast vs notification-center split
- [./forms.md](./forms.md) — destructive-action confirmation patterns referenced in [10](#10-multiplayer-safe-destructive-actions)
- [./notifications.md](./notifications.md) — full notification hand-off, batching, and preferences
- [./ai-surfaces.md](./ai-surfaces.md) — AI acting inside a shared/multiplayer context, composer conventions
- [./data-display.md](./data-display.md) — table/list treatment of pending, inherited, and grouped rows
- [./keyboard-and-power-users.md](./keyboard-and-power-users.md) — keyboard access to comment anchors and share controls
- [./component-api-design.md](./component-api-design.md) — designing `PresenceStack`/`ShareDialog` component contracts
- [./exemplars.md](./exemplars.md) — reference implementations of the surfaces above

---

*Version: 0.1.0*
