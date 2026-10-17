# Overlays, Layering & Feedback

> Which surface a piece of content deserves, how it stacks, and how the app talks back to the user without shouting.

## Table of Contents

- [1. The Surface Decision Table](#1-the-surface-decision-table)
- [2. Modal Rules](#2-modal-rules)
- [3. Drawers & Side Panels](#3-drawers--side-panels)
- [4. Popovers vs Tooltips](#4-popovers-vs-tooltips)
- [5. Dropdown / Menu Semantics](#5-dropdown--menu-semantics)
- [6. Feedback Channels](#6-feedback-channels)
- [7. Z-Index Scale](#7-z-index-scale)
- [8. Portals & Stacking-Context Pitfalls](#8-portals--stacking-context-pitfalls)
- [9. Motion Per Surface](#9-motion-per-surface)
- [10. Mobile Adaptations](#10-mobile-adaptations)
- [11. Implementation](#11-implementation)
- [12. Overlay Coverage Checklist](#12-overlay-coverage-checklist)
- [References](#references)

---

## 1. The Surface Decision Table

Pick the surface by **how much attention the content needs** and **whether the user
must leave their current context to see it** — not by which component is easiest to
reach for.

| Surface | Use when | Avoid when | Typical width |
|---|---|---|---|
| **Inline expand** | Detail is a natural extension of the row/card it belongs to; user wants to compare multiple expanded items at once | The detail needs its own focus/scroll region, or is long enough to push other rows far off-screen | 100% of parent |
| **Popover** | A small chunk of contextual content or a mini-form (2-4 fields) anchored to a trigger; user stays oriented in the page behind it | Content needs a fixed viewport position, must persist across scroll, or exceeds ~400px tall | 240-360px |
| **Tooltip** | A short label clarifying an icon or truncated text; never interactive | Content longer than one sentence, or contains a link/button — that's a popover | 160-280px |
| **Dropdown menu** | A list of actions or a single-select choice triggered by a button | The choice needs search/filter across many options — that's a combobox (see [forms.md §4.3](./forms.md#43-choice-select-vs-combobox-vs-autocomplete-vs-multiselect-vs-tag-input)) | 180-320px |
| **Modal** | A focused task that must block interaction with the rest of the page until resolved (confirm, short create form, a decision gating the current flow) | The task is long, multi-section, or the user benefits from keeping the underlying record visible — use a drawer | 480-640px |
| **Side drawer / sheet** | A medium-length task related to a visible record; user should retain context of what's behind it; benefits from being deep-linkable | The task is trivial (a single confirm) — a modal is lighter | 360-560px |
| **Full page** | Content is a primary destination in its own right: long forms, multi-step flows, anything worth a bookmark or a shared link | The content is transient or wouldn't make sense revisited cold via URL | 100% |
| **New tab** | The destination is genuinely a different context the user may want side-by-side with the current one (external docs, a generated export, a different app) | Anything inside your own product's core flow — a new tab breaks the back-button model and orphans state | 100% (new context) |

```mermaid
flowchart TD
    A[Content to surface] --> B{Must block the rest\nof the page?}
    B -- yes, short task --> M[Modal]
    B -- yes, long task --> FP[Full page]
    B -- no --> C{Needs its own\nscroll / fixed position?}
    C -- no, part of the row --> IE[Inline expand]
    C -- yes --> D{How much content?}
    D -- one short phrase, non-interactive --> T[Tooltip]
    D -- small chunk, interactive --> PO[Popover]
    D -- list of actions/choices --> DD[Dropdown menu]
    D -- medium task, keep context behind it --> DR[Side drawer]
    D -- different context entirely --> NT[New tab]
```

**The single highest-value rule from this table:** if the user needs to *act* on
information while comparing it to what's behind the overlay, use a drawer or inline
expand, not a modal — a modal's whole purpose is to remove that comparison ability,
so using one anyway is a self-inflicted usability cost.

---

## 2. Modal Rules

### 2.1 Single Purpose

A modal does exactly one thing. If a modal's content needs its own sub-navigation,
tabs, or a multi-step flow with meaningfully different purposes per step, it has
outgrown the surface — move it to a full page or a wizard (see
[forms.md §7](./forms.md#7-wizard-vs-long-page-vs-progressive-disclosure)).

### 2.2 Never Stack Modals

**A modal must never open another modal on top of it.** Two backdrops compound into
a color the user can't parse as "twice as blocked," Escape becomes ambiguous (which
layer does it close?), and focus-trap logic has to be nested correctly or it breaks
entirely. If a modal's flow needs a secondary decision (e.g., a nested confirm for
"discard changes" while closing a create-record modal), replace the *content* of the
same modal rather than opening a second one on top — see
[forms.md §6](./forms.md#6-unsaved-changes-guards) for that exact case.

### 2.3 Escape / Backdrop / Close-Button Parity

All three dismissal paths must produce the **same result** — closing the modal —
unless the modal has unsaved state, in which case *all three* trigger the same
unsaved-changes guard, not just some of them.

| Dismissal path | Behavior |
|---|---|
| `Escape` key | Closes (or triggers the guard) |
| Backdrop click | Closes (or triggers the guard) — never disable this for a modal the user can otherwise close |
| `×` close button, top-right | Closes (or triggers the guard) |

Exception: a modal representing an unskippable, mandatory step (forced password
reset, a required legal acceptance blocking further product use) may disable
backdrop-click and Escape — but must say why in its copy, and the `×` should still
be absent entirely rather than present-but-broken.

### 2.4 Max-Height, Internal Scroll, Pinned Chrome

```
┌─────────────────────────────────────────┐
│  Edit invoice                      [×]  │  ← pinned header, never scrolls
├─────────────────────────────────────────┤
│                                         │
│  (scrollable body — fields, content)   │  ← the only region that scrolls
│                                         │
├─────────────────────────────────────────┤
│              [ Cancel ]  [ Save ]       │  ← pinned footer, never scrolls
└─────────────────────────────────────────┘
   max-height: 85vh (desktop), 100dvh (mobile sheet)
```

- Set `max-height` on the modal (not the viewport) so it never exceeds ~85vh on
  desktop, leaving visible backdrop above/below as an affordance that this is an
  overlay, not the page.
- Only the **body** region scrolls internally (`overflow-y: auto`); header and
  footer stay pinned via flex/grid, so Save is always reachable without scrolling to
  the bottom of long content.
- Add a subtle top/bottom border or shadow to the body's scroll edges only when it
  has actually scrolled (a scroll-shadow, not a permanent border) so users get a
  visual cue that more content exists below the fold.

### 2.5 Focus Management

| Requirement | Detail |
|---|---|
| Initial focus | The first focusable element that makes sense to act on — usually the first input in a form modal, or the primary button in a confirm modal. Never leave focus on the trigger element behind the modal. |
| Focus trap | `Tab`/`Shift+Tab` cycle only within the modal's focusable elements; focus never leaks to the page behind it while the modal is open |
| Return focus | On close, focus returns to the element that opened the modal (the trigger button), so keyboard users don't lose their place |
| `aria-modal` | `aria-modal="true"` on the modal container, with `role="dialog"` (or `role="alertdialog"` for a destructive confirm) and `aria-labelledby` pointing at the visible title |
| Scroll lock | The page behind the modal must not scroll while it's open, and locking must not shift layout — see [2.6](#26-scroll-lock-without-layout-shift) |

### 2.6 Scroll Lock Without Layout Shift

Setting `overflow: hidden` on `<body>` removes the scrollbar, which shrinks the
viewport width and shifts any fixed-width content — the classic "page jumps 15px
when a modal opens" bug.

```css
/* Applied to <body> or a top-level app root when any modal is open. */
.scroll-locked {
  overflow: hidden;
  /* Compensate for the removed scrollbar so layout doesn't shift. */
  padding-right: var(--scrollbar-width, 0px);
}
```

```tsx
// Measure the scrollbar width once and expose it as a CSS var before locking.
function useScrollLock(locked: boolean) {
  React.useEffect(() => {
    if (!locked) return;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.setProperty("--scrollbar-width", `${scrollbarWidth}px`);
    document.body.classList.add("scroll-locked");
    return () => document.body.classList.remove("scroll-locked");
  }, [locked]);
}
```

---

## 3. Drawers & Side Panels

### 3.1 When a Drawer Beats a Modal

Use a drawer when the user benefits from seeing **what's behind it** — a list they
selected a row from, a dashboard they're annotating — or when the content is too
long/sectioned for a modal's max-height without feeling cramped. See
[forms.md §11](./forms.md#11-forms-in-modals-vs-drawers-vs-pages) for the form-length
version of this call.

### 3.2 Width Tokens

| Token | Value | Use |
|---|---|---|
| `--drawer-width-sm` | `360px` | Single-record quick view, short forms |
| `--drawer-width-md` | `480px` | Standard edit forms, detail panels |
| `--drawer-width-lg` | `640px` | Multi-section forms, embedded sub-navigation |
| `--drawer-width-xl` | `800px` | Rare — near-page content that still wants context behind it |

Drawers should never exceed ~45% of viewport width on desktop, so the underlying
context (the reason a drawer was chosen over a modal) remains visible and legible.
Below ~960px viewport width, switch to the mobile bottom-sheet pattern in
[§10](#10-mobile-adaptations) rather than shrinking a side drawer until it's
unusable.

### 3.3 Resizable Drawers

For power-user surfaces (an inspector panel, a record editor used all day), allow a
drag handle on the drawer's inner edge:

- Constrain resize between the surface's `sm` and `xl` tokens above — never let a
  drawer shrink below its minimum usable width or grow to swallow the whole viewport
  (at that point it should just be a full page).
- Persist the user's chosen width in `localStorage`, scoped per drawer type, so it
  doesn't reset every session.
- The drag handle needs a `role="separator"` with `aria-valuenow` for the current
  width and arrow-key resize support for keyboard users.

### 3.4 Deep-Linking a Drawer

If a drawer represents addressable content (a record's detail), reflect it in the
URL (`?panel=invoice-104` or a route segment) so it survives refresh and is
shareable. On load, if the URL specifies an open drawer, open it without animating
the entrance (skip the slide-in transition on initial mount — animate only on
user-triggered open) so a shared link doesn't look like it's "arriving late."

---

## 4. Popovers vs Tooltips

### 4.1 Tooltip Is Label-Only

A tooltip is a **short label**, full stop — never interactive, never containing a
link or button, never longer than roughly one sentence. The moment content needs a
click target inside it, it has become a popover and needs popover semantics
(dismissable independently, focusable, `role="dialog"` if it contains a form).

| | Tooltip | Popover |
|---|---|---|
| **Interactive content** | Never | Yes — links, buttons, small forms |
| **Trigger** | Hover + keyboard focus (never click-only, since it must work without a pointer) | Click (for anything interactive) or hover (for pure preview content) |
| **Dismissal** | Mouse-out / blur | Click outside, `Escape`, or an explicit close if it contains a form |
| **Persists on scroll** | Repositions with its anchor or closes | Repositions with its anchor, or closes if the anchor leaves the viewport |
| **Max content** | ~1 short sentence | Small form (2-4 fields) or a short list |

### 4.2 Hover + Focus + Touch Parity

A tooltip triggered only by `mouseenter` is invisible to keyboard users and to
touchscreens. Wire all three:

- **Keyboard**: show on `focus`, hide on `blur` — this is not optional, it's the
  only way a keyboard user ever sees the tooltip's content.
- **Touch**: since there's no hover on touch, either suppress the tooltip and make
  sure its content isn't load-bearing (icon-only buttons should have a visible
  accessible name via `aria-label` regardless), or show it on tap with a tap-outside
  to dismiss.

### 4.3 Timing

**~150ms delay on show, 0ms on hide.** Reason: the delay on show prevents a tooltip
storm while a cursor merely passes over several icons on its way somewhere else; the
instant hide avoids a laggy, "sticky" feel when the user has already moved on.

```css
.tooltip {
  opacity: 0;
  transition: opacity 0ms; /* instant hide */
  transition-delay: 0ms;
}
.tooltip-trigger:hover .tooltip,
.tooltip-trigger:focus-visible .tooltip {
  opacity: 1;
  transition: opacity 120ms ease-out;
  transition-delay: 150ms; /* delay only applies to the show */
}
@media (prefers-reduced-motion: reduce) {
  .tooltip { transition-duration: 0ms !important; }
}
```

---

## 5. Dropdown / Menu Semantics vs Native Select

A dropdown **menu** (a list of *actions* — "Edit," "Duplicate," "Delete") is a
different widget from a **select** (a list of *values* to choose as form input),
even though they look similar collapsed.

| | Dropdown menu | Native `<select>` |
|---|---|---|
| **ARIA role** | `menu` with `menuitem` children, trigger has `aria-haspopup="menu"` | Native semantics — don't reimplement with `div`s unless you need rich content, per [forms.md §4.3](./forms.md#43-choice-select-vs-combobox-vs-autocomplete-vs-multiselect-vs-tag-input) |
| **Keyboard** | Arrow keys move selection, `Enter`/`Space` activates, `Escape` closes and returns focus to trigger | Native browser behavior, free |
| **Closes after** | Every action selection (menus are single-use per open) | N/A — selecting a value is the point, not a side effect |
| **Contains** | Actions, possibly grouped with dividers and section labels | Only value options (and optgroups) |
| **Never contains** | Destructive actions with no confirm and no undo sitting next to safe ones with identical styling — separate visually (divider + danger color) | — |

Never build a custom "select-like" dropdown from scratch to select a form value —
you inherit all of `<select>`'s accessibility, mobile-native picker behavior, and
form-association for free. Custom dropdowns exist for **menus of actions**, not for
**value selection**.

---

## 6. Feedback Channels

### 6.1 Decision Table by Severity and Persistence

| Channel | Severity | Persistence | Use when |
|---|---|---|---|
| **Toast** | Low-to-medium, non-blocking | Auto-dismiss, 4-8s | Acknowledging a background action that has no other visible evidence of success |
| **Inline banner** | Medium-to-high, actionable | Persistent until dismissed or resolved | The user must do something, or the condition affects the whole region/view |
| **Status bar** (in the app shell) | App-wide condition | Persistent while the condition holds | Offline, degraded/read-only, incident — see [states.md §7](./states.md#7-offline-stale--degraded) |
| **Badge** | Informational count | Persistent, updates live | Unread counts, pending-approval counts — glanceable, never the sole channel for something requiring immediate action |
| **Full page** (error boundary / empty state) | Blocking | Persistent until the underlying condition changes | The entire view cannot render meaningfully — see [states.md §5.3](./states.md#53-error-scope) |

The rule from [states.md §9](./states.md#9-placement-toast-vs-inline-vs-page)
governs the boundary case: **a toast may never be the only place an error appears if
the user has to act on it.** If action is required, it's a banner or an inline
error, not a toast — a toast that has already auto-dismissed cannot be acted on.

### 6.2 Toast Rules

| Rule | Value | Reason |
|---|---|---|
| **Position** | Bottom-center (mobile) or bottom-right / top-right (desktop) — pick one per product and keep it consistent | Users learn where to glance; switching corners per toast type adds a lookup cost |
| **Duration by message length** | ~4s for a short acknowledgment ("Saved"), ~6-8s for a message with an inline action ("Deleted — Undo") | A reading-speed floor: the user must be able to read *and* decide to click before it vanishes |
| **Max stack** | 3 visible at once; additional toasts queue and appear as earlier ones clear | More than 3 becomes a wall of transient text no one reads |
| **Never for errors requiring action** | — | Per [6.1](#61-decision-table-by-severity-and-persistence) — use a banner or inline error instead |
| **Always dismissible** | Explicit `×`, in addition to auto-dismiss | A user who read it instantly shouldn't have to wait out the timer to clear visual clutter |
| **Include undo where relevant** | A text action inside the toast, not a separate control | Turns an acknowledgment into a genuine safety net — see [states.md §4.3](./states.md#43-undo-window-instead-of-confirm) |
| **Don't toast every save** | Only toast when there's no other visible confirmation | If the row updated in place on screen, the updated row *is* the confirmation; a redundant toast is noise — see [states.md §9](./states.md#9-placement-toast-vs-inline-vs-page) |

```tsx
// Minimal toast API: queue, cap the visible stack, auto-dismiss by content length.
type Toast = { id: string; message: string; action?: { label: string; onClick: () => void } };

const MAX_VISIBLE = 3;

function useToasts() {
  const [queue, setQueue] = React.useState<Toast[]>([]);
  const [visible, setVisible] = React.useState<Toast[]>([]);

  const push = (message: string, action?: Toast["action"]) => {
    const toast: Toast = { id: crypto.randomUUID(), message, action };
    setQueue((q) => [...q, toast]);
  };

  const dismiss = (id: string) => setVisible((v) => v.filter((t) => t.id !== id));

  React.useEffect(() => {
    if (visible.length >= MAX_VISIBLE || queue.length === 0) return;
    const [next, ...rest] = queue;
    setQueue(rest);
    setVisible((v) => [...v, next]);
    const duration = next.action ? 7000 : 4000; // longer when there's something to read+click
    const timer = setTimeout(() => dismiss(next.id), duration);
    return () => clearTimeout(timer);
  }, [queue, visible]);

  return { visible, push, dismiss };
}
```

### 6.3 Notification Center vs Toast

| | Toast | Notification center |
|---|---|---|
| **Lifespan** | Seconds, then gone forever | Persists until read/cleared, retrievable anytime |
| **Use for** | "This just happened and you're looking at the screen right now" | Anything the user might reasonably want to review later, or that happened while they were away (mentions, completed background jobs, approvals) |
| **Relationship** | A toast can *also* create a notification-center entry (fire-and-forget UI + durable record) | The durable record is the source of truth; the toast is a courtesy for the in-the-moment case |

Any event worth a toast for a long-running or async result (a completed background
job — see [states.md §8](./states.md#8-long-running-work)) should also land in the
notification center, since the toast will be missed by anyone not looking at the
screen at that exact moment.

### 6.4 Confirmation vs Undo

Restated from [states.md §4.3](./states.md#43-undo-window-instead-of-confirm) and
[forms.md §9.3](./forms.md#93-prefer-an-undo-window-over-a-confirm-dialog): **default
to undo.** A confirm dialog is a tax on every action to prevent a rare mistake, and
repetition trains users to dismiss it without reading. Reserve confirmation for
actions that are not recoverable within a reasonable window.

### 6.5 Loading Inside Overlays

- A modal/drawer that opens before its content has loaded shows a skeleton *inside
  the modal's body region*, with the header/footer chrome already in place — never a
  blank modal or a full-screen spinner behind the backdrop.
- A submit action inside a modal puts the loading state on the **submit button**
  (label swaps to a spinner, button disabled) and disables the rest of the form; it
  does not re-skeleton the whole modal, which would discard the user's entered
  values from view.
- If a modal's content fails to load, show the error state from
  [states.md §5](./states.md#5-error-states) inside the body region, with the modal's
  header/close button still functional so the user isn't trapped.

---

## 7. Z-Index Scale

Define layering as named tokens, never as ad hoc numbers picked to "just get above"
something else — an unscaled `z-index: 9999` is how stacking wars start.

```css
:root {
  --z-base:      0;     /* Normal document flow content */
  --z-sticky:    100;   /* Sticky headers, sticky table columns, sticky form footers */
  --z-dropdown:  200;   /* Dropdown menus, comboboxes, date pickers */
  --z-overlay:   300;   /* Drawers, popovers, non-modal panels, backdrop for either */
  --z-modal:     400;   /* Modal dialogs and their backdrop */
  --z-toast:     500;   /* Toast stack — must outrank modals so a toast fired from
                            within a modal flow is still visible */
  --z-tooltip:   600;   /* Tooltips — must outrank everything, since they can be
                            triggered from any layer including inside a modal */
}
```

Rules:
- Each layer gets a **100-point gap**, not consecutive integers, so a one-off need
  (e.g., a dropdown menu opened from inside a drawer) can slot in between
  (`--z-overlay` + a local offset) without renumbering the whole scale.
- A component never hardcodes a raw number; it consumes the token for its category.
  A dropdown opened from inside a modal still uses `--z-dropdown` *relative to the
  modal's own stacking context* (see [§8](#8-portals--stacking-context-pitfalls)) —
  it does not need a higher absolute value than `--z-modal`, because it's a child of
  the modal's stacking context, not a sibling of it.
- Toasts outrank modals so that a background event (e.g., "Your export is ready")
  can surface even while the user is in a modal flow.

---

## 8. Portals & Stacking-Context Pitfalls

Rendering an overlay via a portal (`createPortal` to `document.body`) sidesteps
`overflow: hidden` and `z-index` traps from ancestor containers, but introduces its
own failures:

| Pitfall | Cause | Fix |
|---|---|---|
| Overlay clipped despite a high z-index | An ancestor has `overflow: hidden` and the overlay is *not* portaled — z-index can't escape a clipping ancestor | Portal to `document.body` (or a dedicated `#overlay-root`) |
| Overlay appears **behind** another element with a lower z-index | A CSS property on an ancestor (`transform`, `filter`, `opacity < 1`, `will-change`) created a new stacking context, trapping the z-index comparison to be local to that ancestor rather than global | Portal past the offending ancestor, or remove the stacking-context-creating property from it |
| Focus trap breaks across the portal boundary | Focus-trap libraries that walk the DOM tree from the trigger's position won't find portaled content unless configured with the portal root | Point the focus-trap's container ref at the portal's mount node, not the trigger's parent |
| Portaled content doesn't inherit theme/CSS variables | `document.body` is outside the themed subtree if theming is scoped via a class on a nested wrapper | Apply the theme class (or `data-theme`) at the same root the portal mounts under, typically `<html>` or `<body>`, not a nested app div |
| Scroll lock doesn't affect a portaled overlay's own long content | Scroll lock targets `<body>`; the portal's internal scroll region is separate and correct — don't lock that too | Only lock the page; let the overlay's own body scroll internally per [2.4](#24-max-height-internal-scroll-pinned-chrome) |
| Multiple portaled overlays fight over one `#overlay-root` | Unkeyed mount causes React to unmount/remount siblings unexpectedly | Give each portal instance a stable key, or use one shared root with per-overlay wrapper divs each carrying their own z-index token |

---

## 9. Motion Per Surface

| Surface | Enter | Exit | Duration (enter / exit) | Easing |
|---|---|---|---|---|
| Tooltip | Fade in | Fade out (instant) | 120ms / 0ms | ease-out / — |
| Popover | Fade + 4px scale-up from anchor | Fade out | 150ms / 100ms | ease-out / ease-in |
| Dropdown menu | Fade + 4px slide from trigger | Fade out | 120ms / 80ms | ease-out / ease-in |
| Modal | Backdrop fade + dialog fade/scale (0.96 → 1) | Reverse, slightly faster | 200ms / 150ms | ease-out / ease-in |
| Drawer | Slide in from edge (no fade needed — direction communicates origin) | Slide out to edge | 250ms / 200ms | ease-out / ease-in |
| Toast | Slide/fade in from stack edge | Fade out (and collapse height so siblings reflow smoothly) | 200ms / 150ms | ease-out / ease-in |
| Bottom sheet (mobile) | Slide up from bottom | Slide down | 280ms / 220ms | spring or ease-out / ease-in |

Rules:
- **Exit is always faster than enter.** The user has already decided to leave; a
  slow exit reads as the UI resisting the dismissal.
- Use `ease-out` for enter (fast start, gentle settle — content arriving under the
  user's attention) and `ease-in` for exit (gentle start, fast finish — content
  leaving the user's attention).
- Under `prefers-reduced-motion: reduce`, cut all of the above to near-zero duration
  (≤ 20ms, or a straight opacity crossfade with no transform) rather than removing
  the transition class entirely — an abrupt pop can still feel like a glitch if
  there's zero transition at all on elements that also change size.

```css
@media (prefers-reduced-motion: reduce) {
  .modal, .drawer, .popover, .dropdown-menu, .toast {
    transition-duration: 20ms !important;
    animation-duration: 20ms !important;
    transform: none !important; /* skip slide/scale, keep only opacity */
  }
}
```

---

## 10. Mobile Adaptations

| Desktop surface | Mobile equivalent | Why |
|---|---|---|
| Modal | Full-screen sheet (slides up, covers viewport) | A centered box with backdrop margin on all sides wastes the majority of a small viewport and makes touch targets for backdrop-dismiss error-prone |
| Side drawer | Bottom sheet with a drag handle | Horizontal drawers compete with edge-swipe-back gestures on mobile OSes; a bottom sheet uses the vertical gesture space that's actually free |
| Dropdown menu | Bottom action sheet | Matches native OS action-sheet conventions and gives larger touch targets than a compact desktop-style menu |
| Popover | Either a bottom sheet (if interactive/complex) or suppressed in favor of always-visible content (if it was just a hover preview — hover doesn't exist on touch) | No hover state exists to anchor a popover's discovery |
| Tooltip | Tap-to-show with tap-outside-to-dismiss, or omit if the underlying control already has a visible accessible label | No hover; a tooltip that only appears on long-press is undiscoverable |

Bottom-sheet specifics:
- Drag handle: a `4px`-tall, `36px`-wide rounded bar, centered, `12px` from the top
  edge — signals "draggable" without instructions.
- Support drag-to-dismiss (swipe down past a velocity/distance threshold) in
  addition to a visible close affordance — don't make the gesture the *only* way to
  close it.
- Respect `env(safe-area-inset-bottom)` on the sheet's own bottom padding, same as
  the sticky form footer in [forms.md §1.5](./forms.md#15-sticky-footer-actions).

---

## 11. Implementation

### 11.1 Drawer Component

```tsx
type DrawerProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  width?: "sm" | "md" | "lg" | "xl";
  children: React.ReactNode;
  footer?: React.ReactNode;
};

export function Drawer({ open, onClose, title, width = "md", children, footer }: DrawerProps) {
  const panelRef = React.useRef<HTMLDivElement>(null);
  useFocusTrap(panelRef, open);
  useScrollLock(open);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return ReactDOM.createPortal(
    <div className="drawer-backdrop" onMouseDown={onClose}>
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        className={`drawer drawer--${width}`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <header className="drawer__header">
          <h2 id="drawer-title">{title}</h2>
          <button type="button" aria-label="Close" onClick={onClose}>×</button>
        </header>
        <div className="drawer__body">{children}</div>
        {footer && <footer className="drawer__footer">{footer}</footer>}
      </div>
    </div>,
    document.getElementById("overlay-root")!,
  );
}
```

```css
.drawer-backdrop {
  position: fixed; inset: 0;
  background: color-mix(in srgb, black 40%, transparent);
  z-index: var(--z-overlay);
  display: flex; justify-content: flex-end;
}
.drawer {
  height: 100dvh;
  background: var(--color-surface, #fff);
  display: flex; flex-direction: column;
  box-shadow: -8px 0 24px color-mix(in srgb, black 12%, transparent);
  animation: drawer-slide-in 250ms ease-out;
}
.drawer--sm { width: var(--drawer-width-sm, 360px); }
.drawer--md { width: var(--drawer-width-md, 480px); }
.drawer--lg { width: var(--drawer-width-lg, 640px); }
.drawer--xl { width: var(--drawer-width-xl, 800px); }
.drawer__header { display: flex; justify-content: space-between; align-items: center; padding: var(--space-4, 16px); border-bottom: 1px solid var(--color-border); }
.drawer__body { flex: 1; overflow-y: auto; padding: var(--space-4, 16px); }
.drawer__footer { padding: var(--space-4, 16px); border-top: 1px solid var(--color-border); }

@keyframes drawer-slide-in { from { transform: translateX(100%); } to { transform: translateX(0); } }

@media (max-width: 640px) {
  .drawer-backdrop { align-items: flex-end; }
  .drawer { width: 100% !important; height: auto; max-height: 90dvh; border-radius: 12px 12px 0 0; }
  .drawer { animation: sheet-slide-up 280ms ease-out; }
}
@keyframes sheet-slide-up { from { transform: translateY(100%); } to { transform: translateY(0); } }

@media (prefers-reduced-motion: reduce) {
  .drawer { animation-duration: 20ms; }
}
```

### 11.2 Toast API Sketch

See [6.2](#62-toast-rules) for the `useToasts` hook. The render layer stays a thin,
`aria-live` region so screen readers get non-interrupting announcements:

```tsx
function ToastViewport({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: string) => void }) {
  return (
    <div
      className="toast-viewport"
      style={{ zIndex: "var(--z-toast)" }}
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((t) => (
        <div key={t.id} className="toast" role="status">
          <span>{t.message}</span>
          {t.action && (
            <button type="button" className="toast__action" onClick={t.action.onClick}>
              {t.action.label}
            </button>
          )}
          <button type="button" aria-label="Dismiss" className="toast__dismiss" onClick={() => onDismiss(t.id)}>
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
```

---

## 12. Overlay Coverage Checklist

- [ ] Surface chosen from [§1](#1-the-surface-decision-table) by attention/context need, not by convenience
- [ ] No two modals ever stack; nested decisions replace content within the same modal
- [ ] Escape, backdrop click, and the close button all produce the same result (or all trigger the same unsaved-changes guard)
- [ ] Modal has a pinned header/footer with only the body scrolling, capped at ~85vh
- [ ] Initial focus, focus trap, and focus return are implemented for every modal/drawer
- [ ] Scroll lock compensates for scrollbar width so no layout shift occurs
- [ ] Drawers used where context behind them matters; deep-linked if the content is addressable
- [ ] Tooltips are label-only, never interactive, wired to hover + focus + touch
- [ ] Popovers used instead of tooltips the moment content becomes interactive
- [ ] Dropdown menus use `menu`/`menuitem` semantics; value pickers use native `<select>` or a documented combobox
- [ ] Destructive menu items are visually separated (divider + danger color) from safe ones
- [ ] Feedback channel matches severity/persistence per [6.1](#61-decision-table-by-severity-and-persistence) — no action-required message is toast-only
- [ ] Toasts respect max-stack of 3, duration scaled to message length, always dismissible, undo included where relevant
- [ ] Long-running/async results also land in a durable notification center, not just a toast
- [ ] Confirmation dialogs reserved for genuinely irreversible actions; everything else uses undo
- [ ] Z-index values come from the token scale in [§7](#7-z-index-scale), never a raw literal
- [ ] Overlays are portaled past any ancestor with `overflow: hidden` or a stacking-context-creating property
- [ ] Motion durations and easing match [§9](#9-motion-per-surface); all respect `prefers-reduced-motion`
- [ ] Mobile substitutes full-screen sheet for modal and bottom sheet for drawer/menu, with a drag handle and safe-area padding

---

## References

- [../patterns/layout.md](../patterns/layout.md) — content regions overlays anchor to or replace
- [../patterns/interaction.md](../patterns/interaction.md) — base timing and easing values
- [../patterns/accessibility.md](../patterns/accessibility.md) — focus management, live regions, `aria-modal`
- [../patterns/responsive.md](../patterns/responsive.md) — breakpoints driving the mobile adaptations in [§10](#10-mobile-adaptations)
- [../design-tokens.md](../design-tokens.md) — z-index, spacing, and duration tokens
- [../typography.md](../typography.md) — type scale used in toast/banner/dialog copy
- [../eval/rubrics/rubrics.md](../../eval/rubrics/rubrics.md) — scoring overlay and feedback usage in a design review
- [./app-shell.md](./app-shell.md) — status bar and shell-level banners
- [./data-display.md](./data-display.md) — inline expand and row-level popovers in tables
- [./states.md](./states.md) — the state matrix and placement rules this file specializes for overlays
- [./dashboards.md](./dashboards.md) — widget-scoped overlays and drill-down drawers
- [./forms.md](./forms.md) — forms inside modals/drawers, unsaved-changes guards
- [./onboarding-and-settings.md](./onboarding-and-settings.md) — first-run tooltips and coach marks
- [./elegance-playbook.md](./elegance-playbook.md) — restraint in motion and overlay frequency
- [./keyboard-and-power-users.md](./keyboard-and-power-users.md) — keyboard dismissal and menu navigation
- [./component-api-design.md](./component-api-design.md) — designing the `Drawer`/`Toast`/`Popover` component contracts
- [./exemplars.md](./exemplars.md) — reference implementations of the surfaces above
- [./resources.md](./resources.md) — further reading on overlay and notification design

---

*Version: 0.1.0*
