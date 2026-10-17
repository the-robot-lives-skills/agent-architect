# Application UI Cheatsheet

> One page. The rules that prevent 80% of bad app UI, with pointers to the file that explains each. Read this before designing; read the full file when the decision is load-bearing.

## The inversion

Application UI is not marketing UI. The user already decided to be here and returns 40 times a week.

| | Marketing | Application |
|---|---|---|
| Wins by | Persuading | Completing a task fast |
| Body text | 16px | **14px** (13px dense) |
| Content | Centered | **Left-aligned** |
| Color | Brand expression | **~90% neutral**, accent ≤5×/screen |
| Motion | Delight | Causality only, **≤180ms** on frequent actions |
| States | Loaded + a form error | **12+, all designed** |
| Novelty | An asset | **A tax** |

## Order of work

Model → IA → shell → **state matrix** → layout with real data → tokens/components → keyboard+a11y → render+lint → score.

The state matrix goes **before** layout. It changes the layout. → [states.md](./states.md)

## Spacing — the highest-leverage fix

Four tiers, each meaning something. Inter-group gap ≥ **2×** intra-group gap.

```
4px  parts of one thing (icon↔label)
8px  siblings in a group (rows, fields)
24px between groups
48px between sections
```

Uniform `gap-4` everywhere is the #1 tell of generated UI. → [elegance-playbook.md §3](./elegance-playbook.md#3-spacing-the-single-highest-leverage-fix)

## Color

- **90 / 7 / 3** — neutral / muted / accent
- Tint the neutral ramp toward the brand hue (2-8% chroma). Pure gray reads generic
- Red/amber/green are **semantic only** — never decorative
- Encode **good/bad, not up/down** (a rising error rate is not green)
- Dark mode is **re-derived, not inverted**; elevation by lightness, shadows are invisible on dark
- Body ≥4.5:1, UI/borders ≥3:1, in both themes → [elegance-playbook.md §4](./elegance-playbook.md#4-color-restraint-with-one-loud-moment)

## Type

5-7 steps total. 14px default. Emphasis via **weight + color**, not size. Numerics right-aligned with `tabular-nums`. Prose ≤75ch. Never below 12px; inputs never below 16px (iOS zooms). → [elegance-playbook.md §5](./elegance-playbook.md#5-typography-in-product-ui)

## Surfaces

Pick **one** separation strategy per surface — space, line, or fill. Border + shadow + tint on the same card is the noise signature.

Shadows mean **elevation**, not importance. Static cards get a border, not `shadow-md`. Radius scales with element size; inner radius = outer − padding. → [elegance-playbook.md §6](./elegance-playbook.md#6-depth-borders-and-surfaces)

## Hierarchy

- **One primary action per view.** Everything else outlined, ghost, or in overflow
- Chrome (nav + header + toolbars) < **25% of viewport** at 1440×900
- Squint test: content first, primary action second, everything else texture
- Sample 5 vertical edges → they should resolve to 2-3 x-positions → [elegance-playbook.md §7](./elegance-playbook.md#7-hierarchy-making-the-eye-land-correctly)

## The twenty tells (abridged)

Uniform gaps · card-wrapping everything · `shadow-md` on static content · three equal cards · purple→blue gradient · everything bold · gray-500 body text · emoji as icons · one radius for all · full-width prose · centered app content · same-weight buttons · placeholder-as-label · spinner on blank page · lorem/John Doe survived · alert colors used decoratively · hover-only affordances · columns that all shrink together · slow animation on frequent actions · icon-only buttons with no name. → [elegance-playbook.md §2](./elegance-playbook.md#2-the-twenty-tells)

## States — design these before the happy path

`empty-first-run` · `empty-no-results` · `empty-filtered` · `loading-initial` · `loading-more` · `refreshing` · `saving` · `error-fetch` · `error-permission` · `not-found` · `offline` · `degraded` · `over-quota`

- Loading = **skeleton matching the final layout**, not a centered spinner. Delay spinners ~200-300ms
- Errors say: what happened + why + what to do + an error id
- First-run empty **teaches**; no-results empty offers to **relax the filter** — and never apologizes → [states.md](./states.md)

## Surface choice

| Need | Use |
|---|---|
| Short label | Tooltip (never interactive) |
| Small contextual choice | Popover / menu |
| Focused single task, blocks the flow | Modal (never stacked) |
| Detail beside a list, deep-linkable | Drawer |
| Substantial content, shareable link | Page |

Prefer **undo over confirm**. Type-to-confirm only for irreversible + high blast radius. → [overlays.md](./overlays.md), [forms.md](./forms.md)

## Data views

Table when attributes are comparable and homogeneous; cards only when the image matters. Sticky header, right-aligned tabular numerics, column min-widths, a priority order for hiding. **Every filter, sort, tab, page, and open panel goes in the URL.** → [data-display.md](./data-display.md)

## Density

| Context | Row | Body |
|---|---|---|
| Consumer, occasional | 48-56px | 15-16px |
| Standard SaaS | 40-44px | 14px |
| Operator console | 28-32px | 13px |

Drive it with `[data-density]` tokens, not hardcoded values. Measure "rows visible without scrolling." → [elegance-playbook.md §8](./elegance-playbook.md#8-density-and-the-content-to-chrome-ratio)

## Microcopy

Sentence case. No exclamation points. Second person, active, present. Buttons name their outcome ("Create invoice", not "Submit"). Confirmations name the object and the consequence. Never blame the user. Numbers, not adjectives. → [elegance-playbook.md §9](./elegance-playbook.md#9-microcopy-is-interface)

## Motion

Hover 80-120ms · menus 120-160ms · modals 200-260ms · **exit faster than enter** · `transform` and `opacity` only · honor `prefers-reduced-motion`. → [elegance-playbook.md §10](./elegance-playbook.md#10-motion-that-earns-its-place)

## Before you call it done

- [ ] Render it and **look at it** — light + dark, 1440/768/375 → [render-and-critique.md](./render-and-critique.md)
- [ ] `node scripts/design-lint-cli.mjs <url>` — 0 failures
- [ ] Hostile data loaded (200-char names, CJK, RTL, nulls, 0/1/250 rows)
- [ ] Top 3 tasks completed **keyboard-only**, focus visible throughout
- [ ] Refresh mid-task preserves filters, sort, tab, panel
- [ ] Score ≥7.0 → [../eval/rubrics/app-ui-rubric.md](../../eval/rubrics/app-ui-rubric.md)

## Where to go next

[index.md](./index.md) routes by screen archetype · [exemplars.md](./exemplars.md) finds precedent · [elegance-playbook.md](./elegance-playbook.md) is the full corrective reference.

---
*Version: 0.1.0*
