# App Starter Kit

A copy-paste token layer and seven components that encode the rules in
[`../../references/app/elegance-playbook.md`](../../references/app/elegance-playbook.md)
and the component contracts in
[`../../references/worked-example-ops-console.md` §9](../../references/worked-example-ops-console.md).

This is **copy-in, not a dependency**. There is no package, no build step, and
no runtime beyond React. You own the files the moment you paste them, and you
are expected to edit them.

## What is here

```
app-starter/
  tokens.css                  the whole design system: color, space, type, depth, motion, density
  components/
    components.css            styles for everything below — uses only tokens.css variables
    StatusDot.tsx             status as dot + always-present text label
    PageHeader.tsx            one header shape for every record page
    EmptyState.tsx            required `variant` — no undesigned empty states
    ConfirmDialog.tsx         copy formula enforced by the prop types
    DataTable.tsx             generic dense table, controlled sort + selection
    FilterBar.tsx             URL-shaped filter state, applied count, one-click Clear
    AppShell.tsx              sidebar + rail + top bar, one scroll container
```

## How to copy it in

1. Copy `app-starter/` into your project — `src/ui/` is a good home.
2. Import the token layer **once**, before anything else:
   ```ts
   import './ui/tokens.css';
   import './ui/components/components.css';
   ```
3. Set the density and theme attributes on `<html>` (both optional; the
   defaults are `comfortable` and system theme):
   ```html
   <html data-density="comfortable" data-theme="dark">
   ```
4. Import components directly. Everything is a named export with a default
   alias, and every type is exported alongside it:
   ```tsx
   import { DataTable, type Column } from './ui/components/DataTable';
   ```

There is no barrel `index.ts` on purpose — deep imports keep the dependency
graph honest and make it obvious when a file is unused.

## Which rule each file embodies

| File | Playbook rule | What it enforces |
|---|---|---|
| `tokens.css` — neutral ramp | §4.2 Build the neutral ramp first | 11 OKLCH steps tinted toward `--brand-hue`; no pure gray anywhere |
| `tokens.css` — accent + status | §4.1 ratio, §4.3 semantic color | ~90/7/3 neutral/muted/accent; red/amber/green reserved for meaning |
| `tokens.css` — dark blocks | §4.4 Dark mode is not an inversion | Re-derived ramp, elevation by lightness, accents desaturated ~15% |
| `tokens.css` — spacing tiers | §3.2 The four-tier rhythm | Each tier carries a documented meaning; inter-group ≥ 2× intra-group |
| `tokens.css` — type scale | §5.1 A product type scale is short | 6 steps, 14px default, `.tabular` for numerics |
| `tokens.css` — radius scale | §6.4 Radius scale | 4/6/9/12/full — radius scales with element size |
| `tokens.css` — elevation | §6.2 Shadows describe elevation | Level 0 is `none`; layered soft + contact shadows above that |
| `tokens.css` — motion | §10 Motion that earns its place | 120–160ms in, 100ms out, `prefers-reduced-motion` collapses all of it |
| `tokens.css` — `[data-density]` | §8 Density and content-to-chrome | Density is a user preference driven by `--row-h`/`--cell-px`/`--font-body` |
| `tokens.css` — focus ring | §12 Details that signal craft | One ring token, `:focus-visible` globally, never removed |
| `components/StatusDot.tsx` | §4.3 "never rely on color alone" | The label is always in the DOM — visible or visually hidden |
| `components/PageHeader.tsx` | §7.2 one primary action, §7.3 chrome loses | One `primaryAction` slot; everything else goes to `overflow` |
| `components/EmptyState.tsx` | §13 Pass 5, `../../references/app/states.md` §2.2 | Required `variant` splits first-run from no-results from error from forbidden |
| `components/ConfirmDialog.tsx` | §9 "name the object and the consequence" | `object` + `consequence` are required props; `confirmText` gates type-to-confirm |
| `components/DataTable.tsx` | §8 density, tell #18, `../../references/app/data-display.md` §2.3 | Column `priority` drives responsive drop; sticky header; skeleton, not spinner |
| `components/FilterBar.tsx` | §12 "preserve state on refresh" | Value + `onChange` only, so the host can make the URL the source of truth |
| `components/AppShell.tsx` | §7.3 chrome < 25% of viewport | 240px → 56px rail, persisted; exactly one scroll container |
| `components/components.css` — `.dt` | worked example §6.3 | The dense table CSS verbatim: 32px header, no zebra, tabular numerics |

## What to change

- **`--brand-hue`** (top of `tokens.css`). One number retints the whole neutral
  ramp and the accent. That is the intended branding surface.
- **Density default.** Ship `compact` for an operator console, `spacious` for a
  consumer app. Expose it as a user preference either way.
- **Type scale sizes** if your typeface runs large or small on the x-height.
- **Nav icons, labels, routes** in `AppShell` — the `icon` prop is deliberately
  a `ReactNode` so you bring your own single icon family.
- **`Status` union** in `components/StatusDot.tsx` — your domain's states, not deployments'.
  Keep it a closed union; do not widen it to `string`.

## What NOT to change

- **`EmptyState.variant` stays required.** It is the reason the component
  exists. Making it optional restores the failure mode it was built to prevent:
  a list that ships with only the populated case designed. The four variants
  have different jobs — first-run teaches, no-results returns you to data,
  error offers a retry, forbidden explains access — and collapsing them into one
  "no data" screen is the specific bug.
- **`ConfirmDialog.object` and `.consequence` stay required.** They make
  "Are you sure?" unrepresentable. If a caller has nothing to put in
  `consequence`, the action probably does not need a confirm at all — it needs
  an undo window.
- **`DataTable.empty` stays required** for the same reason, and `Column.priority`
  stays required because a table without a documented drop order becomes
  unreadable at every width rather than at one.
- **`DataTable`'s roving tabindex.** Making every row tabbable puts 250 stops
  between the table and the next control. Exactly one row is tabbable; arrows
  (and `j`/`k`) move within.
- **The single scroll container in `AppShell`.** Adding `overflow: auto` to an
  inner region is how you get two scrollbars and a sticky header that scrolls.
- **Literal values in `components/components.css`.** If you need a color, size, or duration
  that is not a token, add the token — do not inline the value.

## Stress-test it before you believe it

Seed every screen from [`../hostile-fixtures/hostile-data.json`](../hostile-fixtures/hostile-data.json)
rather than from tidy sample data. Roughly half of layout failures surface the
moment the default fixture contains a 200-character name and a null.
