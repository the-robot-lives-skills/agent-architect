# Keyboard Navigation & Focus Management

Keyboard accessibility is the foundation of web accessibility. If a component isn't keyboard-operable, screen reader users can't use it, and neither can users with motor impairments.

---

## Tab Order

### Rules

1. **DOM order = tab order.** Browsers follow DOM order, not visual order. If visual layout reorders elements, fix the DOM — don't use `tabindex` to "correct" it.
2. **Positive `tabindex` is an anti-pattern.** `tabindex="1"` makes an element first in tab order regardless of DOM position. This breaks expectations and creates maintenance traps. Use `tabindex="0"` (natural order) or `tabindex="-1"` (removable from tab order).
3. **Only interactive elements should be focusable.** Natively focusable: `<a href>`, `<button>`, `<input>`, `<select>`, `<textarea>`, `<summary>`, `<audio controls>`, `<video controls>`. Don't add `tabindex="0"` to non-interactive elements.
4. **`tabindex="-1"`** removes an element from natural tab order but allows programmatic focus via `.focus()`. Used for: skip-link targets, dynamically focused elements in widgets, off-screen content.

### Checking Tab Order

1. Click the browser address bar
2. Press Tab repeatedly
3. Each focusable element should receive focus in visual reading order
4. No element should be skipped or appear out of order
5. No non-interactive element should receive focus

---

## Focus Indicators

### Rules

1. **Never remove focus outlines without a replacement.** `outline: none` without a custom `:focus-visible` style is a WCAG 2.4.7 (AA) failure.
2. **Use `:focus-visible`** (not `:focus`) for smart indicators that show for keyboard users but not mouse users:
   ```css
   /* Good: keyboard users get a ring, mouse users don't */
   :focus-visible {
     outline: 2px solid #0066cc;
     outline-offset: 2px;
   }
   /* Remove default only when custom is provided */
   :focus:not(:focus-visible) {
     outline: none;
   }
   ```
3. **Contrast:** Focus indicator must have >= 3:1 contrast against adjacent colors (WCAG 2.4.11, AA in WCAG 2.2).
4. **Thickness:** Minimum 2 CSS pixels for the indicator outline.
5. **Don't rely on color change alone.** A button that changes background color on focus isn't sufficient if the change is subtle. Add a border, outline, or box-shadow.

---

## Focus Management

### When to Move Focus Programmatically

| Scenario | Action |
|----------|--------|
| Modal opens | Move focus to modal title or first interactive element |
| Modal closes | Restore focus to the element that opened it |
| Route change (SPA) | Move focus to `<main>` heading or `<h1>` |
| Tab switch | Move focus to the new tab panel |
| Inline edit activated | Move focus to the edit input |
| Dynamic content loaded above | Move focus to new content heading |
| Error on submit | Move focus to error summary or first erroring field |

### Pattern: Modal Focus Management

```javascript
let lastFocused = null;

function openModal(modal) {
  lastFocused = document.activeElement;
  modal.showModal(); // or custom show logic
  // Focus first interactive element or the title
  const focusable = modal.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
  if (focusable) {
    focusable.focus();
  } else {
    modal.setAttribute('tabindex', '-1');
    modal.focus();
  }
}

function closeModal(modal) {
  modal.close(); // or custom hide logic
  if (lastFocused) {
    lastFocused.focus();
  }
}
```

### Pattern: SPA Route Change

```javascript
function onRouteChange(newPath) {
  // Update title
  document.title = pageTitle(newPath);
  // Move focus to main content
  const main = document.querySelector('main');
  const heading = main.querySelector('h1');
  heading.setAttribute('tabindex', '-1');
  heading.focus();
  // Announce route change (announcer = pre-declared live region, see aria-patterns.md)
  announcer.textContent = `Navigated to ${pageTitle(newPath)}`;
}
```

---

## Focus Trap

### When to Use

Focus trapping keeps keyboard focus within a bounded area — primarily modals/dialogs. Without it, Tab escapes behind the modal overlay to inaccessible content.

### Implementation

```javascript
function trapFocus(container, event) {
  if (event.key !== 'Tab') return;

  const focusable = container.querySelectorAll(
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), '
    + 'textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  );
  if (focusable.length === 0) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (event.shiftKey) {
    if (document.activeElement === first) {
      event.preventDefault();
      last.focus();
    }
  } else {
    if (document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
}

// Usage
modal.addEventListener('keydown', (e) => trapFocus(modal, e));
```

### Rules

- Always pair a focus trap with an Escape handler that closes the component
- Never trap focus without a way out (WCAG 2.1.2 No Keyboard Trap)
- Use `inert` on background content as an alternative (modern browsers support it)
- Test: Tab through the modal — focus should cycle within it, never escape

---

## Skip Links

### Purpose

Let keyboard users skip repetitive navigation and jump directly to main content (WCAG 2.4.1).

### Pattern

```html
<body>
  <a href="#main-content" class="skip-link">Skip to main content</a>
  <nav>...</nav>
  <main id="main-content" tabindex="-1">
    <!-- Content -->
  </main>
</body>
```

```css
.skip-link {
  position: absolute;
  top: -40px;
  left: 0;
  z-index: 1000;
  padding: 8px 16px;
  background: #0066cc;
  color: white;
}

.skip-link:focus {
  top: 0;
}
```

### Rules

- `tabindex="-1"` on the target allows programmatic focus (skip link click)
- The skip link must be the first focusable element on the page
- It must become visible on focus (not `display: none`)
- Some designs show it always visible — both patterns are acceptable

---

## Custom Widget Keyboard Maps

Each ARIA widget type has an expected keyboard interaction model. See [aria-patterns.md](aria-patterns.md) for full keymaps. Summary:

| Widget | Key | Action |
|--------|-----|--------|
| Modal | `Tab`/`Shift+Tab` | Cycle within modal |
| Modal | `Escape` | Close, restore focus |
| Tabs | `Arrow Right`/`Left` | Move between tabs |
| Tabs | `Home`/`End` | First/last tab |
| Accordion | `Enter`/`Space` | Toggle section |
| Menu | `Arrow Up`/`Down` | Navigate items |
| Menu | `Arrow Right`/`Left` | Navigate submenus / top-level |
| Menu | `Escape` | Close menu |
| Combobox | `Arrow Down` | Open dropdown / next option |
| Combobox | `Escape` | Close dropdown |
| Listbox | `Arrow Up`/`Down` | Move highlight |
| Listbox | `Space` (multi) | Toggle selection |
| Treeview | `Arrow Up`/`Down` | Move between items |
| Treeview | `Arrow Right`/`Left` | Expand/collapse |

---

## `prefers-reduced-motion`

Respect users who request reduced motion via OS setting (WCAG 2.3.3, AA in WCAG 2.2).

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

Rules:
- Essential animations (progress bars indicating actual progress) may be exempt
- Decorative animations (fade-ins, parallax, auto-carousel) must be disabled or reduced
- Set this globally early in the CSS cascade, then layer specific overrides if needed
