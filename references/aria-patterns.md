# ARIA Pattern Library

Battle-tested patterns following the WAI-ARIA Authoring Practices. Each pattern includes required HTML structure, ARIA attributes, and keyboard interactions.

**Golden rule:** Check for a native HTML element first. If one exists that does the job, use it. ARIA is for when HTML can't express the semantics.

---

## Modal / Dialog

### When to Use

A modal overlays the page, blocking interaction with content behind it until dismissed.

### HTML Structure

```html
<div role="dialog" aria-modal="true" aria-labelledby="dialog-title">
  <h2 id="dialog-title">Confirm Deletion</h2>
  <p id="dialog-desc">This action cannot be undone.</p>
  <button type="button">Cancel</button>
  <button type="button">Delete</button>
</div>
```

### ARIA Attributes

| Attribute | Value | Purpose |
|-----------|-------|---------|
| `role` | `dialog` | Announces as a dialog to AT |
| `aria-modal` | `true` | Tells AT that underlying content is inert |
| `aria-labelledby` | ID of title element | Provides accessible name |
| `aria-describedby` | ID of desc element (optional) | Provides description |

### Keyboard Map

| Key | Action |
|-----|--------|
| `Tab` | Move focus to next focusable element inside dialog |
| `Shift+Tab` | Move focus to previous focusable element inside dialog |
| `Escape` | Close dialog, return focus to trigger element |

### Focus Management

