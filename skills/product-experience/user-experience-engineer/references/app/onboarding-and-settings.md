# Onboarding & Settings

> How to design signup-to-activation flows and settings information architecture for real web applications, not marketing tours.

## Table of Contents

- [1. Onboarding Principles](#1-onboarding-principles)
- [2. Designing Backward from Activation](#2-designing-backward-from-activation)
- [3. Signup-to-First-Value Flow Patterns](#3-signup-to-first-value-flow-patterns)
- [4. The Empty State Is the Onboarding](#4-the-empty-state-is-the-onboarding)
- [5. Product Tours](#5-product-tours)
- [6. Checklists & Getting-Started Widgets](#6-checklists--getting-started-widgets)
- [7. Tooltips, Coach-Marks & Hotspots](#7-tooltips-coach-marks--hotspots)
- [8. Progressive Disclosure Over Time](#8-progressive-disclosure-over-time)
- [9. Invites, Teams & First-Run Permissions](#9-invites-teams--first-run-permissions)
- [10. Measuring Onboarding](#10-measuring-onboarding)
- [11. Onboarding Anti-Patterns](#11-onboarding-anti-patterns)
- [12. Settings Information Architecture](#12-settings-information-architecture)
- [13. Settings Navigation Shape](#13-settings-navigation-shape)
- [14. Naming & Toggle Semantics](#14-naming--toggle-semantics)
- [15. Dangerous Settings](#15-dangerous-settings)
- [16. Search, Defaults & Overrides](#16-search-defaults--overrides)
- [17. API Keys, Tokens & Secrets UI](#17-api-keys-tokens--secrets-ui)
- [18. Notification Preferences](#18-notification-preferences)
- [19. Profile & Appearance](#19-profile--appearance)
- [20. Settings Page Anatomy](#20-settings-page-anatomy)
- [21. Checklist](#21-checklist)
- [References](#references)

---

## 1. Onboarding Principles

Onboarding is not a tour. It is the shortest reliable path from "signed up" to "experienced the thing this product is for." Every screen between signup and that moment is friction to be justified, not real estate to be filled.

| Principle | Meaning |
|---|---|
| Activation-first | Design the moment of value first, then work backward to the fewest steps that reach it |
| Show, don't tell | Real (or realistic sample) data beats a description of what the data would look like |
| Earn the next ask | Only request information/permissions when the product is about to use them |
| Teach in the tool | Instruction lives next to the control it explains, not in a modal in front of it |
| Decay | Anything shown to guide a first-time user must stop being shown once it has done its job |

---

## 2. Designing Backward from Activation

**Activation** is the first moment a new user experiences the product's core value — not "created an account," not "saw the dashboard." Define it as a specific, observable event:

| Product type | Weak activation definition | Strong activation definition |
|---|---|---|
| Analytics tool | "Logged in" | "Viewed a chart built from their own connected data" |
| Project management | "Created a workspace" | "Assigned a task to a teammate who saw it" |
| Design tool | "Opened the editor" | "Exported or shared a design" |
| Chat/collaboration | "Joined a channel" | "Sent and received a reply from another human" |
| Dev tool / API product | "Got an API key" | "Received a successful API response" |

Once activation is defined, enumerate every screen/step between signup and that event. Each step needs to justify its position:

1. **Is this step required to reach activation?** If not, defer it (move to settings, or to a post-activation checklist item).
2. **Can this step be pre-filled or skipped with a smart default?** (sample data, inferred timezone, suggested team name)
3. **Does this step block activation, or run in parallel?** (e.g., "invite your team" should never gate a solo user's first success)

**Time-to-value targets** — set a number and design against it, don't leave it implicit:

| Product complexity | Reasonable TTV target |
|---|---|
| Simple consumer tool (note app, todo list) | Under 60 seconds |
| Prosumer SaaS (analytics, CRM, PM tool) | Under 5 minutes |
| Technical/dev product (API, infra tool) | Under 15 minutes to first successful call/deploy |
| Enterprise platform with data migration | First session shows *a* result even if full setup takes days |

If the honest number is "20 minutes of configuration before the user sees anything," that is a design problem to solve (sample data, templates, guided defaults) — not a number to accept.

---

## 3. Signup-to-First-Value Flow Patterns

| Pattern | How it works | Best for | Risk |
|---|---|---|---|
| **Sample/demo data** | User lands in a fully populated environment (fake project, sample dataset) they can explore and mutate immediately | Products where the UI itself needs explaining before real data exists | Users mistake sample data for their own; must be visually flagged and one-click to clear |
| **Guided setup wizard** | A short, linear sequence of required inputs (connect a data source, name your team) before first use | Products that structurally require configuration to do anything (BI tools, integrations) | Wizards balloon — cap at 3-5 screens, each with visible progress |
| **Blank slate + inline prompts** | User lands in the real, empty product; contextual empty-state CTAs teach the first action | Products where the primary object (a doc, a board, a canvas) is fast to create | If the blank state doesn't clearly explain the first action, users bounce silently |
| **Import/migrate** | User brings existing data (CSV, competitor export, OAuth pull) as the fastest path to a populated, useful workspace | Products replacing an incumbent tool | Import UX quality *is* the onboarding; a bad importer creates a worse first impression than a blank slate |
| **Template gallery** | User picks a pre-built starting point (a report template, a project template) instead of starting from zero | Products where the blank canvas problem is severe (docs, dashboards, page builders) | Too many templates recreates decision paralysis; curate to 4-8 |

Pick one primary pattern per product; combining more than two multiplies decision points without multiplying value. A common effective combination: **template gallery → blank slate with inline prompts**, skipping demo data and wizards entirely.

---

## 4. The Empty State Is the Onboarding

The single highest-leverage onboarding surface is the empty state of the primary object list/canvas — not a tour, not a modal. Treat every empty state as a teaching opportunity:

**Do:**
- Explain *what goes here* in one line, not a paragraph.
- Show exactly one primary CTA that creates the first instance of the thing.
- If relevant, show what a filled state *would* look like (a greyed-out illustrative preview, not a lorem-ipsum screenshot).
- Make the CTA the thing a returning power user would also click — don't build a separate "first-time" button that vanishes.

**Don't:**
- Show a wall of text explaining the whole feature area in the empty state.
- Require a tour to be dismissed before the empty state's CTA is clickable.
- Use generic stock illustration with no relationship to the actual action.

```
┌─────────────────────────────────────────┐
│              (icon/illustration)         │
│                                           │
│         No dashboards yet                │
│   Dashboards group charts from your      │
│   connected data sources.                │
│                                           │
│         [ + Create dashboard ]           │
└─────────────────────────────────────────┘
```

> See [states.md](./states.md) for full empty-state pattern coverage across list, table, search, and error contexts.

---

## 5. Product Tours

Tours are the most overused and most frequently harmful onboarding pattern. Default to *not* building one; justify it if you do.

**When a tour is justified:**
- The UI has a genuinely non-obvious primary interaction that no amount of empty-state copy or affordance design can convey (a canvas with hidden gestures, a command palette with no visible entry point).
- The tour highlights *one* thing, not the whole interface.

**When a tour is not justified (use empty states / inline hints instead):**
- The product is standard CRUD (lists, forms, detail views) — these are self-explanatory to anyone who has used a browser.
- The "hard part" is actually a naming/labeling problem, fixable without a tour at all.

**Tour design rules:**

| Rule | Reasoning |
|---|---|
| Max 3-4 steps | Beyond that, retention of the content drops near zero and users start blind-clicking "Next" |
| Never on first paint | Let the user see the real screen for at least a moment before any overlay appears |
| Always skippable, from step 1 | A tour that cannot be dismissed is a wall, not a tour |
| Never blocking | The underlying UI must remain visually visible (dimmed, not hidden) behind the tour |
| Anchored, not floating | Coach-marks point at the real control in its real position — never a decorative modal disconnected from the UI |
| Resilient to resize/zoom | Test at 80% and 150% browser zoom and at your minimum supported viewport; a tour that mis-anchors is worse than no tour |
| Re-triggerable | Put a "Show me around" entry in help/settings so a user who skipped can find it later — don't force it back on every login |

---

## 6. Checklists & Getting-Started Widgets

A dismissible progress checklist is usually a better vehicle than a tour for multi-step activation, because it lets the user drive.

**Do:**
- Cap at 3-6 items — each item should map to a real activation sub-goal, not busywork ("watch this video").
- Show progress explicitly (`2 of 5 complete`, or a progress ring).
- Let each item deep-link directly to the place that completes it.
- Auto-check items as they're completed elsewhere in the app (don't require the user to return to the checklist to tick a box).
- Make it dismissible at any time, and bring it back via a persistent but unobtrusive affordance (not modal) until organically complete.
- **Remove it entirely once complete** — a finished checklist sitting in the UI is dead weight and signals the product doesn't clean up after itself.

**Don't:**
- Block other UI while the checklist is open.
- Include an item the user cannot complete without contacting support or waiting (breaks the loop).
- Resurrect a dismissed checklist on every session.

---

## 7. Tooltips, Coach-Marks & Hotspots

| Mechanism | Use for | Decay rule |
|---|---|---|
| **Tooltip** | Explaining a single icon-only control on hover/focus | Permanent — icons stay ambiguous forever, tooltip stays forever |
| **Coach-mark** (pulsing dot + popover) | Drawing attention to a *new* feature after it ships | Must disappear after first interaction with the target, and after N days regardless (7-14 typical) even if unclicked |
| **Hotspot** | Marking "there's more here" on a collapsed/overflow area | Same decay as coach-marks; never stack more than one hotspot on screen at once |

**Decay is not optional.** A UI that still shows "New!" badges and pulsing dots to a user's 500th session reads as either broken or condescending. Every coach-mark needs a stored dismissal state keyed to user + feature version, and a hard expiry.

---

## 8. Progressive Disclosure Over Time

Don't reveal the full feature surface on day one. Stage it:

| Stage | What's shown |
|---|---|
| First session | Only the controls needed for the primary task |
| After first success | Secondary features relevant to what they just did (e.g., after first export, surface sharing options) |
| After N sessions / usage threshold | Power-user features (keyboard shortcuts, bulk actions, advanced filters) surfaced via a subtle "did you know" or simply made discoverable in menus |
| On demand | Everything else, always reachable via search/command palette — never fully hidden, just not pushed |

This is a sequencing decision, not a permissions decision — nothing should be *unreachable*, only de-prioritized in initial exposure. Feature-flagging a UI element to "reveal later" needs the same state hygiene as coach-marks (per-user, not per-session).

> See [keyboard-and-power-users.md](./keyboard-and-power-users.md) for command-palette-driven disclosure of advanced functionality.

---

## 9. Invites, Teams & First-Run Permissions

- **Don't force team invites before solo activation.** A user who hasn't yet seen value has no reason to vouch for the product to a colleague. Offer invite as an optional checklist item, not a gate.
- **Default new invitees to the least-privileged role** that lets them do useful work; require an explicit elevation action for admin/owner roles.
- **First-run permission requests** (notifications, camera, location, calendar access) should be preceded by an in-product explanation of *why*, shown before the native browser/OS prompt — a bare native prompt with no context gets rejected far more often, and rejections are often permanent per-browser.
- **Ask for permissions at the point of use**, not during onboarding. If a feature needing camera access is three screens away from where the user currently is, don't ask now.

---

## 10. Measuring Onboarding

Instrument onboarding as a funnel, not a single "signed up" event:

| Metric | Definition | Use |
|---|---|---|
| Signup completion rate | % who finish signup form once started | Catches form friction |
| Activation rate | % of signups who reach the defined activation event within a time window (e.g., 7 days) | The core onboarding KPI |
| Time-to-activation (TTA) | Median time from signup to activation event | Tracks against your TTV target |
| Step-level drop-off | % who abandon at each onboarding screen/step | Finds the specific step to fix |
| Checklist completion rate | % who complete the getting-started checklist | Secondary signal, not a proxy for activation itself |
| Day-1 / Day-7 / Day-30 retention post-activation | % of activated users still active later | Confirms activation actually predicts retention — validate this or your activation definition is wrong |

**Validate the activation metric itself**: run a cohort analysis confirming that users who hit the defined activation event retain measurably better than those who don't. If there's no gap, the definition is measuring the wrong moment.

---

## 11. Onboarding Anti-Patterns

**Do:**
- Get to the primary object/action within one or two screens of signup.
- Ask for the minimum data required to render something useful, then request more when it becomes relevant.
- Let a curious user explore behind/around any teaching overlay.

**Don't:**
- **The 12-step tour** — one popover per toolbar icon; users memorize nothing and dismiss everything by step 3.
- **The modal gauntlet** — a chain of full-screen modals (welcome → team size → role → industry → use case → invite) before the app is even visible.
- **Forced credit card before value** — asking for payment details before the user has experienced anything, absent a hard legal/fraud reason.
- **Data hoarding at signup** — asking for company size, job title, phone number, and "how did you hear about us" before the user has created a single thing.
- **Tours that break on resize** — an unmaintained coach-mark library anchored by pixel offsets, untested at non-default zoom/viewport.
- **Re-onboarding on every login** — checklist, tour, or welcome modal that doesn't remember it was already dismissed.
- **Onboarding that lies** — sample data indistinguishable from real data, leading users to think work was saved that wasn't.

---

## 12. Settings Information Architecture

Every setting belongs to exactly one of four scopes. Misplacing a setting (e.g., a personal preference living under "Organization") is one of the most common and most confusing IA mistakes in web apps.

| Scope | Definition | Example settings | Who can change it |
|---|---|---|---|
| **Account** | Identity and credentials tied to the individual person, independent of any workspace | Email, password, 2FA, connected login providers, linked personal identity | Only that person |
| **Personal preferences** | How the app behaves/looks for this person, within any workspace they're in | Theme, density, timezone display, keyboard shortcuts, notification channel preferences | Only that person, per-device or per-account |
| **Workspace / organization** | Shared configuration affecting everyone in a team or company tenant | Billing plan, SSO config, org-wide default roles, data retention policy, custom domains | Org admins/owners |
| **Project / resource** | Configuration scoped to one object within a workspace | Project visibility, project-specific integrations, per-board automation rules | Project admins or members with edit rights, depending on model |

**Do:**
- Put a setting one level up only if it's genuinely meant to cascade as a default to everything below it (see §16 on precedence).
- Keep account settings reachable from a consistent global location (usually an avatar menu), separate from workspace settings navigation.

**Don't:**
- Bury personal preferences (like theme) inside org-admin-only settings pages — a non-admin member must still be able to set their own theme.
- Put billing under "Project" scope — it is a workspace/org-level concern even if a project triggered the usage.

---

## 13. Settings Navigation Shape

Choose the navigation shape by the number of distinct settings groups, not by aesthetic preference:

| Setting count / structure | Recommended shape | Why |
|---|---|---|
| Under ~8 individual settings, one flat group | Single scrolling page, no sub-nav | Sub-navigation for a handful of toggles adds a click for no organizational benefit |
| ~8-25 settings across 3-6 logical groups | Single scrolling page with a sticky in-page anchor nav (sidebar of section links) | Preserves scannability and browser find-in-page while giving structure |
| 25+ settings across many groups, or groups that are pages in their own right (Billing, Members, Integrations) | Persistent left sidebar with one item per section, each a separate route | Deep-linkable, bookmarkable, supports permissions per section (hide Billing from non-admins) |
| Settings that are mutually exclusive contexts (e.g., "my account" vs "this workspace") | Top-level tabs or a scope switcher above a sidebar | Makes the active scope unambiguous — critical per §12 |

**Do:**
- Make every settings section deep-linkable (its own URL) regardless of navigation shape — support links and documentation need to point at exact sections.
- Show the current section in the page title/breadcrumb, not only in a highlighted nav item.

**Don't:**
- Use tabs for more than ~7 sections — they wrap or truncate and lose scannability; switch to sidebar.
- Nest settings navigation more than two levels deep (section → subsection is the practical limit).

---

## 14. Naming & Toggle Semantics

**Name the effect, not the mechanism.** A setting label should let the user predict the outcome without opening a tooltip.

| Weak label | Strong label |
|---|---|
| "Enable v2 sync" | "Sync changes in real time (may increase data usage)" |
| "Strict mode" | "Reject uploads that don't match the template" |
| "Notifications" (single toggle for everything) | Split into the specific channels/events it actually controls |

**Toggle vs. form semantics** — decide per-setting, don't mix silently within one page:

| Pattern | Behavior | Use for |
|---|---|---|
| **Immediate-apply toggle** | Change takes effect the instant it's flipped; show a brief inline "Saved" or checkmark confirmation | Low-risk, easily reversible settings (theme, a display preference) |
| **Explicit-save form** | Changes are staged in the UI and only committed when the user clicks Save | Settings with side effects that are costly to reverse, span multiple fields, or require validation (billing details, SSO config, multi-field integration setup) |

**Do:**
- Show a lightweight, unmissable but non-blocking confirmation for every immediate-apply toggle (a toast or inline checkmark) — silent success reads as "did that even work?"
- Disable the Save button until something has actually changed, and show unsaved-changes warning on navigation away from an explicit-save form.

**Don't:**
- Mix immediate-apply and explicit-save controls on the same page without a visual distinction — users will assume one Save button covers everything.

---

## 15. Dangerous Zone Patterns

Destructive or high-blast-radius settings (delete workspace, transfer ownership, revoke all sessions, disable 2FA) need visual and interactive isolation from routine settings.

**Do:**
- Group all destructive actions into a clearly labeled "Danger zone" section, visually separated (border, red accent, spacing) and usually placed last on the page.
- Require **type-to-confirm** for irreversible, high-blast-radius actions (typing the resource's exact name before a "Delete" button unlocks) — this is standard for account/workspace/project deletion.
- Add a **cool-down or confirmation delay** for account-level destructive actions with real-world consequences (e.g., a 24-72 hour grace period before permanent deletion, with an email allowing cancellation).
- Re-authenticate (password or 2FA re-entry) before allowing ownership transfer, key rotation, or payment method changes.

**Don't:**
- Put a destructive action as one item in an ordinary list next to harmless toggles.
- Accept a single click + browser `confirm()` dialog as sufficient confirmation for anything that destroys data or revokes access at scale.
- Make the type-to-confirm string something the user must scroll to find and copy — show it directly above the input.

---

## 16. Search, Defaults & Overrides

**Search within settings** becomes necessary once a product has more than ~20-25 individual settings; below that, a good IA usually makes search redundant. When present:
- Search should match setting labels *and* their description text, not just section titles.
- Selecting a search result should scroll to and briefly highlight the exact control, not just open its section.

**Defaults are a design decision, not an afterthought.** Every setting that exists is a choice the team declined to make on the user's behalf. Before adding a setting, ask whether a good default removes the need for it entirely.

- Choose the default that's correct for the majority case, even if it's not the safest technically-possible default — pure safety-maximizing defaults that break common workflows train users to blindly change them.
- Every setting added is a permanent maintenance and support-surface cost; prefer smart, context-aware defaults (e.g., inferring timezone from browser) over a setting.

**Per-user vs. per-workspace overrides** — when a setting exists at multiple scopes, resolve and *display* precedence explicitly:

| Precedence rule | UI treatment |
|---|---|
| Personal preference always wins over workspace default | Show workspace value as "Workspace default: X" text near the personal control, not hidden |
| Workspace policy can lock a setting (personal override disabled) | Grey out the personal control with a tooltip/label explaining "Set by your organization" and linking to who to ask |
| Project setting inherits workspace unless explicitly overridden | Show an "Inherited from workspace" badge until the user explicitly overrides, then show "Overridden" with a reset-to-default action |

**Audit/history**: any setting that affects security, billing, or team access should log who changed it and when, visible to admins (a simple reverse-chronological list is sufficient — this doesn't need a dedicated analytics page).

---

## 17. API Keys, Tokens & Secrets UI

| Rule | Reasoning |
|---|---|
| Show the full secret value **exactly once**, at creation time, in a copyable field | Secrets should never be retrievable again after creation — this is a security property, not a UI limitation, and the UI must communicate it clearly ("Copy this now — you won't be able to see it again") |
| After creation, display only a masked/truncated form (`sk_live_••••••4f2a`) | Enough for the user to identify which key is which without re-exposing the secret |
| Provide one-click **copy**, not select-and-Cmd-C | Secrets are long, error-prone to select manually |
| Show **last-used timestamp** per key | Lets users identify and safely revoke dead keys |
| Support **scoping** (read-only vs. read-write, specific resource access) per key, not just per-account | Least-privilege; also limits blast radius of a leaked key |
| Support **rotation** (create new, revoke old, with an overlap window) as a first-class flow, not "delete and recreate" | Rotation without downtime is a real workflow — design for it |
| Label keys with a required, user-supplied name at creation | Multiple unnamed keys are unmanageable within a month |
| Revocation is immediate and irreversible; confirm with the key's name shown | Prevents wrong-key deletion |

---

## 18. Notification Preferences

Use a matrix, not a flat list, once there is more than one channel or more than a handful of event types:

```
                    In-app   Email   Push   Slack
Mentions              [x]     [x]    [x]     [ ]
Assigned to me        [x]     [x]    [ ]     [x]
Comment replies       [x]     [ ]    [ ]     [ ]
Weekly digest         [ ]     [x]    [ ]     [ ]
```

**Do:**
- Default high-signal, low-frequency events (mentions, assignments) to on across channels; default high-frequency/low-signal events (every comment, every status change) to off or digest-only.
- Provide a single "pause all notifications" / "do not disturb" override above the matrix for temporary muting, separate from the granular matrix.
- Group by event category with clear section headers when the matrix exceeds ~10 rows.

**Don't:**
- Ship a single "Enable notifications" toggle for a product with multiple distinct event types — this forces users into all-or-nothing and drives them to disable everything.

---

## 19. Profile & Appearance

Standard personal-preference settings and their typical scope:

| Setting | Scope | Notes |
|---|---|---|
| Theme (light/dark/system) | Personal, cross-device via account | Default to "system"; never force light or dark without a system option |
| Density (comfortable/compact) | Personal | High-value for data-dense apps; see [dashboards.md](./dashboards.md) |
| Timezone | Personal, with a smart browser-inferred default | Always show the resolved timezone abbreviation next to any timestamp, not just in settings |
| Locale / language | Personal | Detect from browser `Accept-Language` as default, override in settings |
| Avatar / display name | Account, visible workspace-wide | Changes should propagate immediately across all workspace surfaces (no cached stale avatars) |

---

## 20. Settings Page Anatomy

```
┌───────────────────────────────────────────────────────────────┐
│  Settings                                          [search__] │
├───────────────┬─────────────────────────────────────────────┤
│ ACCOUNT        │  Notifications                               │
│  Profile       │  ─────────────────────────────────────────  │
│  Security      │  Email notifications                         │
│  Notifications │  Receive email for mentions and assignments  │
│                │                                     [ toggle]│
│ WORKSPACE      │                                               │
│  General       │  Weekly digest                                │
│  Members       │  Summary of activity, sent Monday mornings    │
│  Billing       │                                     [ toggle]│
│  Integrations  │                                               │
│                │  ─────────────────────────────────────────  │
│ DANGER ZONE    │  [ Save changes ]           unsaved changes • │
│  Delete acct.  │                                               │
└───────────────┴─────────────────────────────────────────────┘
```

Key anatomy notes:
- Sidebar groups by scope (§12), with Danger Zone always visually distinct and typically pinned to the bottom.
- Each setting shows: label (states the effect, §14), one-line description if the label alone is ambiguous, and the control itself right-aligned or below on narrow viewports.
- An unsaved-changes indicator is persistent and specific ("3 unsaved changes"), not just a generic dirty flag.

---

## 21. Checklist

- [ ] Activation event is defined as a specific, observable action — not "signed up" or "logged in"
- [ ] Time-to-value target is set and the flow is measured against it
- [ ] Primary onboarding pattern chosen deliberately (sample data / wizard / blank slate / import / template)
- [ ] Empty states teach the first action inline, with one primary CTA
- [ ] Any product tour is skippable from step 1, capped at 3-4 steps, never on first paint, resilient to resize
- [ ] Getting-started checklist (if used) is dismissible, shows progress, and disappears on completion
- [ ] Coach-marks/hotspots have a stored per-user dismissal state and a hard expiry
- [ ] No permission or payment is requested before the value it enables is imminent
- [ ] Activation, TTA, and step drop-off are instrumented
- [ ] Every setting is assigned to exactly one of the four IA scopes
- [ ] Settings navigation shape matches setting count (flat / anchored page / sidebar)
- [ ] Setting labels state the effect, not the internal mechanism
- [ ] Immediate-apply vs. explicit-save is a deliberate, visually distinguished choice per page
- [ ] Destructive settings are isolated, type-to-confirm gated, and re-authenticated where warranted
- [ ] Precedence between personal/workspace/project settings is shown, not just enforced silently
- [ ] Secrets/API keys are shown once, then masked, with copy, rotation, and last-used surfaced

---

## References

> [app-shell.md](./app-shell.md) — persistent navigation chrome that settings and onboarding checklists live inside
> [states.md](./states.md) — empty, loading, and error state patterns referenced throughout onboarding
> [forms.md](./forms.md) — explicit-save form patterns, validation, and field-level guidance
> [overlays.md](./overlays.md) — modal and confirmation-dialog mechanics for dangerous-zone confirmations
> [dashboards.md](./dashboards.md) — density and data-display settings in context
> [keyboard-and-power-users.md](./keyboard-and-power-users.md) — progressive disclosure of advanced/power-user functionality
> [component-api-design.md](./component-api-design.md) — building the toggle/form components referenced here as reusable primitives
> [elegance-playbook.md](./elegance-playbook.md) — restraint principles behind "every setting is a failure to decide"
> [exemplars.md](./exemplars.md) — real products to study for onboarding and settings execution
> ../patterns/components.md — base component states and anatomy
> ../design-tokens.md — spacing/color tokens used in the settings anatomy diagram
> ../eval/rubrics/rubrics.md — general UX scoring; see also [app-ui-rubric.md](../../eval/rubrics/app-ui-rubric.md) for application-specific scoring

---

*Version: 0.1.0*
