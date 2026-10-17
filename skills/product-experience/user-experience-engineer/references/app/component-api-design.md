# Component API Design

> How to shape the component layer — layering, prop contracts, composition, and theming — so the UI stays coherent as the app grows past the first 50 screens.

## Table of Contents

- [1. Layers](#1-layers)
- [2. Naming](#2-naming)
- [3. Prop-Contract Rules](#3-prop-contract-rules)
- [4. Composition Over Configuration](#4-composition-over-configuration)
- [5. Variance Patterns](#5-variance-patterns)
- [6. Headless Primitives](#6-headless-primitives)
- [7. Copy-In vs Installed Dependency](#7-copy-in-vs-installed-dependency)
- [8. Theming & Density](#8-theming--density)
- [9. Component-Local vs App State](#9-component-local-vs-app-state)
- [10. Loading, Disabled & Error as First-Class Props](#10-loading-disabled--error-as-first-class-props)
- [11. Icons, Labels & Accessible Names](#11-icons-labels--accessible-names)
- [12. Pre-Ship Component Checklist](#12-pre-ship-component-checklist)
- [13. Documenting a Component](#13-documenting-a-component)
- [14. Versioning & Deprecation](#14-versioning--deprecation)
- [15. Anti-Patterns](#15-anti-patterns)
- [References](#references)

---

## 1. Layers

A component system fails when a screen reaches past its own layer to grab something two levels down. Define the layers explicitly and enforce the boundary in code review, not just documentation.

| Layer | Contains | Examples | May import from |
|---|---|---|---|
| **Tokens** | Raw design values | color, spacing, radius, motion, type scale | nothing |
| **Primitives** | Single-purpose, unopinionated-about-content elements | `Button`, `Input`, `Checkbox`, `Badge`, `Tooltip` | Tokens only |
| **Composites** | Multiple primitives assembled for one recurring job | `FormField` (label + input + error), `Table.Row`, `Card` | Primitives, tokens |
| **Patterns** | A composite bound to app-specific behavior | `FilterBar`, `CommandPalette`, `BulkActionBar` | Composites, primitives, tokens |
| **Screens** | A route's actual layout and data wiring | `RunsListPage` | Patterns, composites, primitives — never re-implements a primitive inline |

**Do:**
- Push a rule down a layer the moment two things at a higher layer duplicate it. If two screens both hand-roll a labeled input with error text, that's a `FormField` composite, not a screen-level convention.
- Keep primitives ignorant of business vocabulary. A `Button` doesn't know what a "run" is; a `RunActionsMenu` (pattern layer) does.

**Don't:**
- Let a screen reach into a composite's internal DOM structure with a raw CSS selector to fix spacing. That's a missing prop or slot, not a screen-layer fix (§3.4).
- Let a primitive import a pattern-layer or app-context hook "just this once." It collapses the dependency direction and makes the primitive untestable in isolation.

---

## 2. Naming

| Rule | Example | Reason |
|---|---|---|
| Primitives are nouns describing the DOM role, not the use case | `Badge`, not `StatusPill` | A `Badge` is reused for counts, tags, and status; a name tied to one use case discourages reuse |
| Composites are named for the job, not the layout | `FormField`, not `LabelInputErrorStack` | Names should survive a visual redesign |
| Compound-component children are dot-scoped to their parent | `Table.Row`, `Tabs.Panel` | Signals the child has no meaning outside its parent's context (§4.1) |
| Boolean props read as a yes/no question when spoken | `isDisabled`, `hasError`, not `disabledState` | Readability at the call site: `<Button isDisabled>` reads as English |
| Event-handler props start with `on` + the event, not the intent | `onSelect`, not `handleClick` | `on*` is the React/DOM-wide convention; deviating costs every new contributor a lookup |
| Size/variant/tone values are lowercase, closed strings | `size="sm"`, not `size="Small"` or `smallSize` | Matches CSS/token vocabulary and TypeScript union ergonomics |

---

## 3. Prop-Contract Rules

### 3.1 Closed Unions, Not Multiplying Booleans

A component that grows a new boolean for every visual permutation produces 2ⁿ undocumented combinations, most of which are never designed and some of which visually conflict.

```tsx
// Wrong: booleans compound. isPrimary + isSmall + isDanger + isOutline = 16 states,
// most never designed, some (isPrimary + isOutline + isDanger) meaningless together.
interface ButtonProps {
  isPrimary?: boolean;
  isSecondary?: boolean;
  isDanger?: boolean;
  isSmall?: boolean;
  isLarge?: boolean;
  isOutline?: boolean;
}

// Right: two closed, orthogonal axes. 4 variants × 3 sizes = 12 states, every one
// of which the design system actually renders and can be looked up.
type Variant = "primary" | "secondary" | "danger" | "ghost";
type Size = "sm" | "md" | "lg";
type Tone = "neutral" | "success" | "warning" | "danger";     // for status-carrying components

interface ButtonProps {
  variant?: Variant;   // default "secondary"
  size?: Size;         // default "md"
}
```

**Rule:** if two props can be simultaneously true in a way that produces an undesigned visual result, they are not two booleans — they are one enum. Reach for `variant`/`size`/`tone` before adding a third boolean to any component.

### 3.2 Polymorphism: `asChild` / `as`

Primitives that render a semantic wrapper (`Button`, `Link`) need a documented way to change the rendered element without losing behavior — otherwise consumers wrap a `<Button>` in an `<a>`, producing invalid nested-interactive-element markup.

```tsx
// asChild pattern (Radix-style): the component merges its props/behavior
// onto its single child instead of rendering its own element.
<Button asChild variant="primary">
  <a href="/runs/new">New run</a>
</Button>
// Renders one <a> with button styles, focus behavior, and keyboard handling — not
// a <button> wrapping an <a>, which is invalid HTML and breaks middle-click/⌘-click.
```

| Approach | When to use |
|---|---|
| `asChild` (merge props onto a single child) | The component's own semantics (focus ring, keyboard handling) must transfer intact to a different element |
| `as` prop (render a different tag/component directly) | Simpler cases — a `Text as="h2"` where only the tag, not behavior, changes |

**Don't** offer both patterns on the same component — pick one polymorphism strategy per primitive so consumers don't have to check which one this particular component uses.

### 3.3 Refs and `...rest`

Every primitive that renders a native interactive element **must** forward its ref to that element and spread unrecognized props onto it.

```tsx
const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { size = "md", tone = "neutral", className, ...rest }, ref
) {
  return (
    <input
      ref={ref}
      className={cx(inputVariants({ size, tone }), className)}
      {...rest}                 // consumers can pass aria-*, data-*, onFocus, etc. unmediated
    />
  );
});
```

Without ref forwarding, a consumer cannot call `.focus()` on the input after a validation error (breaking [./forms.md](./forms.md)'s focus-first-invalid-field rule) or measure it for a popover anchor. Without `...rest`, every new HTML attribute a consumer needs becomes a PR against the design system.

### 3.4 Controlled vs Uncontrolled

Every stateful primitive (`Input`, `Checkbox`, `Select`, `Tabs`) supports **both** modes with the same prop names React/HTML already use, so consumers don't relearn a house convention:

| Mode | Props | Component owns state? |
|---|---|---|
| Uncontrolled | `defaultValue` | Yes, internally |
| Controlled | `value` + `onChange` | No — consumer owns it, component only renders and emits events |

```tsx
interface SelectProps<T> {
  value?: T;                          // controlled
  defaultValue?: T;                   // uncontrolled
  onChange?: (value: T) => void;
}
```

**Don't** accept `value` without `onChange` (produces a read-only trap the consumer can't explain) or silently ignore `defaultValue` when `value` is also passed — warn in dev mode the way React does for native inputs switching between controlled/uncontrolled.

### 3.5 Overrides: className/Slots, Never a Style Prop

```tsx
// Wrong: a style prop invites arbitrary inline overrides that bypass the
// token system and can't be themed, dark-moded, or audited.
<Card style={{ padding: 24, borderRadius: 12 }} />

// Right: className composes with the component's own variant classes,
// and named slots let a consumer restyle one internal part deliberately.
<Card className="p-6" />
<Card.Header className="border-b-2" />     // slot-scoped override, not a global selector
```

A `style` prop (or an unbounded object of style overrides) makes every visual property overridable, which means the design system's guarantees end at the first consumer who uses it. `className` composed through a variants function (§5) keeps overrides inside the token vocabulary; named slots (`Card.Header`, `Table.Row`) keep them scoped to a specific part instead of leaking into the whole component via specificity wars.

---

## 4. Composition Over Configuration

### 4.1 Compound Components, Slots, Render Props

| Pattern | Shape | Best for |
|---|---|---|
| Compound components | `<Table><Table.Row><Table.Cell/></Table.Row></Table>` | Structural relationships where each part needs its own props and the parent coordinates shared state (selection, sort) via context |
| Slots | `<Card header={<X/>} footer={<Y/>}>{children}</Card>` | A fixed set of well-known regions, when the consumer doesn't need control over ordering |
| Render props / function children | `<List>{item => <Row {...item}/>}</List>` | The parent owns behavior (virtualization, keyboard nav) but the consumer must fully control cell rendering |
| Children as content | `<Button>Save</Button>` | The default for anything that doesn't need the above — don't reach for compound components when children suffice |

### 4.2 Before/After: A 14-Prop Mega-Component

**Before** — every new requirement adds a prop; the props start interacting in undocumented ways (`showAvatar` + `avatarSize` + `subtitle` + `onSubtitleClick`…):

```tsx
interface UserRowProps {
  name: string;
  email?: string;
  avatarUrl?: string;
  showAvatar?: boolean;
  avatarSize?: "sm" | "md";
  subtitle?: string;
  onSubtitleClick?: () => void;
  showRole?: boolean;
  role?: string;
  showStatus?: boolean;
  status?: "active" | "invited" | "suspended";
  actions?: { label: string; onClick: () => void }[];
  showActions?: boolean;
  actionsAlign?: "left" | "right";
  onClick?: () => void;
}
// Sixteen combinations of the four show* flags alone; half never designed.
// Adding "show last-seen time" means touching this interface again.
```

**After** — composition lets each screen assemble only the parts it needs, and adding a new part never touches the shared primitive:

```tsx
<UserRow onClick={() => openUser(u.id)}>
  <UserRow.Avatar src={u.avatarUrl} size="md" />
  <UserRow.Identity name={u.name} subtitle={u.email} />
  <UserRow.Badge tone={statusTone[u.status]}>{u.status}</UserRow.Badge>
  <UserRow.Actions>
    <Button size="sm" variant="ghost" onClick={() => deactivate(u.id)}>Deactivate</Button>
  </UserRow.Actions>
</UserRow>

// A different screen that needs a "last seen" line adds it locally —
// no change to UserRow itself:
<UserRow onClick={() => openUser(u.id)}>
  <UserRow.Avatar src={u.avatarUrl} size="sm" />
  <UserRow.Identity name={u.name} subtitle={formatRelative(u.lastSeenAt)} />
</UserRow>
```

`UserRow` itself becomes a thin layout/context provider (handles the click target, spacing, keyboard row semantics); `UserRow.Avatar`, `.Identity`, `.Badge`, `.Actions` are small, individually simple, and composable in whatever order and subset a screen needs. New requirements are new usages, not new props on a shared interface.

---

## 5. Variance Patterns

`cva` (class-variance-authority) or `tailwind-variants` encode the closed-union rule from §3.1 directly into a typed, autocompletable function instead of ad hoc conditional class strings.

```tsx
import { cva, type VariantProps } from "class-variance-authority";

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md font-medium transition-colors " +
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 " +
  "disabled:opacity-50 disabled:pointer-events-none",
  {
    variants: {
      variant: {
        primary:   "bg-accent text-on-accent hover:bg-accent-hover",
        secondary: "bg-surface-subtle text-text hover:bg-surface-subtle-hover border",
        danger:    "bg-danger text-on-danger hover:bg-danger-hover",
        ghost:     "bg-transparent text-text hover:bg-surface-subtle",
      },
      size: {
        sm: "h-8 px-3 text-13",
        md: "h-9 px-4 text-14",
        lg: "h-10 px-5 text-15",
      },
    },
    defaultVariants: { variant: "secondary", size: "md" },
  }
);

interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant, size, className, ...rest }, ref
) {
  return <button ref={ref} className={cx(buttonVariants({ variant, size }), className)} {...rest} />;
});
```

**Why this over hand-written conditionals:** the variant keys are typed (autocomplete + compile error on a typo), every combination is generated from one declarative table so it's auditable at a glance, and `className` still composes on top for the scoped-override case from §3.5.

---

## 6. Headless Primitives

"Headless" libraries (Radix, Base UI, Ark UI, Headless UI, React Aria) implement the hard, easy-to-get-wrong behavioral parts of a component — accessibility semantics, focus management, portal/positioning — and ship zero visual opinion, so the design system supplies only the classes.

| Library | Strength | Notes |
|---|---|---|
| Radix Primitives | Widest component coverage, unstyled, `asChild` pattern | De facto default for a new React design system in 2026 |
| Base UI | Radix successor lineage (MUI + Radix team), similar API shape | Newer; check component coverage against what the app needs before committing |
| Ark UI | Framework-agnostic (React/Vue/Solid) state machines | Best when the same design system must ship to more than one framework |
| Headless UI | Smaller surface (menus, dialogs, listbox, tabs), tight Tailwind pairing | Good minimal default; fewer primitives than Radix |
| React Aria (Adobe) | Deepest accessibility engineering, broadest device/AT testing matrix | Steeper API; worth it for primitives the app will lean on heavily (date pickers, comboboxes) |

### What They Buy

- Correct ARIA roles/states wired to the actual interaction, not guessed at
- Focus trapping and restoration for dialogs/popovers (feeds [./keyboard-and-power-users.md §7](./keyboard-and-power-users.md#7-focus-management-as-a-product-feature))
- Portal rendering that still participates in the right tab order and dismiss-on-outside-click/`Esc` behavior
- Positioning (anchor + collision detection) for popovers, tooltips, and menus without hand-rolled `getBoundingClientRect` math

### When to Hand-Roll Instead

| Hand-roll when | Use a headless library when |
|---|---|
| The component has no complex focus/portal/positioning behavior (a `Badge`, a static `Card`) | Anything with a dialog, popover, menu, combobox, or tooltip role |
| The interaction model is genuinely novel to the product (a custom canvas tool) | The interaction is a known, solved pattern (accordion, tabs, select) |
| A library's behavior actively conflicts with a requirement it can't be configured out of | The team lacks bandwidth to re-solve focus-trap edge cases the library already covers |

**Rule of thumb:** if the component needs `role`, `aria-expanded`, focus trapping, or `Esc`-to-close, reach for a headless primitive before writing the behavior by hand. The number of edge cases (nested dialogs, scroll-lock, RTL positioning) that a mature library has already fixed is large and non-obvious.

---

## 7. Copy-In vs Installed Dependency

| | shadcn-style copy-in | Installed npm dependency |
|---|---|---|
| Update model | You own the file; library updates never touch it | `npm update` pulls upstream changes automatically |
| Customization | Full — it's your code the moment it's copied | Limited to the library's prop/theming API |
| Bundle | Only what's copied ships | Whole package (usually tree-shakeable, but still a dependency to audit) |
| Security/maintenance | You inherit responsibility for patching it | Upstream maintainers patch; you just bump the version |
| Drift risk | Diverges from upstream silently over time; no changelog to diff against | Stays aligned with upstream by construction |
| Best for | A design system that needs deep, permanent customization of a small number of components | Components used mostly as-is, or where the team can't own an accessibility-behavior codebase long-term |

**Do:** copy in a component when you know on day one it needs structural changes the library's props can't express (a non-standard combobox layout, a custom animation timeline). Install as a dependency for anything used close to its default shape — you get security patches and behavioral bugfixes for free.
**Don't:** copy in a component "to save an install" and then never touch it again. At that point it's a dependency with none of the update benefits and all of the maintenance liability.

---

## 8. Theming & Density

### 8.1 CSS Custom Properties vs Props

| Approach | Use for |
|---|---|
| CSS custom properties (`--color-accent`, `--density-row-h`) | Anything that should re-theme without a re-render: brand color, dark mode, density — set once at a high DOM ancestor, inherited everywhere |
| Component props (`tone="danger"`) | Per-instance semantic meaning that isn't about the app's overall theme — this particular badge is a danger badge regardless of what theme is active |

Never encode a brand color as a hard-coded value in a component's variants (§5) — reference the custom property so a theme switch requires zero component code changes.

### 8.2 Dark Mode Strategy

- Define light-mode tokens on `:root`; redefine only the token values (never component-level conditionals) under `[data-theme="dark"]` and `prefers-color-scheme: dark`, matching the explicit/system precedence described in [../design-tokens.md](../design-tokens.md).
- Components must never branch on a `isDarkMode` prop. If a component needs different behavior (not just color) in dark mode, that's a sign the token, not the component, should carry the difference.

### 8.3 Density as a Token

```css
:root[data-density="compact"]     { --density-row-h: 32px; --density-pad-x: 8px;  --density-font: 13px; }
:root[data-density="comfortable"] { --density-row-h: 40px; --density-pad-x: 12px; --density-font: 14px; }
:root[data-density="spacious"]    { --density-row-h: 48px; --density-pad-x: 16px; --density-font: 15px; }
```

Density is a token axis exactly like color mode — set once, consumed everywhere via `var(--density-*)` (see [./data-display.md §2.1](./data-display.md#21-structural-rules)) — never a `size`/`density` prop threaded through every individual component instance.

---

## 9. Component-Local vs App State

| State | Owner |
|---|---|
| Whether a dropdown is open, a tooltip is visible, an input has focus | Component-local (`useState`/internal) — no other part of the app needs it, and lifting it adds a re-render path for nothing |
| The current value of a controlled form field | App/form-library state (React Hook Form, Formik) once validation or cross-field logic exists; component-local while it's a single uncontrolled field |
| Filters, sort, page, selected view (§8, [./data-display.md](./data-display.md)) | App state, serialized to the URL — must survive a re-render and a page reload |
| Selection across a list (§9, [./data-display.md](./data-display.md)) | App state — bulk actions, keyboard traversal, and the bulk bar all need to read it |
| Theme, density, locale | App-level (context or a store), because dozens of unrelated components read it simultaneously |

**Rule:** state stays local until a second, unrelated component needs to read or react to it. Lifting state preemptively "in case it's needed later" adds re-render surface and prop-drilling for a need that may never arrive.

---

## 10. Loading, Disabled & Error as First-Class Props

Every interactive component (`Button`, `Input`, `Select`, `Combobox`) declares these three states in its own prop contract — not as a wrapper the consumer builds themselves each time.

```tsx
interface AsyncActionProps {
  isLoading?: boolean;   // shows an inline spinner, keeps the element's width fixed, disables interaction
  isDisabled?: boolean;  // visually distinct from isLoading — disabled ≠ "in progress"
  error?: string;        // renders inline (aria-describedby'd) rather than requiring the consumer to build error UI
}
```

| Rule | Reason |
|---|---|
| `isLoading` implies `isDisabled` behavior but renders differently (spinner vs. dimmed) | A user must be able to tell "this is happening" from "this is unavailable" at a glance |
| Loading never changes the element's committed width/height | Prevents layout shift when a button swaps its label for a spinner |
| `error` on a form control sets `aria-invalid="true"` and links `aria-describedby` to the message automatically | Manual wiring per instance is the #1 place accessibility regressions creep in ([./forms.md](./forms.md)) |
| Disabled elements remain in the tab order only if there's a reason to explain *why* (tooltip) they're disabled; otherwise remove from tab order | An unexplained disabled control a keyboard user tabs onto with no feedback is a dead end |

---

## 11. Icon + Label Conventions

| Situation | Rule |
|---|---|
| Icon + visible text label | Icon is `aria-hidden="true"`; the text carries the accessible name — never duplicate it in `aria-label` |
| Icon-only button | Must have an explicit `aria-label` describing the action ("Archive run"), not the icon ("Trash icon") |
| Icon-only button with a tooltip | The tooltip text and `aria-label` must match exactly — divergent copy between visible tooltip and AT-announced name is a WCAG 4.1.2 (Name, Role, Value) failure |
| Decorative icon with no semantic meaning | `aria-hidden="true"` and no accessible name at all |

```tsx
<Button aria-label="Archive run" variant="ghost" size="sm">
  <ArchiveIcon aria-hidden />
</Button>
```

---

## 12. Pre-Ship Component Checklist

Every new or materially changed component clears this list before merging, regardless of how small it looks:

- [ ] All states rendered and screenshot-tested: default, hover, focus, active, disabled, loading, error, empty
- [ ] Fully operable by keyboard alone, per [./keyboard-and-power-users.md §11](./keyboard-and-power-users.md#11-keyboard-only-testing-procedure)
- [ ] Correct accessible name and role verified with a screen reader, not just an ARIA linter
- [ ] RTL layout checked (`dir="rtl"`) — no hard-coded `margin-left`/`text-align: left` where a logical property (`margin-inline-start`) belongs
- [ ] Renders correctly in both light and dark mode with no hard-coded colors
- [ ] Respects `prefers-reduced-motion` for any transition/animation
- [ ] Long-content overflow tested: a label 3× longer than the design mock, a value with no natural break point
- [ ] i18n string growth of **~30%** tolerated without clipping or overlap (German/Finnish-length test strings)
- [ ] Tested at both **320px** and **2560px** viewport widths
- [ ] Props follow the closed-union rule (§3.1) — no new boolean added without checking whether it should be a variant instead

---

## 13. Documenting a Component

Every shipped component gets a doc page with, at minimum:

| Section | Contents |
|---|---|
| Props table | Name, type, default, required?, one-line description — generated from TypeScript types where possible so it can't drift from the implementation |
| Do / Don't examples | At least one correct usage and one common misuse, both rendered, not just described in prose |
| When *not* to use this | The composite/pattern to reach for instead when this component is the wrong fit (e.g. "Don't use `Button` for navigation — use `Link` so `⌘`-click and right-click work") |
| Accessibility notes | Required props for a valid accessible name, keyboard behavior inherited from any headless primitive underneath |
| Composition examples | How it combines with sibling compound-component parts (§4.1) |

A props table with no do/don't examples is a reference, not documentation — it tells a consumer what's possible, not what's correct.

---

## 14. Versioning & Deprecation

| Rule | Spec |
|---|---|
| Breaking prop changes | Semver-major on the component library; never silently repurpose a prop's meaning under the same name |
| Deprecating a prop | Mark with a `@deprecated` JSDoc tag pointing at the replacement, keep it functional for at least one minor-version cycle, and log a dev-only console warning naming the migration |
| Deprecating a whole component | Ship the replacement first, dual-support for a full release cycle, then remove — never delete a component the same release its replacement ships |
| Visual-only changes (token updates propagating through variants) | Not a breaking change to the component API, but treat as a visual-regression risk — screenshot-diff affected components before release |

---

## 15. Anti-Patterns

| Anti-pattern | Symptom | Fix |
|---|---|---|
| The 20-prop `Button` | Every new use case adds another boolean; combinations nobody designed render silently | Closed `variant`/`size`/`tone` unions (§3.1); split into composition (§4) once props exceed ~8 |
| One-off duplicate of a primitive | A screen hand-rolls its own "input with icon" because the shared `Input` didn't support it *this one time* | Add the capability to the shared primitive via a slot, or note in its docs why this case is intentionally out of scope |
| `nth-child` styling from outside the component | A screen's CSS reaches into a composite's internal row structure by position | Expose a slot or a `className` prop scoped to that internal part (§3.5) instead of an external structural selector |
| z-index whack-a-mole | Every new overlay picks a bigger `z-index` than the last one that broke | A single documented z-index scale in [../design-tokens.md](../design-tokens.md), and portaled overlays that manage stacking via a shared layering system, not ad hoc numbers |
| Prop names leaking implementation | `useReactAriaFocusRing` or `radixOpen` appears as a prop name on the app-facing component | Name props for what the consumer is doing (`isOpen`, `autoFocus`), never for which library implements it underneath — swapping the underlying headless library should never be a breaking change |

---

## References

- [./data-display.md](./data-display.md) — the `DataTable`/`ColumnDef` API as a worked example of this section's rules
- [./keyboard-and-power-users.md](./keyboard-and-power-users.md) — focus management, roving tabindex, and keyboard contracts every interactive primitive must satisfy
- [./forms.md](./forms.md) — controlled/uncontrolled field conventions, validation-error prop contracts
- [./overlays.md](./overlays.md) — portal, focus-trap, and dismissal behavior for dialogs/popovers built on headless primitives
- [./app-shell.md](./app-shell.md) — density tokens and layout primitives referenced in §8
- [./states.md](./states.md) — loading/error/empty state design this section's props implement
- [./elegance-playbook.md](./elegance-playbook.md) — restraint heuristics for when a new variant is justified
- [./exemplars.md](./exemplars.md) — annotated component APIs from shipped design systems
- [../patterns/components.md](../patterns/components.md) — the pattern-layer catalog (badges, menus, buttons) this API layer serves
- [../patterns/accessibility.md](../patterns/accessibility.md) — ARIA name/role/value requirements referenced in §11
- [../design-tokens.md](../design-tokens.md) — token layer definitions referenced in §1 and §8
- [../eval/rubrics/rubrics.md](../../eval/rubrics/rubrics.md) — scoring criteria for component-API review

---

*Version: 0.1.0*