1. On open: move focus to the dialog's primary heading or first interactive element
2. While open: trap focus within the dialog (Tab cycles, doesn't escape to background)
3. On close: restore focus to the element that opened the dialog

### Implementation Notes

```javascript
// Focus trap (simplified: naive first/last wrap that skips disabled/hidden
// elements and shadow DOM — use a maintained focus-trap util in production)
function trapFocus(container, event) {
  if (event.key !== 'Tab') return;
  const focusable = container.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}
```

---

## Disclosure / Accordion

### When to Use

Show/hide content sections. Use native `<details>`/`<summary>` when possible — it handles this pattern without JavaScript.

### Native (Preferred)

```html
<details>
  <summary>Section Title</summary>
  <div>Section content...</div>
</details>
```

### ARIA-Enhanced (when custom styling/animation is needed)

```html
<button aria-expanded="false" aria-controls="section-1" id="trigger-1">
  Section Title
</button>
<div id="section-1" role="region" aria-labelledby="trigger-1" hidden>
  Section content...
</div>
```

### Keyboard Map

| Key | Action |
|-----|--------|
| `Tab` | Move to trigger |
| `Enter` / `Space` | Toggle expand/collapse |

### State Binding

- `aria-expanded="true"` when open, `false` when collapsed
- Toggle `hidden` attribute on the content div (or use CSS)

---

## Tablist / Tabs

### HTML Structure

```html
<div class="tabs">
  <div role="tablist" aria-label="Account Settings">
    <button role="tab" id="tab-1" aria-selected="true" aria-controls="panel-1">Profile</button>
    <button role="tab" id="tab-2" aria-selected="false" aria-controls="panel-2" tabindex="-1">Security</button>
    <button role="tab" id="tab-3" aria-selected="false" aria-controls="panel-3" tabindex="-1">Billing</button>
  </div>
  <div role="tabpanel" id="panel-1" aria-labelledby="tab-1" tabindex="0">
    Profile settings...
  </div>
  <div role="tabpanel" id="panel-2" aria-labelledby="tab-2" tabindex="0" hidden>
    Security settings...
  </div>
  <div role="tabpanel" id="panel-3" aria-labelledby="tab-3" tabindex="0" hidden>
    Billing settings...
  </div>
</div>
```

### ARIA Attributes

| Element | Attribute | Value | Notes |
|---------|-----------|-------|-------|
| Tab button | `role` | `tab` | |
| Tab button | `aria-selected` | `true`/`false` | Only active tab is `true` |
| Tab button | `aria-controls` | panel ID | Links tab to its panel |
| Tab button | `tabindex` | `0` (active) / `-1` (inactive) | Only active tab in tab order |
| Tablist | `aria-label` | descriptive name | Needed if purpose isn't obvious |
| Panel | `role` | `tabpanel` | |
| Panel | `aria-labelledby` | tab ID | Links panel to its tab |
| Panel | `tabindex` | `0` | Panel is focusable when its tab is active |

### Keyboard Map

| Key | Action |
|-----|--------|
| `Tab` | Move focus into active panel (from tablist) |
| `Arrow Right` | Move focus to next tab (wrap to first) |
| `Arrow Left` | Move focus to previous tab (wrap to last) |
| `Home` | Move focus to first tab |
| `End` | Move focus to last tab |
| `Enter` / `Space` | Activate focused tab (if not auto-activated on focus) |

### Activation Model

Two acceptable models:
- **Auto-activation**: Panel switches when tab receives focus (simpler, common)
- **Manual activation**: Tab selected via Enter/Space, Arrow keys move focus without activating (better for panels with heavy content)

Document which model you use.

---

## Menu / Menubar

### When to Use

Hierarchical command menus (application menus, context menus). NOT for site navigation — use `<nav>` with links for that.

### HTML Structure

```html
<div role="menubar">
  <button role="menuitem" aria-haspopup="true" aria-expanded="false" id="menu-file">File</button>
  <ul role="menu" aria-labelledby="menu-file">
    <li><button role="menuitem">New</button></li>
    <li><button role="menuitem">Open…</button></li>
    <li role="separator"></li>
    <li><button role="menuitem" aria-disabled="true">Save</button></li>
  </ul>
</div>
```

### Keyboard Map (Menubar)

| Key | Action |
|-----|--------|
| `Arrow Right`/`Left` | Move between top-level menu buttons |
| `Arrow Down` | Open submenu / move to first item |
| `Enter`/`Space` | Open submenu or activate item |
| `Escape` | Close menu, return to parent button |
| `Arrow Up`/`Down` | Move within open menu |
| `Home`/`End` | First/last item in menu |

---

## Combobox / Autocomplete

### When to Use

Text input with a dropdown of suggested values.

### HTML Structure

```html
<div class="combobox">
  <label id="cb-label" for="cb-input">Country</label>
  <input
    type="text"
    id="cb-input"
    role="combobox"
    aria-expanded="false"
    aria-controls="cb-listbox"
    aria-autocomplete="list"
    aria-activedescendant=""
    aria-labelledby="cb-label"
  />
  <ul role="listbox" id="cb-listbox" aria-label="Country options" hidden>
    <li role="option" id="opt-1">United States</li>
    <li role="option" id="opt-2">Canada</li>
  </ul>
</div>
```

### ARIA Attributes

| Attribute | Value | Purpose |
|-----------|-------|---------|
| `role="combobox"` on input | — | Identifies as combobox |
| `aria-expanded` | `true`/`false` | Whether dropdown is open |
| `aria-controls` | listbox ID | Links input to dropdown |
| `aria-autocomplete` | `list`/`both`/`inline` | Type of suggestion behavior |
| `aria-activedescendant` | option ID | Which option is highlighted (manages virtual focus) |
| `role="option"` on items | — | Each suggestion |
| `aria-selected` | `true`/`false` | On highlighted option |

### Keyboard Map

| Key | Action |
|-----|--------|
| `Arrow Down` | Open dropdown / move highlight to next option |
| `Arrow Up` | Move highlight to previous option |
| `Enter` | Select highlighted option, close dropdown |
| `Escape` | Close dropdown, clear input (or restore original) |
| `Home`/`End` | First/last option |
| Type | Filter options, auto-highlight first match |

---

## Listbox / Custom Select

### When to Use

Selecting from a list of options. Prefer native `<select>` — it's fully accessible by default. Use ARIA listbox only when you need custom styling, multi-select, or rich option content.

### HTML Structure

```html
<div class="listbox-container">
  <span id="lb-label">Choose a fruit</span>
  <div role="listbox" aria-labelledby="lb-label" tabindex="0" aria-activedescendant="opt-1">
    <div role="option" id="opt-1" aria-selected="true">Apple</div>
    <div role="option" id="opt-2" aria-selected="false">Banana</div>
    <div role="option" id="opt-3" aria-selected="false">Cherry</div>
  </div>
</div>
```

### Keyboard Map

| Key | Action |
|-----|--------|
| `Arrow Up`/`Down` | Move highlight |
| `Home`/`End` | First/last option |
| `Enter` (single-select) | No-op (selection follows focus) |
| `Space` (multi-select) | Toggle selection on focused option |
| `Shift+Arrow` (multi) | Extend selection |

---

## Tooltip

### When to Use

Additional information for a control. A tooltip is NOT a replacement for a visible label.

### HTML Structure

```html
<button aria-describedby="tt-1" type="button">
  Delete
</button>
<span role="tooltip" id="tt-1">
  Permanently removes this item
</span>
```

### Rules

- Tooltip appears on focus and hover (not on tap — mobile can't hover)
- Tooltip must be dismissable (Escape or moving focus/pointer away)
- Use `aria-describedby`, NOT `aria-label`, so the tooltip text is supplementary
- For more complex help, use a disclosure pattern instead

---

## Live Region (Status Messages)

### When to Use

Announce dynamic content changes: form validation, search results loading, toast notifications, async errors.

### Patterns

```html
<!-- Polite: announces when AT is idle (default for most status messages) -->
<div role="status" aria-live="polite">
  3 results found.
</div>

<!-- Assertive: interrupts immediately (errors, alerts) -->
<div role="alert">
  Your session has expired. Please log in again.
</div>

<!-- For dynamically populated regions, pre-declare the live region -->
<div aria-live="polite" class="sr-only" id="announcer"></div>
<!-- Then update via JS: document.getElementById('announcer').textContent = 'Saved'; -->
```

### aria-live Values

| Value | When to Use |
|-------|-------------|
| `polite` | Non-critical updates. AT announces when it pauses. Search results, counts, success messages. |
| `assertive` | Important updates. AT interrupts current speech. Errors that need user action. Use sparingly. |
| `off` | Default. Not announced. |

### Key Rules

- Pre-declare live regions in the DOM, then update their content. Adding a `role="status"` element dynamically may not trigger announcement in all screen readers.
- `role="alert"` implies `aria-live="assertive"` — don't combine them redundantly.
- `role="status"` implies `aria-live="polite"` — don't add `aria-live="polite"` to it.

---

## Visually Hidden (Screen Reader Only)

### When to Use

Content that should be read by screen readers but not shown visually (extended labels, instructions, status).

```css
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
```

### Rules

- Never use this on a focusable element. If users can Tab to it, they need to see the focus indicator.
- Prefer extending a visible label (e.g., "Delete" visible + aria-label="Delete item 3") over invisible text.
- NOT the same as `display: none` or `visibility: hidden` — those hide from AT too.
