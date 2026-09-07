# Accessible Forms Guide

Forms are the most common source of accessibility violations. This guide covers labeling, error handling, validation, required fields, and grouping.

---

## Labeling

### Rule 1: Every input has a programmatic label

**Preferred — native `<label>` with `for`/`id`:**

```html
<label for="email">Email address</label>
<input type="email" id="email" name="email" />
```

**Alternative — `aria-labelledby` (when visible text isn't in a `<label>`):**

```html
<span id="email-label">Email address</span>
<input type="email" aria-labelledby="email-label" />
```

**Alternative — `aria-label` (when no visible label exists):**

```html
<input type="search" aria-label="Search products" placeholder="Search…" />
```

### Anti-Patterns

| Anti-Pattern | Why It Fails | Fix |
|--------------|-------------|-----|
| Placeholder as label | Placeholder disappears on focus, low contrast | Add `<label>` or `aria-label` |
| `<label>` without `for` | Not programmatically linked to input | Add `for="input-id"` |
| Sibling text without association | Screen reader doesn't connect them | Use `for`/`id` or `aria-labelledby` |
| Icon-only button without label | AT reads nothing or reads icon filename | Add `aria-label` or `.sr-only` text |
| Wrapping `<label>` around input (implicit) | Works but fragile under refactoring | Use explicit `for`/`id` |

### Placeholder Rules

- Placeholder is NOT a label. It vanishes when the user types.
- Placeholder text must meet 4.5:1 contrast (often fails — browsers render it gray).
- Use placeholder for formatting hints only ("jane@example.com"), not for the field name.
- For formatting hints that persist, use `aria-describedby`:

```html
<label for="phone">Phone number</label>
<input type="tel" id="phone" aria-describedby="phone-hint" />
<span id="phone-hint">Format: (555) 123-4567</span>
```

---

## Required Fields

### Semantic (Preferred)

```html
<label for="email">
  Email address <span aria-hidden="true">*</span>
</label>
<input type="email" id="email" aria-required="true" required />
```

- `required` attribute triggers browser validation and is read by AT
- `aria-required="true"` is a fallback for custom widgets; redundant with `required` on native inputs
- The asterisk is visual-only (`aria-hidden="true"`) — don't make AT read "star"
- Include text: "Fields marked with * are required" at the top of the form

### Anti-Pattern

| Anti-Pattern | Why It Fails |
|--------------|-------------|
| Red border only | Color-only indicator (WCAG 1.4.1) |
| Asterisk without `required` or `aria-required` | AT doesn't announce required state |
| `required` without visual indicator | Sighted users don't know which fields are required |

---

## Error Handling

### Error Identification

Every error must:
1. Be announced to AT (not just visually shown)
2. Be programmatically linked to its input
3. Include text (not just color/icon)

**Pattern:**

```html
<label for="email">Email address</label>
<input
  type="email"
  id="email"
  aria-describedby="email-error"
  aria-invalid="true"
/>
<span id="email-error" role="alert">
  Please enter a valid email address.
</span>
```

| Attribute | Purpose |
|-----------|---------|
| `aria-invalid="true"` | Tells AT the input has an error |
| `aria-describedby="error-id"` | Links the error text to the input |
| `role="alert"` on error | Announces when error appears (async) |

### Error Announcement Timing

| Scenario | Pattern |
|----------|---------|
| On submit | Show all errors, move focus to first error or summary |
| On blur (after field) | `role="alert"` on error div; announce |
| On type (live) | `aria-live="polite"` on error container; don't announce on every keystroke |
| Inline success | `role="status"` or `aria-live="polite"` |

### Error Summary (Recommended for Long Forms)

```html
<div role="alert" aria-labelledby="error-summary-title" tabindex="-1">
  <h2 id="error-summary-title">3 errors found</h2>
  <ul>
    <li><a href="#email">Email address: Please enter a valid email</a></li>
    <li><a href="#password">Password: Must be at least 8 characters</a></li>
    <li><a href="#dob">Date of birth: Please select a date</a></li>
  </ul>
</div>
```

- Focus the summary on submit failure so AT reads it first
- Links jump focus to the erroring field
- Keep messages actionable ("Please enter a valid email" not just "Error")

---

## Validation

### Client-Side Validation Rules

1. **Don't disable the submit button.** Let users submit and get error messages. Disabling prevents screen reader users from understanding why they can't proceed.
2. **Use native HTML5 validation first** (`required`, `type="email"`, `pattern`, `minlength`). It handles a11y automatically.
3. **For custom validation, mirror the behavior:** set `aria-invalid`, show text error with `role="alert"`, and link via `aria-describedby`.
4. **Announce validation results** via `role="status"` (success) or `role="alert"` (error).

### Timing

| Validate When | UX Impact | A11y Risk |
|--------------|-----------|-----------|
| On submit | Most predictable | Low — errors appear all at once |
| On blur | Immediate feedback | Medium — must announce properly |
| On type | Real-time | High — can announce on every keystroke (annoying). Throttle or debounce. |

---

## Grouping

### Fieldset / Legend

Group related controls so AT announces the group context:

```html
<fieldset>
  <legend>Shipping method</legend>
  <label><input type="radio" name="shipping" value="standard" /> Standard (5-7 days)</label>
  <label><input type="radio" name="shipping" value="express" /> Express (2-3 days)</label>
  <label><input type="radio" name="shipping" value="overnight" /> Overnight</label>
</fieldset>
```

- AT reads "Shipping method" before each radio button label
- Essential for radio groups and checkbox groups
- Don't overuse — group only when the group has a shared purpose

### Radio Groups (ARIA Alternative)

If you can't use fieldset (design constraints), use ARIA group:

```html
<div role="radiogroup" aria-labelledby="shipping-label">
  <span id="shipping-label">Shipping method</span>
  <div role="radio" aria-checked="true" tabindex="0">Standard</div>
  <div role="radio" aria-checked="false" tabindex="-1">Express</div>
</div>
```

---

## Common Form Widgets

### Custom Checkbox/Toggle Switch

```html
<button
  role="switch"
  aria-checked="true"
  id="notifications-toggle"
  type="button"
>
  <span aria-hidden="true">On</span>
  Email notifications
</button>
```

| Attribute | Purpose |
|-----------|---------|
| `role="switch"` | Announces as toggle switch (vs checkbox) |
| `aria-checked` | Reflects state |
| `tabindex="0"` | Keyboard focusable (it's a button, so implicit) |

Keyboard: `Space` or `Enter` toggles. Arrow keys are NOT used (unlike radio).

### Custom Select / Dropdown

Prefer native `<select>`. If custom is needed, see [aria-patterns.md — Combobox](aria-patterns.md#combobox--autocomplete).

---

## Autofill and Autocomplete

WCAG 1.3.5 (AA) requires the `autocomplete` attribute on inputs collecting common user data:

```html
<input type="text" autocomplete="name" />
<input type="email" autocomplete="email" />
<input type="tel" autocomplete="tel" />
<input type="text" autocomplete="address-line1" />
<input type="text" autocomplete="postal-code" />
<input type="password" autocomplete="current-password" />
<input type="password" autocomplete="new-password" />
```

This lets password managers and AT fill fields correctly. Missing `autocomplete` is a WCAG 1.3.5 failure.
