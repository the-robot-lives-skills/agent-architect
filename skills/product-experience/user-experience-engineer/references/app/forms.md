# Form Design at Application Scale

> Every input the user will ever type into your app, and the layout, validation, and save model that keeps it honest.

## Table of Contents

- [1. Layout Systems](#1-layout-systems)
- [2. Labels, Required Marking & Help Text](#2-labels-required-marking--help-text)
- [3. Validation Strategy](#3-validation-strategy)
- [4. The Input-Type Catalog](#4-the-input-type-catalog)
- [5. Save Models](#5-save-models)
- [6. Unsaved-Changes Guards](#6-unsaved-changes-guards)
- [7. Wizard vs Long Page vs Progressive Disclosure](#7-wizard-vs-long-page-vs-progressive-disclosure)
- [8. Conditional & Dependent Fields](#8-conditional--dependent-fields)
- [9. Destructive Actions](#9-destructive-actions)
- [10. Bulk Edit](#10-bulk-edit)
- [11. Forms in Modals vs Drawers vs Pages](#11-forms-in-modals-vs-drawers-vs-pages)
- [12. Accessibility](#12-accessibility)
- [13. Mobile](#13-mobile)
- [14. Implementation](#14-implementation)
- [15. Form Coverage Checklist](#15-form-coverage-checklist)
- [References](#references)

---

## 1. Layout Systems

### 1.1 Single-Column Is the Default

**Default every form to a single column.** Reason: a single column has one reading
order, so eye movement and tab order are the same thing. A two-column layout forces
the eye to choose between "down" and "across," and studies of form completion time
consistently show single-column forms complete faster and with fewer field-skips,
because the next field is always directly below the cursor.

Two columns are acceptable only when:

- Fields are **genuinely paired** and the pairing is the point — City / State, First
  name / Last name, Width / Height. The visual adjacency reinforces the relationship;
  it is not there to save vertical space.
- The form is inside a **wide, data-dense surface** an expert fills repeatedly
  (a settings page, an admin record editor) where scanning speed for a returning
  user outweighs first-time completion friction.

Never split a **single logical field** across a visual column boundary (e.g., a long
address form where "Address line 2" ends up far from "Address line 1" because the
grid wrapped). Group with a fieldset before you grid.

### 1.2 Label Placement: Top vs Left

| | Top-aligned | Left-aligned |
|---|---|---|
| **Scan pattern** | One vertical line (label, then field, repeat) | Two columns to track (label column, field column) |
| **Completion speed** | Fastest — ~15-20% faster fill time in eye-tracking studies | Slower — the eye must jump horizontally per field |
| **Localization safety** | Labels reflow with translation length | Long translated labels (German, Finnish) break column alignment or force truncation |
| **Best for** | Almost everything: onboarding, settings, create/edit forms | Dense repeated-record editors where users already know every label (e.g., a 40-year finance app power user) |
| **Default here** | **Yes** | Only with explicit justification |

Never mix top and left placement within the same form. Pick one for the whole
surface.

### 1.3 Field Width Signals Expected Input

Size the input to the expected answer, not to a uniform grid column. A full-width
text input inviting a 2-character state code teaches the user nothing about what's
expected and looks broken once filled.

| Content | Width | Reason |
|---|---|---|
| ZIP / postal code | `8ch`–`10ch` | Matches max expected length |
| US state (text, not select) | `6ch` | Two letters plus padding |
| Phone number | `16ch` | Matches formatted length |
| Currency amount | `12ch`–`16ch` | Room for thousands + decimals, right-aligned |
| Year | `6ch` | Four digits |
| Person's full name | `100%` up to `40ch` max | Genuinely variable length |
| Email | `100%` up to `32ch` max | Variable, but don't stretch to 800px |
| Free-text description | `100%`, multi-row textarea | Signals "write more than one line" |
| Single-line title | `100%` up to `48ch` max | Signals "this is a short label, not an essay" |

A full-width input for a 5-character field is the single most common "this form
feels sloppy" complaint in usability review, even when users can't articulate why.

### 1.4 Fieldsets and Section Headers

Break any form past ~7 fields into named sections. Each section:

- Gets an `<h2>`/`<h3>` heading or a `<legend>` inside a `<fieldset>` — never a bolded
  `<div>`, which screen readers do not expose as a grouping.
- States its scope in 2-4 words: "Billing address," "Notification preferences," not
  "Section 2."
- Is independently collapsible only when the section is optional or rarely edited
  (e.g., "Advanced options"). Collapsing a required section hides required work.

### 1.5 Sticky Footer Actions

On any form taller than one viewport, pin Save/Cancel to a footer that stays visible
on scroll — `position: sticky; bottom: 0` inside the scroll container, with a top
border and a background matching the surface (not transparent, or scrolled content
shows through).

**Do:**
- Keep the sticky footer's Save button in the *same horizontal position* as it would
  occupy in a short form, so muscle memory transfers.
- Show a save-state indicator (see [§5](#5-save-models)) in or beside the sticky
  footer, not only at the top of the page where it scrolls out of view.

**Don't:**
- Don't sticky the footer on a form short enough to fit one viewport — it adds a
  visual seam for no benefit.
- Don't let the sticky footer's shadow/border overlap the last field enough to
  obscure its error message.

---

## 2. Labels, Required Marking & Help Text

### 2.1 Required vs Optional

**Mark whichever is the minority.** If most fields are required, mark the rare
optional ones with `(optional)` in muted text after the label — do not scatter
asterisks across 90% of the form. If most fields are optional, mark required fields
with a red asterisk plus a legend once at the top of the form ("* Required").

| Convention | Use when |
|---|---|
| `*` after label + top-of-form legend | Required is the minority |
| `(optional)` suffix, muted | Optional is the minority |
| No marking, "Required" stated in help text only on error | Very short forms (1-3 fields) where ambiguity is impossible |

Never use color alone (e.g., a red label) to indicate required — see
[../patterns/accessibility.md](../patterns/accessibility.md).

### 2.2 Help Text vs Placeholder

**Placeholders are not labels, and they are not help text.** A placeholder
disappears the instant the user types, so any instruction living only in a
placeholder is unavailable at the exact moment — mid-entry — when it's needed. It
also fails the "what was this field again" test after autofill or a slow return to
the tab, since placeholder text is frequently mistaken for pre-filled content
(grey text with insufficient contrast reads as disabled or filled).

| | Label | Placeholder | Help text |
|---|---|---|---|
| **Purpose** | Names the field | Shows an example *format* | Explains a non-obvious rule |
| **Persists while typing** | Yes | No — vanishes on first character | Yes |
| **Required** | Always | Never required; omit if there's nothing useful to show | Only when the rule isn't obvious from the label |
| **Example use** | "Card number" | `4242 4242 4242 4242` | "We only charge this on renewal, not today." |
| **Anti-pattern** | — | Using it as the label ("Enter your email") | Repeating the label ("Enter your email address") |

**Do:**
- Put format hints in help text below the field ("MM/DD/YYYY"), not only in the
  placeholder, so they survive into the filled state.
- Reserve placeholders for a genuine example value, italicized or in the muted
  placeholder color, never resembling real filled data.

**Don't:**
- Don't use a placeholder as the only accessible name for a field — always pair with
  a real `<label>`.
- Don't put validation rules only in a placeholder ("8+ characters") — put them in
  help text so they're visible during and after typing.

### 2.3 Error Summary for Long Forms

Any form with more than ~5 fields, or any form submitted via full page navigation,
needs an error summary at the top on failed submit:

```
┌───────────────────────────────────────────────┐
│  ⚠ 3 fields need attention                    │
│  • Email — Enter a valid email address         │
│  • Card number — This card number is invalid   │
│  • ZIP code — Required                         │
└───────────────────────────────────────────────┘
```

- Each line is a link (`<a href="#field-id">`) that moves focus to the field.
- The summary itself receives focus on submit failure (`tabIndex={-1}` +
  `.focus()`), and is announced via `role="alert"`.
- The summary is redundant with (not a replacement for) inline per-field errors —
  users scanning the page directly still need the inline message.

---

## 3. Validation Strategy

### 3.1 The Timing Rule

**Never validate on the first keystroke. Validate on blur. Once a field has shown an
error, revalidate on every subsequent change** so the error clears the moment it's
fixed.

| Moment | Behavior | Reason |
|---|---|---|
| First keystroke in a fresh field | No validation | The user hasn't finished forming an answer; flagging "invalid" on character 1 of an email reads as the form being hostile |
| Blur (field loses focus), never touched before | Validate now | The user has declared the value final |
| Any keystroke, field previously errored | Revalidate live | The user is actively fixing it — delayed feedback here feels laggy and untrustworthy |
| Form submit | Validate every field, focus first invalid | Catches fields the user never visited (autofill gaps, skipped required fields) |

```tsx
// Per-field validation state machine matching the timing rule above.
type FieldStatus = "pristine" | "touched-valid" | "touched-invalid";

function useValidatedField(initial: string, validate: (v: string) => string | null) {
  const [value, setValue] = React.useState(initial);
  const [status, setStatus] = React.useState<FieldStatus>("pristine");
  const [error, setError] = React.useState<string | null>(null);

  const onChange = (next: string) => {
    setValue(next);
    // Only live-revalidate once the field has already shown an error.
    if (status === "touched-invalid") {
      const err = validate(next);
      setError(err);
      setStatus(err ? "touched-invalid" : "touched-valid");
    }
  };

  const onBlur = () => {
    const err = validate(value);
    setError(err);
    setStatus(err ? "touched-invalid" : "touched-valid");
  };

  return { value, error, onChange, onBlur, status };
}
```

### 3.2 Mapping Server Errors Back to Fields

Server-side validation (uniqueness checks, business rules the client can't know)
arrives after submit and must land on the same field-level UI as client errors —
never as a generic banner alone.

- API error payloads should key errors by field name: `{ errors: { email: "..." } }`.
  Where the API can't do that (a single message covering multiple fields, e.g. "date
  range invalid"), attach it to the *first* field in the range and also show it in
  the error summary.
- If the server rejects a field the client considered valid (a race — someone else
  took the username), the field re-enters `touched-invalid` and the revalidate-live
  rule from [3.1](#31-the-timing-rule) applies from that point forward.
- Preserve all other field values exactly as submitted. Re-render the form from the
  submitted payload, not from a cleared initial state.

### 3.3 What "Invalid" Should Never Mean

**Don't:**
- Don't show a red border with no message — color alone is not an explanation and
  fails for colorblind users.
- Don't validate format before the user could plausibly have finished (e.g.,
  flagging an email invalid because it doesn't yet contain `@` while they're 4
  characters in, before blur).
- Don't re-run async validation (uniqueness checks) on every keystroke — debounce to
  400-500ms after the user stops typing, and only after blur for the first check.

---

## 4. The Input-Type Catalog

Choosing the right control is a bigger usability lever than styling any control
well. Reference: [../patterns/components.md](../patterns/components.md) for base
component APIs.

### 4.1 Text & Numeric

| Type | Control | Notes |
|---|---|---|
| Short text | `<input type="text">` | Width per [1.3](#13-field-width-signals-expected-input) |
| Long text | `<textarea>`, auto-growing to a max of ~10 rows then internal scroll | Never fixed 2-row textarea for a description field — it signals "brief" when the field wants paragraphs |
| Number (exact value) | `<input type="number">` or a plain text input with `inputmode="numeric"` and client parsing | Native number spinners are hard to click precisely; hide them (`appearance: textfield`) if the exact value matters more than increment/decrement |
| Number (adjustable in small steps) | Stepper: number input + `-`/`+` buttons | Quantity pickers, small adjustable settings (retry count, days) |
| Currency | Text input, `inputmode="decimal"`, formatted on blur (`$1,234.00`), raw on focus for editing | Never format live while typing — cursor jumps when commas are inserted mid-keystroke |
| Slider | Range input | Only when the *relative* position matters more than the *exact* number (volume, opacity, brightness) and the range is small and bounded |
| Slider vs number | — | If a user would ever want to type an exact value (a budget, a threshold), give them a number field, optionally paired with a slider — never a slider alone for a value that has business meaning |

### 4.2 Date & Time

| Type | Control | Timezone rule |
|---|---|---|
| Date only (birthday, deadline with no time component) | Date picker, no time | Store and display as a calendar date, not an instant — a birthday must never shift a day due to timezone conversion |
| Date + time | Date-time picker | Always label which timezone is shown ("3:00 PM PST"); default to the viewer's local timezone, not the server's or the record creator's |
| Date range | Two linked date fields or a single range picker | Disable/grey invalid end dates before start is chosen; show duration inline ("14 days") as confirmation |
| Duration (not a point in time) | Structured input: separate number + unit (`[ 3 ] [ days ▾ ]`), not a single free-text field | Free text ("3d", "3 days", "72h") forces error-prone parsing; structured input can't be ambiguous |
| Recurring schedule | Dedicated recurrence builder, not a text field | "Every 2 weeks on Tuesday" needs structured fields (interval, unit, weekday) — never ask for a cron string from a non-technical user |

Timezone rule of thumb: **store in UTC, display in viewer-local, always show which
zone is displayed** when the value could be read by someone in another zone (a
meeting time, an SLA deadline). Never display a naive time with no zone indicator
in any multi-timezone product.

### 4.3 Choice: Select vs Combobox vs Autocomplete vs Multiselect vs Tag Input

| Control | Use when | Avoid when |
|---|---|---|
| **Radio group** | 2-5 mutually exclusive options, all worth showing at once | More than ~5 options — radios then dominate vertical space for a low-frequency decision |
| **Select (native)** | 6+ mutually exclusive options, values are known and short, no search needed | The list exceeds ~15 items (scanning a native dropdown that long is slow) or options need rich content (avatars, descriptions) |
| **Combobox (searchable select)** | 15+ options, or option labels are long/similar enough that scanning is slow | A short, stable, well-known list — the search affordance is a hoop with no payoff |
| **Autocomplete (typeahead against a remote source)** | The option set is large, dynamic, or unbounded (addresses, users, products) | The full set is small and static — fetch overhead buys nothing |
| **Multiselect** | User picks several from a bounded, visible set (tags on a fixed taxonomy, days of week) | The set is unbounded or user-generated — use tag input instead |
| **Tag input (free-entry chips)** | User-generated, open-vocabulary values (email recipients, custom labels) | The values must come from a controlled vocabulary — use multiselect so invalid values can't be typed |

### 4.4 Radio-vs-Select Threshold

The crossover is **5 options**. Below 5: radios (all options visible, one click to
choose, no extra interaction to open a list). At 5 and above: a select or combobox,
because radios start competing with surrounding fields for vertical space and the
marginal value of "seeing everything at once" drops once the user has to scroll
anyway.

Exception: if every option needs a description or icon regardless of count, use a
card-style radio group instead of cramming into a native select, which can't render
rich content.

### 4.5 Checkbox vs Toggle

This is a **semantics** distinction, not a styling one.

| | Checkbox | Toggle (switch) |
|---|---|---|
| **Effect** | **Staged** — takes effect on form submit/Save | **Immediate** — takes effect the instant it's flipped |
| **Typical use** | "I agree to the terms," selecting rows, options inside a form that has its own Save | Settings pages: "Email notifications," "Dark mode," "Maintenance mode" |
| **Undo mechanic** | Just don't submit / cancel the form | Flip it back, or provide inline undo on the toggle itself |
| **Never use for** | An immediate system effect (using a checkbox for "Enable API access" that fires on click is a lie about staging) | A choice among form fields that only takes effect on Save (a toggle that fires immediately while the rest of the form waits for Save is inconsistent) |

If a screen mixes staged and immediate controls, visually separate them (a "Danger
zone" or "Live settings" section) so the user isn't guessing which controls need a
Save click.

### 4.6 File / Drag-Drop Upload

```
┌───────────────────────────────────────────────┐
│                                               │
│              ⬆  Drop files here               │  Dashed border, changes
│           or click to browse                  │  to solid + tinted bg
│                                               │  on drag-over
│      PNG, JPG up to 10MB                      │  Constraints stated up front
│                                               │
└───────────────────────────────────────────────┘

invoice.pdf              ▓▓▓▓▓▓▓▓░░  74%    [×]   In progress
receipt.jpg               ✓ Uploaded          [×]   Success
bad-file.exe              ⚠ File type not allowed  [Retry] [×]   Failure
```

**Do:**
- State size/type constraints in the dropzone *before* the user picks a file, not
  only as a rejection message after.
- Show per-file progress, not one aggregate bar, when uploading multiple files —
  users need to know which file is stuck.
- Let a failed upload be retried or removed without restarting the whole batch.
- Support both drag-drop and a real `<input type="file">` click target — drag-drop
  alone excludes keyboard and many mobile flows.

**Don't:**
- Don't block form submission on uploads that are still in progress without saying
  so — disable Submit with a visible reason ("1 file still uploading").
- Don't silently drop a file that failed validation; show it in the list with its
  specific failure reason.

### 4.7 Code / JSON Editors

Use a real code-editing component (line numbers, syntax highlighting, bracket
matching — e.g. CodeMirror/Monaco), never a plain `<textarea>`, for any field where
the user edits JSON, YAML, a config block, or a script. Validate syntax inline (red
squiggle / gutter marker) rather than only on save, and never reformat the user's
whitespace without an explicit "Format" action they trigger.

### 4.8 Shortcut Capture

A field that records a keyboard shortcut (e.g., in a settings page) should:

- Capture the actual keydown combination live, showing the keys as they're pressed
  (`⌘` `⇧` `K`), not ask the user to type text.
- Reject combinations that collide with browser or OS-reserved shortcuts, with an
  inline explanation, at capture time — not after save.
- Show the currently bound combination as the field's resting value, editable via a
  "Record new shortcut" action rather than being always in capture mode.

---

## 5. Save Models

Pick one save model per surface and apply it consistently — mixing autosave and
explicit-save fields on the same screen is the most common cause of "did that
save?" support tickets.

| Model | How it works | Best for | Risk |
|---|---|---|---|
| **Explicit save, dirty tracking** | Changes buffer locally; Save button enabled only when dirty; Cancel discards | Multi-field forms with cross-field validation, anything the user should review before committing (settings, records with side effects) | User navigates away and loses work if the unsaved-changes guard fails |
| **Autosave with saved-indicator** | Each change persists on blur or after a short debounce; a status label shows state | Long-form content (docs, notes), low-stakes single-purpose fields, anything the user edits in short bursts across sessions | A visible, low-confidence indicator ("Saving…" stuck) erodes trust fast — the indicator's correctness matters as much as the autosave itself |
| **Inline click-to-edit** | Field displays as static text; click turns it into an input; blur or Enter commits, Escape cancels | Single-field edits inside a larger read view (a title, a due date on a card) | Easy to fat-finger a commit; needs Escape-to-cancel and a clear edit-mode affordance |
| **Optimistic + undo** | Change applies immediately to UI and server; a brief undo affordance appears instead of a confirm step | Reversible, low-risk, high-frequency edits (toggle, reorder, rename) — same criteria as [states.md §4.1](./states.md#41-when-it-is-safe) | Wrong choice for anything irreversible or costly to redo |

### 5.1 Saved-Indicator Semantics

An autosave indicator has exactly four states, and skipping one is how "Saving..."
gets stuck forever in a support screenshot:

| State | Copy | Trigger |
|---|---|---|
| Idle / clean | "" (nothing shown), or "Saved" in muted text once settled | No pending change |
| Saving | "Saving…" with a small spinner | Request in flight |
| Saved | "Saved" for ~2s, then fades to idle | Request succeeded |
| Failed | "Couldn't save — Retry" in the error color, persistent (no auto-fade) | Request failed — this state must never auto-dismiss |

```tsx
// Save-state hook: debounced autosave with the four-state indicator above.
type SaveState = "idle" | "saving" | "saved" | "error";

function useAutosave<T>(value: T, save: (v: T) => Promise<void>, debounceMs = 800) {
  const [state, setState] = React.useState<SaveState>("idle");
  const timer = React.useRef<ReturnType<typeof setTimeout>>();

  React.useEffect(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      setState("saving");
      try {
        await save(value);
        setState("saved");
        setTimeout(() => setState((s) => (s === "saved" ? "idle" : s)), 2000);
      } catch {
        setState("error"); // Persists until retried — never auto-clears.
      }
    }, debounceMs);
    return () => clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return state;
}
```

---

## 6. Unsaved-Changes Guards

Three layers, all required together — any one alone leaves a hole:

1. **`beforeunload`** — catches tab close, refresh, and navigating to a different
   origin. Browsers show their own generic copy; you cannot customize the message
   text, only trigger it.
2. **Router / in-app navigation guard** — catches clicking another nav item, a
   back-button press handled by the client router, or a tab switch inside the app.
   This is the one place you *can* show custom copy, via an in-app dialog.
3. **The dialog itself** — must offer a real choice, not just an acknowledgment.

```
┌───────────────────────────────────────────────┐
│  Discard unsaved changes?                     │
│                                               │
│  You have unsaved changes to this invoice.    │
│  They’ll be lost if you leave this page.      │
│                                               │
│           [ Keep editing ]   [ Discard ]      │
└───────────────────────────────────────────────┘
```

- Default focus on **Keep editing** (the non-destructive path) — see the confirm-copy
  table in [9.1](#91-confirm-dialog-copy-formula) for why the safe option gets
  default focus.
- Name the object ("this invoice"), not "this page" or "your changes."
- Never say "Are you sure?" alone — state the consequence.

**Do:**
- Arm the guard the instant the form becomes dirty; disarm it immediately after a
  successful save.
- Also guard a **modal/drawer close** (backdrop click, Escape, X button) the same
  way — see [overlays.md §2](./overlays.md#2-modal-rules).

**Don't:**
- Don't rely on `beforeunload` alone — it does nothing for in-app router
  navigation, which is how most users actually leave a form.
- Don't show the guard for a form with no changes — check dirty state, not just
  "form was opened."

---

## 7. Wizard vs Long Page vs Progressive Disclosure

| | Multi-step wizard | Single long page | Progressive disclosure |
|---|---|---|---|
| **Use when** | Steps are logically sequential and later steps depend on earlier answers (checkout: shipping → payment → review) | All fields are independent and a power user benefits from seeing/editing everything at once (a settings page, a record editor) | Most users only need the common fields; a minority need advanced ones (advanced search, expert settings) |
| **Avoid when** | Fields have no real sequence — forcing steps then just adds clicks | The form exceeds ~15-20 fields with no grouping — becomes a wall | The "hidden" fields are actually required for a large fraction of users — then it's just an extra click for everyone |
| **Step indicator** | Show step number + total + labels ("Step 2 of 3: Payment"), and mark completed steps as revisitable | N/A — use section headers + a sticky in-page nav for very long single pages | N/A |
| **Back / out-of-order** | Allow Back always; allow jumping to a completed step from the indicator; block jumping *forward* past unvalidated steps | N/A | The disclosed section stays expanded once opened, even after navigating within the page |
| **Partial progress** | Persist after every step (server-side draft or local storage), so refresh/crash doesn't lose steps 1-2 when the user is on step 3 | Persist via the save model in [§5](#5-save-models) | Persist expand/collapse state per user if the section is opened often (e.g., "Advanced" defaults open next time) |

### 7.1 Step Indicator Rules

- Number steps and label them ("1. Account" not just "1") — a bare number gives no
  sense of what's ahead.
- Completed steps are clickable; the current step is visually distinct (filled,
  not just bold); future steps are visible but muted, never hidden — hiding step 3's
  existence hides how much work remains.
- Show a **progress fraction** somewhere persistent ("Step 2 of 4") in addition to
  the visual indicator, for screen-reader users and for scanning speed.

---

## 8. Conditional & Dependent Fields

- Reveal a dependent field **immediately** on the trigger's change, with a brief
  (150-200ms) height transition — not with a page reload or a Next-step gate.
- Never let a hidden field's stale value silently submit. Clear or ignore the value
  of a field the moment its trigger makes it inapplicable (e.g., "Other, please
  specify" text clears if the user switches the radio away from "Other").
- Keep validation for a hidden field disabled while hidden — don't block submit on a
  field the user can't see.
- For chains longer than two levels (country → state → city), disable rather than
  hide the downstream field until its prerequisite is chosen, so the field's
  existence signals what's coming next.

```tsx
// Conditional field clears its own stale value when its trigger no longer applies.
function ReasonField({ category, value, onChange }: {
  category: string; value: string; onChange: (v: string) => void;
}) {
  React.useEffect(() => {
    if (category !== "other" && value !== "") onChange("");
  }, [category]); // eslint-disable-line react-hooks/exhaustive-deps

  if (category !== "other") return null;
  return (
    <Field label="Please specify" htmlFor="reason">
      <input id="reason" value={value} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}
```

---

## 9. Destructive Actions

### 9.1 Confirm-Dialog Copy Formula

`[Verb the object] "[object name]"? [One-sentence irreversible consequence].`

| Action | Reversible within a window? | Pattern | Example copy |
|---|---|---|---|
| Delete a comment | Yes (undo toast) | **No confirm dialog** — do it + undo, per [states.md §4.3](./states.md#43-undo-window-instead-of-confirm) | — |
| Archive a record | Yes, from an Archived view | No confirm dialog; toast with "Undo" | — |
| Delete a record (soft-delete, recoverable 30 days) | Yes, but not obviously to the user | Confirm dialog, standard copy | "Delete **Q3 Forecast**? You can restore it from Trash for 30 days." |
| Delete an account / workspace | No | Confirm dialog **+ type-to-confirm** | "This permanently deletes **Acme Corp** and all its data. Type the workspace name to confirm." |
| Remove a team member | No (they lose access now) | Confirm dialog, names the consequence | "Remove **Dana Okafor** from this project? She'll lose access immediately." |
| Revoke an API key | No (anything using it breaks now) | Confirm dialog, names blast radius if known | "Revoke **prod-key-3**? Any integration using this key will stop working immediately." |

Rules for the dialog itself:
- **Name the object** by its real title/name, not "this item."
- **State the consequence**, not just the action — "permanently," "immediately,"
  "cannot be undone" do real work; omitting them is how users get surprised.
- The **destructive button is never the default-focused element** — default focus
  goes to Cancel, so a reflexive Enter-press doesn't destroy something.
- The destructive button uses the danger color and a verb, not "OK" — "Delete," not
  "Confirm."

### 9.2 Type-to-Confirm

Reserve for **irreversible, high-blast-radius** operations only (account deletion,
production data wipe, revoking org-wide access). Require typing the resource's exact
name or the literal word "DELETE" — not a checkbox, which can be dismissed reflexively
the same way a confirm button can.

```tsx
function TypeToConfirmDialog({ resourceName, onConfirm, onCancel }: {
  resourceName: string; onConfirm: () => void; onCancel: () => void;
}) {
  const [input, setInput] = React.useState("");
  const matches = input === resourceName;
  return (
    <Dialog onCancel={onCancel} initialFocusRef="cancel">
      <p>
        This permanently deletes <strong>{resourceName}</strong> and everything in
        it. This cannot be undone.
      </p>
      <Field label={`Type "${resourceName}" to confirm`} htmlFor="confirm-input">
        <input id="confirm-input" value={input} onChange={(e) => setInput(e.target.value)} />
      </Field>
      <div className="dialog__actions">
        <button type="button" onClick={onCancel} data-autofocus>Cancel</button>
        <button type="button" className="btn--danger" disabled={!matches} onClick={onConfirm}>
          Delete
        </button>
      </div>
    </Dialog>
  );
}
```

### 9.3 Prefer an Undo Window Over a Confirm Dialog

Restated from [states.md §4.3](./states.md#43-undo-window-instead-of-confirm): a
confirm dialog taxes every deletion to catch the rare mistake, and repeated exposure
trains users to click through it without reading. Whenever the action is reversible
within a reasonable window (soft-delete, archive, unsend), skip the dialog entirely
and give a 5-10s undo affordance in a toast instead. Reserve confirm dialogs — and
type-to-confirm — for the subset of actions in [9.1](#91-confirm-dialog-copy-formula)
that are truly not recoverable.

---

## 10. Bulk Edit

- Selecting rows surfaces a contextual toolbar (not a modal) showing the count:
  "12 selected" plus the available bulk actions.
- Any bulk action that is destructive or hard to reverse (bulk delete, bulk
  permission change) gets the confirm-dialog treatment from [9.1](#91-confirm-dialog-copy-formula),
  and the dialog **must state the count and be specific if the set is heterogeneous**:
  "Delete 12 invoices? 3 are already paid and will be removed from your records."
- Bulk *field* edits (e.g., "set status to Closed for 40 selected rows") should
  preview the affected count before committing and report a per-item result if any
  row fails ("38 updated, 2 failed — view errors"), matching the batch-reporting
  pattern in [states.md §8](./states.md#8-long-running-work).
- Never silently apply a bulk edit to rows outside the current filter/selection —
  if "select all" was capped by pagination, say the actual number that will be
  affected before it happens.

---

## 11. Forms in Modals vs Drawers vs Pages

| Context | Use when | Field-count guidance |
|---|---|---|
| **Modal** | A short, focused edit that doesn't need its own URL and interrupting the current view is appropriate (confirm a single value, quick create) | Up to ~5-6 fields; beyond that, a modal's internal scroll starts fighting the backdrop dismiss |
| **Drawer / side panel** | A medium-length edit related to a record the user wants to keep visible behind it (editing one row of a list without losing list context) | Up to ~15-20 fields, sectioned |
| **Full page** | A long or multi-section form, or one that benefits from a real URL (deep-linkable, bookmarkable, shareable in an email) | No practical ceiling — use [§7](#7-wizard-vs-long-page-vs-progressive-disclosure) to structure it |

See [overlays.md §1](./overlays.md#1-the-surface-decision-table) for the general
surface-choice table this specializes.

---

## 12. Accessibility

| Requirement | How |
|---|---|
| Label association | Every input has a `<label for>` matching its `id`, or wraps the input — never a placeholder-only or `aria-label`-only label for a visible field |
| Help text association | `aria-describedby` pointing at the help text's id; if both help text and an error are present, `aria-describedby` lists both ids |
| Invalid state | `aria-invalid="true"` on the input while it holds an error; removed once resolved |
| Grouped inputs | Radio groups and related checkboxes wrapped in `<fieldset>` with a `<legend>` — the legend is the group's accessible name |
| Focus on submit failure | Move focus to the error summary heading, or to the first invalid field if there's no summary |
| Error announcement | The error summary uses `role="alert"`; per-field errors are announced via their `aria-describedby` link when the field receives focus, not proactively (avoid double-announcing) |
| Required indicator | Convey via `aria-required="true"` in addition to any visual asterisk, and mention "required" in the accessible name or description — not visual-only |

```tsx
// Field primitive wiring label, help text, and error through aria-describedby.
type FieldProps = {
  id: string;
  label: string;
  required?: boolean;
  help?: string;
  error?: string | null;
  children: React.ReactElement; // the input, cloned with aria attrs below
};

export function Field({ id, label, required, help, error, children }: FieldProps) {
  const helpId = help ? `${id}-help` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [helpId, errorId].filter(Boolean).join(" ") || undefined;

  const input = React.cloneElement(children, {
    id,
    "aria-describedby": describedBy,
    "aria-invalid": error ? "true" : undefined,
    "aria-required": required ? "true" : undefined,
  });

  return (
    <div className={`field ${error ? "field--invalid" : ""}`}>
      <label htmlFor={id} className="field__label">
        {label}
        {required ? (
          <span aria-hidden="true" className="field__required">*</span>
        ) : (
          <span className="field__optional"> (optional)</span>
        )}
      </label>
      {input}
      {help && <p id={helpId} className="field__help">{help}</p>}
      {error && (
        <p id={errorId} role="alert" className="field__error">{error}</p>
      )}
    </div>
  );
}
```

```css
.field { display: flex; flex-direction: column; gap: var(--space-1, 4px); margin-bottom: var(--space-4, 16px); }
.field__label { font-size: var(--font-size-sm, 13px); font-weight: 600; }
.field__required { color: var(--color-danger, #c0342c); margin-left: 2px; }
.field__optional { color: var(--color-text-muted); font-weight: 400; }
.field__help { font-size: 12px; color: var(--color-text-muted); margin: 0; }
.field__error { font-size: 12px; color: var(--color-danger, #c0342c); margin: 0; }
.field--invalid input, .field--invalid select, .field--invalid textarea {
  border-color: var(--color-danger, #c0342c);
}
```

---

## 13. Mobile

| Rule | Value | Reason |
|---|---|---|
| Font size on any text input | **16px minimum** | Below 16px, iOS Safari auto-zooms the viewport on focus, which then requires the user to manually zoom back out — every time |
| `inputmode` set per field | `numeric` (integers), `decimal` (currency/measurements), `email`, `tel`, `url` as appropriate | Brings up the matching software keyboard instead of the full QWERTY, cutting error rate and entry time |
| `autocomplete` attributes | `name`, `email`, `tel`, `street-address`, `cc-number`, etc. per the HTML spec | Enables OS-level autofill, which is faster and more accurate than manual entry on mobile |
| Touch target height | **44px minimum** | Below this, mis-taps on adjacent fields/buttons rise sharply |
| Sticky footer actions | Respect the safe-area inset (`env(safe-area-inset-bottom)`) | Otherwise Save sits under a home indicator or gesture bar |
| Date/time pickers | Prefer the native picker (`<input type="date">`) on mobile over a custom JS calendar | Native pickers match the OS the user already knows and avoid a janky custom-scroll implementation on small viewports |

---

## 14. Implementation

Covered inline throughout: the `Field` primitive in [§12](#12-accessibility), the
`useValidatedField` hook in [3.1](#31-the-timing-rule), the `useAutosave` hook in
[5.1](#51-saved-indicator-semantics), and the type-to-confirm dialog in
[9.2](#92-type-to-confirm). Compose them rather than rebuilding per form — every net-new
form should reach for these first.

---

## 15. Form Coverage Checklist

- [ ] Layout is single-column unless a two-column pairing or dense expert grid is justified
- [ ] Field widths signal expected input length, not a uniform grid
- [ ] Forms over ~7 fields are broken into labeled `<fieldset>`/heading sections
- [ ] Long forms have a sticky footer for Save/Cancel
- [ ] Required/optional marking follows the minority rule, never color-only
- [ ] No placeholder is used as a label or as the only source of a validation rule
- [ ] Help text below the field states format/rules that survive typing
- [ ] Validation never fires on the first keystroke; blur validates; errored fields revalidate live
- [ ] Server errors map to the specific field(s), preserving all other submitted values
- [ ] Forms over ~5 fields have a focus-managed, linked error summary on submit failure
- [ ] Each input type matches its catalog entry in [§4](#4-the-input-type-catalog) (radio-vs-select at the 5-option threshold, toggle only for immediate effects, etc.)
- [ ] One save model per surface, applied consistently, with the four-state indicator if autosaving
- [ ] Unsaved-changes guard covers `beforeunload`, router navigation, and modal/drawer close, all with a real Keep-editing/Discard choice
- [ ] Wizard steps show number + label, allow Back, and persist partial progress
- [ ] Conditional fields clear stale values when hidden and skip validation while hidden
- [ ] Destructive actions use the copy formula, name the object, state the consequence, default-focus Cancel
- [ ] Irreversible operations use type-to-confirm; everything reversible uses undo instead of a dialog
- [ ] Bulk actions show the affected count and report per-item failures
- [ ] Every label has a real `<label for>`; every help/error is wired via `aria-describedby`; first invalid field gets focus on submit
- [ ] All text inputs are 16px+ with correct `inputmode` and `autocomplete` on mobile

---

## References

- [../patterns/layout.md](../patterns/layout.md) — grid systems, spacing scale for field layout
- [../patterns/components.md](../patterns/components.md) — base input, select, and button component APIs
- [../patterns/interaction.md](../patterns/interaction.md) — timing values for validation feedback and transitions
- [../patterns/responsive.md](../patterns/responsive.md) — form layout at small widths
- [../patterns/accessibility.md](../patterns/accessibility.md) — label association, focus management, live regions
- [../design-tokens.md](../design-tokens.md) — spacing, color, and radius tokens used above
- [../typography.md](../typography.md) — label/help/error type scale
- [../eval/rubrics/rubrics.md](../../eval/rubrics/rubrics.md) — scoring form usability in a design review
- [./app-shell.md](./app-shell.md) — surfaces that host full-page forms
- [./data-display.md](./data-display.md) — inline click-to-edit inside tables
- [./states.md](./states.md) — saving, error, and stale-data states referenced throughout
- [./dashboards.md](./dashboards.md) — bulk actions on filtered widget data
- [./onboarding-and-settings.md](./onboarding-and-settings.md) — first-run forms and settings-page save models
- [./elegance-playbook.md](./elegance-playbook.md) — restraint in form chrome and density
- [./overlays.md](./overlays.md) — modal/drawer forms, unsaved-changes dialogs
- [./keyboard-and-power-users.md](./keyboard-and-power-users.md) — shortcut capture, keyboard-only form completion
- [./component-api-design.md](./component-api-design.md) — designing the `Field`/`Form` component contracts
- [./exemplars.md](./exemplars.md) — reference implementations of the forms above
- [./resources.md](./resources.md) — further reading on form usability research

---

*Version: 0.1.0*
