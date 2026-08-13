# Worked Example: Auditing a React Registration Form

End-to-end walkthrough of auditing an accessible form component, producing a prioritized fix list, and generating fixes.

---

## Input

The user provides this React component and asks: "Is this registration form accessible?"

```jsx
function RegistrationForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!email) errs.email = 'Required';
    if (!password) errs.password = 'Required';
    if (password.length < 8) errs.password = 'Too short';
    setErrors(errs);
    if (Object.keys(errs).length === 0) {
      // submit
    }
  };

  return (
    <div className="registration">
      <h2>Sign Up</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <span>Email *</span>
          <input
            type="text"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            style={{ borderColor: errors.email ? 'red' : '#ccc' }}
          />
        </div>
        <div>
          <span>Password *</span>
          <input
            type="text"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            style={{ borderColor: errors.password ? 'red' : '#ccc' }
          />
        </div>
        <div onClick={handleSubmit} className="submit-btn">
          Create Account
        </div>
      </form>
      {Object.keys(errors).length > 0 && (
        <div className="error-summary">Please fix the errors above.</div>
      )}
    </div>
  );
}
```

---

## Process

### Step 1: Element Inventory

| Element | Line | Type | Issue |
|---------|------|------|-------|
| `<h2>Sign Up</h2>` | — | Heading | OK (assuming an `<h1>` exists above) |
| `<span>Email *</span>` | — | Text | Not a `<label>` — no programmatic association |
| `<input type="text">` (email) | — | Form input | Wrong type (text, not email), no label association, no `autocomplete`, no `aria-invalid`, no `required` |
| `<span>Password *</span>` | — | Text | Not a `<label>` |
| `<input type="text">` (password) | — | Form input | Wrong type (text, not password — exposes characters!) |
| `<div onClick={handleSubmit}>` | — | Click target | Not a button — not keyboard focusable or operable |
| `<div className="error-summary">` | — | Error text | No `role="alert"`, not linked to fields |
| Error border via `borderColor: 'red'` | — | Visual indicator | Color-only error indication |

### Step 2: Automated Criteria Check (from source)

| WCAG | Criterion | Finding |
|------|-----------|---------|
| 1.3.1 (A) | Info and Relationships | **FAIL** — `<span>` instead of `<label>`; `<div>` instead of `<button>` |
| 1.3.5 (AA) | Identify Input Purpose | **FAIL** — no `autocomplete` attribute |
| 1.4.1 (A) | Use of Color | **FAIL** — errors shown only via red border |
| 2.1.1 (A) | Keyboard | **FAIL** — `<div onClick>` not keyboard-operable |
| 2.4.7 (AA) | Focus Visible | **WARN** — no `:focus-visible` styles defined (default browser outline may suffice) |
| 3.3.1 (A) | Error Identification | **FAIL** — errors not linked to inputs via `aria-describedby`; no `aria-invalid` |
| 3.3.2 (A) | Labels or Instructions | **FAIL** — inputs have no programmatic labels |
| 3.3.3 (AA) | Error Suggestion | **FAIL** — error messages don't say how to fix |
| 4.1.2 (A) | Name, Role, Value | **FAIL** — submit "button" has no role; inputs have no accessible name |
| 4.1.3 (AA) | Status Messages | **FAIL** — error summary has no `role="alert"` |

### Step 3: Keyboard Analysis

- Tab through the form: both inputs are reachable (native `<input>` elements)
- The submit `<div>` is **not reachable via keyboard** — it has no `tabindex` and isn't natively focusable
- Users can fill the form but **cannot submit it** without a mouse

### Step 4: Prioritized Fix List

**Critical (3):**
1. Submit button not keyboard-operable (2.1.1)
2. No form labels — screen readers announce "edit, blank" (3.3.2, 4.1.2)
3. Password field exposes characters — `type="text"` instead of `type="password"`

**High (4):**
4. Errors shown only via color — no text linked to fields (1.4.1, 3.3.1)
5. No `aria-invalid` on erroring fields (3.3.1, 4.1.2)
6. Error summary not announced — no `role="alert"` (4.1.3)
7. Error messages not actionable — "Required" and "Too short" don't help (3.3.3)

**Medium (2):**
8. No `autocomplete` attributes (1.3.5)
9. No `:focus-visible` styles (2.4.7)

**Low (0)**

---

## Output: Fixed Component

```jsx
function RegistrationForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!email) {
      errs.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errs.email = 'Please enter a valid email address (e.g., name@example.com).';
    }
    if (!password) {
      errs.password = 'Please enter a password.';
    } else if (password.length < 8) {
      errs.password = 'Password must be at least 8 characters.';
    }
    setErrors(errs);
    if (Object.keys(errs).length === 0) {
      // submit
    }
  };

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <div className="registration">
      <h2>Sign Up</h2>
      <p>Fields marked with * are required.</p>

      {hasErrors && (
        <div role="alert" aria-labelledby="error-summary-title" tabIndex={-1} ref={(el) => hasErrors && el?.focus()}>
          <h3 id="error-summary-title">Please fix the following errors:</h3>
          <ul>
            {errors.email && <li><a href="#email">Email: {errors.email}</a></li>}
            {errors.password && <li><a href="#password">Password: {errors.password}</a></li>}
          </ul>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div>
          <label htmlFor="email">
            Email address <span aria-hidden="true">*</span>
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-describedby={errors.email ? 'email-error' : undefined}
            aria-invalid={!!errors.email}
          />
          {errors.email && (
            <span id="email-error" role="alert">
              {errors.email}
            </span>
          )}
        </div>

        <div>
          <label htmlFor="password">
            Password <span aria-hidden="true">*</span>
          </label>
          <input
            id="password"
            type="password"
            required
            autoComplete="new-password"
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-describedby={errors.password ? 'password-error' : 'password-hint'}
            aria-invalid={!!errors.password}
          />
          {!errors.password && (
            <span id="password-hint">Must be at least 8 characters.</span>
          )}
          {errors.password && (
            <span id="password-error" role="alert">
              {errors.password}
            </span>
          )}
        </div>

        <button type="submit">
          Create Account
        </button>
      </form>
    </div>
  );
}
```

### What Changed (Mapping to Fixes)

| Fix | WCAG | Change |
|-----|------|--------|
| `<span>` → `<label htmlFor>` | 1.3.1, 3.3.2, 4.1.2 | Programmatic label association |
| `type="text"` → `type="email"` | 4.1.2 | Correct input type, triggers email keyboard on mobile |
| `type="text"` → `type="password"` | (security) | Masks password characters |
| `<div onClick>` → `<button type="submit">` | 2.1.1, 4.1.2 | Keyboard-operable submit |
| Red border → text error + `role="alert"` | 1.4.1, 3.3.1, 4.1.3 | Non-color error, announced to AT |
| Added `aria-invalid` | 3.3.1, 4.1.2 | AT announces invalid state |
| Added `aria-describedby` | 1.3.1, 3.3.1 | Links error text to input |
| Added `autocomplete` | 1.3.5 | Enables password manager / autofill |
| Added `required` + `minLength` | 3.3.2 | Native validation + AT announces required |
| "Required" → "Please enter your email" | 3.3.3 | Actionable error suggestions |
| Added error summary with focus | 4.1.3 | Focus moves to summary on submit error |
| Added "Fields marked with *" instruction | 3.3.2 | Required-field instruction |
| `noValidate` | — | Disables browser validation in favor of custom (avoids double-announcement) |

### Remaining Work (Manual Verification)

- [ ] Tab through the form — all fields and the submit button reachable?
- [ ] Submit with empty fields — error summary appears and is announced?
- [ ] Screen reader: does each field announce its label and required state?
- [ ] Screen reader: does the error message announce when it appears?
- [ ] Contrast: verify error text meets 4.5:1 against background
- [ ] Add `:focus-visible` styles in the CSS (not shown in this component)

---

## Notes

- **Why `noValidate`?** Native HTML5 validation would intercept the submit and show browser-native error bubbles, which duplicate our custom errors. We use `noValidate` to take full control of error messaging for consistent AT behavior.
- **Why not disable the submit button?** We never disable submit. Letting users submit and see errors is better for screen reader users — disabling the button without explanation is confusing.
- **Error summary focus:** The `ref` callback moves focus to the error summary on submit failure, so the screen reader announces it first. The `tabIndex={-1}` makes it programmatically focusable.
- **Password hint swap:** When there's no error, `aria-describedby` points to the formatting hint. When there IS an error, it points to the error text instead. This prevents AT from reading both the hint and the error simultaneously.
