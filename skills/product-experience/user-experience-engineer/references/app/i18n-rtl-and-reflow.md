# Internationalization, RTL & Reflow

> The layout must survive content and viewports you did not design for — translated strings, right-to-left scripts, and zoom/reflow are one problem: dense app UI hard-codes size, direction, and format assumptions that break the instant real users show up.

## Table of Contents

- [1. String Growth](#1-string-growth)
- [2. Pseudo-localization](#2-pseudo-localization)
- [3. Concatenation Is a Bug](#3-concatenation-is-a-bug)
- [4. Formatting: Dates, Numbers, Names, Addresses](#4-formatting-dates-numbers-names-addresses)
- [5. Right-to-Left Layout](#5-right-to-left-layout)
- [6. Fonts for i18n](#6-fonts-for-i18n)
- [7. Zoom & Reflow (WCAG 1.4.4, 1.4.10)](#7-zoom--reflow-wcag-144-1410)
- [8. Text Spacing Override (WCAG 1.4.12)](#8-text-spacing-override-wcag-1412)
- [9. Test Matrix & Checklist](#9-test-matrix--checklist)
- [References](#references)

---

## 1. String Growth

> English is the shortest major language for most UI strings. Every other locale is
> a growth test your layout has to pass, and CJK is a *legibility* test disguised as
> a shrink test. For the underlying type scale see [../typography.md](../typography.md).

English-authored UI strings are a worst-case-for-space baseline in some directions and a worst-case-for-density baseline in others. Neither end is safe to assume.

| Language | Typical expansion vs. English | Where it bites first |
|---|---|---|
| German | +30–35% | Compound nouns in nav labels, button text |
| Finnish | +30–40% | Agglutinated forms in table headers, filter chips |
| French, Spanish, Portuguese | +15–25% | Buttons, tabs, form labels |
| Russian, Polish, other Slavic | +15–20% | Badges, status pills, breadcrumb segments |
| Arabic | +20–25% (plus RTL, §5) | Icon-adjacent labels, toolbar buttons |
| Japanese, Chinese, Korean (CJK) | −30% character count, but each glyph needs a **larger square** and taller line-height | Small badge/caption text becomes illegible before it becomes tight |

Short English source strings (1–2 words: "Save", "New", "Edit") are the highest-risk case in percentage terms — "Save" (4 chars) becoming "Enregistrer" (11 chars) is a 175% increase even though the absolute delta is small. Never estimate expansion from long strings and assume short ones scale the same way.

### 1.1 Where growth breaks first (in order of fragility)

1. **Icon buttons with a label** — a 64px button sized to "Edit" cannot hold "Bearbeiten".
2. **Tab strips** — fixed-width tabs truncate or wrap unpredictably; five tabs that fit in English may need to become a scrollable strip or a `<select>` at narrow widths in German.
3. **Table column headers** — a 96px "Status" column header does not fit "Toestand" plus a sort icon.
4. **Nav rail / sidebar labels** — labels sized in the design mock, not measured against the actual translation catalog.
5. **Badges & status pills** — fixed-width pill components clip or ellipsize the state label, which is often the single piece of information the pill exists to show.
6. **Buttons in a fixed-width dialog footer** — two 120px buttons side by side leave no room for expansion; they either wrap awkwardly or overflow the dialog edge.

### 1.2 Design rules

**Do:**
- Size controls to the **longest realistic translation**, not the English source. Pull real strings from the translation catalog before finalizing a component's min-width, not from a placeholder.
- Let button and tab text wrap, or set `min-width` by character count (`ch` units) with room to spare, rather than a fixed pixel width.
- Use `white-space: normal` on buttons by default; reserve `nowrap` for labels you have verified fit in every shipped locale.
- Test every dense screen at **+40%** string length before sign-off — a simple pseudo-localization pass (§2) gets you there without waiting on real translations.
- Prefer icon + short label over label-only where space is fixed (a toolbar), but never icon-only for anything that isn't a globally recognized glyph (see §5 for which icons don't travel).

**Don't:**
- Size a container to fit the English string with no slack ("it fits in the mock" is not a spec).
- Put translated text inside a fixed-width badge, chip, or circular avatar-adjacent label.
- Assume CJK saves space — it saves *character count*, not visual width, because CJK glyphs need to render larger to stay legible (§6).
- Ellipsize a label that is the only differentiator between two adjacent controls (two truncated statuses that both read "Pend…" are worse than no truncation).

---

## 2. Pseudo-localization

Pseudo-localization substitutes every translatable string with a synthetic variant before real translations exist, so layout bugs surface in engineering, not in a translator's bug report three sprints later.

A pseudo-locale transform typically does three things at once:

1. **Expands length** — pad every string by ~30–40% with accented filler so growth-related breakage (§1) shows up immediately.
2. **Accents characters** — replace ASCII letters with accented look-alikes (`Save` → `[Ŝàvé]`) so any string that bypassed the translation pipeline (hard-coded, concatenated, pulled from an API without a key) stands out in plain ASCII against everything else.
3. **Brackets each string** — wrap the whole value in `[…]` so truncation and concatenation bugs are visible: a bracket that's missing, or that shows up in the middle of a sentence, means the string was assembled from fragments (§3) or truncated mid-string.

```
Source:  "Save changes"
Pseudo:  "[Ŝàvé çhàñgéš – ẐŴ]"
```

### 2.1 Where to wire it in

- A build-time or runtime locale (`en-XA`-style) toggled by an env var or query param, backed by the same i18n library used for real locales — not a separate hack.
- CI: run the visual regression / Cypress suite once against the pseudo-locale on every PR that touches UI strings or layout. Failures here are cheaper than a translation-vendor bug report.
- Design review: request a pseudo-localized build alongside the English one before sign-off on any new screen — catching a fixed-width badge in review costs a CSS change; catching it after 40 languages ship costs 40 tickets.

---

## 3. Concatenation Is a Bug

Assembling a sentence from translated fragments and interpolated nouns breaks under any language whose word order, agreement, or pluralization differs from English — which is most of them.

**Don't:**
```js
// Word order, capitalization, and spacing are all English-specific assumptions.
const message = t("user") + " " + t("added") + " " + count + " " + t("items");
```

**Do:**
```js
// One template string with named placeholders; the translator controls word order.
const message = t("user_added_items", { user: userName, count });
```

### 3.1 Pluralization — use ICU plural rules, not `count === 1`

`count === 1 ? "item" : "items"` is an English-only rule. Slavic languages have distinct forms for 1, 2–4, and 5+; Arabic has six plural categories (zero, one, two, few, many, other). Use the ICU MessageFormat plural syntax and let the i18n library select the category for the active locale:

```
{count, plural,
  =0    {No items}
  one   {# item}
  other {# items}
}
```

The translator supplies the `few`/`many`/`two` branches for languages that need them; the application code never branches on count itself.

### 3.2 Gendered and ordinal forms

- Gendered agreement (an adjective or past participle that changes with the subject's gender) cannot be parameterized with a plain string substitution — it needs `select` formatting (`{gender, select, male {…} female {…} other {…}}`) or, better, phrasing that avoids the agreement entirely ("Your report is ready" instead of "He/She finished the report").
- Ordinals (`1st`, `2nd`, `3rd`) are not just a suffix swap — use `Intl.PluralRules` with `type: "ordinal"` and let each locale supply its own ordinal indicator (many languages use none, or a period, or a different suffix per gender/case).

### 3.3 Never translate by interpolating UI nouns

`t("delete_x", { x: "the project" })` where `"the project"` is itself a hard-coded English noun defeats the purpose — every locale is now stuck with an English noun mid-sentence. Every noun that can appear in a sentence needs its own translation key, and the sentence template needs a named placeholder for it, not a raw string.

---

## 4. Formatting: Dates, Numbers, Names, Addresses

**Never hand-format a date, number, currency, or name with template literals or manual string math.** Every one of these has locale-specific rules that a hard-coded format string cannot express, and the `Intl` API — built into every modern JS runtime — already implements them correctly.

### 4.1 Dates & times

```js
// Don't: `${mm}/${dd}/${yyyy}` — MDY is a US-only convention.
// Do:
new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(date);
// "March 14, 2026" (en-US) · "14. März 2026" (de-DE) · "2026年3月14日" (ja-JP)

new Intl.DateTimeFormat(locale, {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: userTimeZone,
}).format(date);
```

**Timezone display rules for apps:**
- Always state the zone explicitly when a time is shown outside the user's own context (a shared report, a support ticket, an audit log) — "3:00 PM" is meaningless across a support handoff.
- Prefer the **viewer's local timezone** for the primary display; put the **absolute UTC (or server) time in a tooltip/`title`** so a shared screenshot or a cross-timezone conversation can reconcile it.
- Relative time ("4m ago") is fine for recency but must degrade to an absolute, zoned timestamp on hover/focus — never the only representation.
- Never hardcode a date format string (`MM/DD/YYYY`, `DD.MM.YYYY`); always resolve it from `Intl.DateTimeFormat` with the active locale.

### 4.2 Numbers, currency, percentages, units

```js
new Intl.NumberFormat(locale).format(1234567.5);
// "1,234,567.5" (en-US) · "1.234.567,5" (de-DE) · "12,34,567.5" (en-IN)

new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" }).format(42.5);
// "€42.50" (en-US) · "42,50 €" (de-DE)

new Intl.NumberFormat(locale, { style: "percent" }).format(0.256);
// "26%" — Intl rounds; don't pre-round and re-format.

new Intl.NumberFormat(locale, { style: "unit", unit: "kilometer" }).format(5);
// "5 km" (en-US) · "5 км" is a translation, not a formatting concern — unit *codes* still localize their symbol/spacing.
```

- Decimal and thousands separators are swapped between locales (`1,234.5` vs `1.234,5`) — never split on `.` or `,` in application logic; parse with the same `Intl` machinery or keep the numeric value, never the formatted string, as the source of truth.
- Currency symbol position, spacing, and whether the currency code or symbol is shown at all vary by locale even for the same currency — let `Intl.NumberFormat` place it.

### 4.3 Name order & address shape

- Name order is not universally "given family": many East Asian locales default to family-name-first, and some cultures use a single mononym or omit a middle name field entirely. Store `givenName`/`familyName` (or a single `displayName`) rather than `firstName`/`lastName`, and format the full name for display via a locale-aware name formatter rather than concatenating `firstName + " " + lastName`.
- Address shape (line order, presence/absence of a state/province field, postal code position before or after the city) is not a single global template — use a per-country address schema (libraries like Google's address data exist for this) rather than one fixed form layout.
- Phone numbers: store E.164 (`+14155551234`), display via a locale-aware formatter (e.g., `libphonenumber`), and never assume a fixed digit count or grouping.

---

## 5. Right-to-Left Layout

Arabic, Hebrew, Persian, and Urdu read right-to-left. RTL is not a stylesheet swap of `left`/`right` — some elements mirror, some deliberately do not, and getting either one wrong reads as broken to native users.

### 5.1 What mirrors

| Element | Mirrors? | Why |
|---|---|---|
| Overall layout direction (nav, content, sidebar position) | Yes | The reading flow itself is RTL |
| Primary nav position (left → right) | Yes | Nav sits at the *start* of the inline axis, which flips |
| Back / forward / next / previous chevrons | Yes | "Back" points toward where the user came from in reading order |
| Progress indicators (steppers, progress bars) | Yes | Progress flows in reading direction |
| Sliders | Yes | Min-to-max follows reading direction |
| Disclosure carets on collapse/expand (when paired with directional text flow) | Yes, if directional | Chevron-right meaning "more/forward" flips with reading direction |

### 5.2 What does NOT mirror

| Element | Mirrors? | Why |
|---|---|---|
| Clock icons / clock faces | No | Clockwise is a physical convention, not a reading-direction convention |
| Media play button (▶) | No | Play always points toward "forward in time," which is a universal media convention, not a text-direction one |
| Checkmarks, X marks | No | Universal state glyphs, not directional |
| Logos & brand marks | No | Identity marks are fixed regardless of reading direction |
| Phone numbers | No | Digits are always read left-to-right even embedded in RTL text (handled by bidi isolation, §5.4) |
| Source code, file paths, URLs | No | LTR content embedded in RTL UI; isolate, don't mirror |
| Charts with a time axis | No | Time conventionally flows left-to-right in a chart regardless of UI direction — mirroring it makes trend lines read backwards |

### 5.3 CSS logical properties, not LTR/RTL stylesheets

Writing two stylesheets (or `[dir="rtl"] { left: auto; right: 16px; }` overrides scattered through the codebase) is the wrong mechanism — it duplicates every spacing/alignment rule and drifts. Use **logical properties**, which resolve automatically based on `dir`:

```css
/* Don't: physical properties require an RTL override for every rule. */
.card {
  margin-left: 16px;
  padding-right: 24px;
  text-align: left;
  border-left: 2px solid var(--accent);
}

/* Do: logical properties flip automatically with `dir`. */
.card {
  margin-inline-start: 16px;
  padding-inline-end: 24px;
  text-align: start;
  border-inline-start: 2px solid var(--accent);
}
```

| Physical | Logical equivalent |
|---|---|
| `margin-left` / `margin-right` | `margin-inline-start` / `margin-inline-end` |
| `padding-top` / `padding-bottom` | `padding-block-start` / `padding-block-end` |
| `left` / `right` (positioning) | `inset-inline-start` / `inset-inline-end` |
| `text-align: left` | `text-align: start` |
| `border-left` | `border-inline-start` |
| `width` constraints on inline axis | unaffected — logical properties matter for the axis that flips |

### 5.4 `dir` attribute placement & bidi isolation

- Set `dir="rtl"` (or `"ltr"`) on `<html>` for the whole-document case; set it on a container element when a single view mixes both (a message thread with LTR and RTL messages interleaved).
- **User-generated names, handles, and free-text values embedded inside a fixed UI sentence** need bidirectional isolation so they don't distort the surrounding sentence's direction: wrap them in `<bdi>` or apply `unicode-bidi: isolate` in CSS.

```html
<!-- Without isolation, an RTL name can visually reorder the whole sentence. -->
<p>{userName} added 3 comments</p>

<!-- With isolation, the name's own direction is contained. -->
<p><bdi>{userName}</bdi> added 3 comments</p>
```

- Numbers, code snippets, and URLs inside RTL prose are LTR runs; they render correctly by default because Unicode's bidi algorithm treats digits and Latin script as LTR runs, but wrap anything algorithmically ambiguous (a mixed alphanumeric ID) in `<bdi>` if it visually reorders in testing.

### 5.5 Tables and numeric columns in RTL

- Table structure mirrors (row-start is visually on the right), but **numeric columns stay right-aligned in their own reading direction** — right-aligned numbers in an RTL table sit at the visual *left* edge of the cell relative to LTR conventions, which is correct: alignment should track the number's own directionality (numbers are LTR runs), not blindly follow the table's mirrored layout.
- Column order (identity → status → metrics → actions, per [./data-display.md](./data-display.md) §4.1) still mirrors with the table; only the numeral rendering inside a cell stays LTR.
- Sort and filter icons in a header mirror position with the row but keep their internal glyph orientation neutral (an up/down sort arrow does not flip; a "move right" reorder icon does).

---

## 6. Fonts for i18n

| Requirement | Detail |
|---|---|
| Script coverage | Verify the shipped font actually has glyphs for every script in scope (Latin+Cyrillic+Greek is common; Arabic, Hebrew, Thai, Devanagari, CJK are frequently missing from a "modern sans" webfont) — check the font's coverage table, don't assume |
| Fallback stack per script | Define an explicit fallback per script rather than relying on the browser's default: e.g. Latin → brand font, Arabic → a font with matching weight/x-height, CJK → the OS default (Noto Sans CJK / system UI font) rather than shipping a multi-megabyte CJK webfont |
| CJK line-breaking | CJK text has no spaces between words — the browser's default line-breaking (`line-break: normal`) already handles most cases, but avoid `white-space: nowrap` and manual `<br>` insertion for CJK strings, and use `word-break: normal` rather than `break-all`, which fragments words mid-character-cluster in some scripts |
| Arabic/Hebrew vertical metrics | Arabic and Hebrew glyphs have taller ascenders/descenders and connecting strokes (Arabic) that need more vertical room than Latin text at the same font-size — **increase `line-height`** for RTL scripts (a Latin `line-height: 1.4` often needs `1.6–1.8` for Arabic) or text clips/overlaps |
| Variable-font subsetting | Subset by script/unicode-range so a Latin-only page doesn't download Cyrillic+Greek+Arabic glyph data; serve per-script `unicode-range` `@font-face` blocks so the browser only fetches the subset actually used |
| Load strategy | `font-display: swap` for the primary script; preload the script actually needed for the active locale (don't preload a Latin font for a page rendering in `ar-SA`) |

---

## 7. Zoom & Reflow (WCAG 1.4.4, 1.4.10)

> This section states the two most-violated success criteria in dense app UI precisely,
> because "make it responsive" is not a testable requirement and these are.

### 7.1 The requirements, precisely

- **1.4.4 Resize Text (AA):** text must be resizable up to **200%** without loss of content or functionality, using the browser's **text-only zoom**, without requiring horizontal scrolling for text content.
- **1.4.10 Reflow (AA):** content must reflow to a single column at a viewport width of **320 CSS px** (the equivalent of 400% zoom on a 1280px-wide design) with **no two-dimensional scrolling** — vertical scroll is fine and expected; horizontal scroll is a failure, *except* for content whose nature genuinely requires a fixed 2D layout: data tables, complex diagrams, code blocks with long lines, and video/maps. That exception must be scoped to the specific element (a table's own `overflow-x: auto` container), never to the page.

### 7.2 Why dense app UI fails this by default

| Cause | Effect at 400% width equivalent |
|---|---|
| Fixed-height rows (`height: 40px` on a table row or list item) | Text wraps within the row and gets clipped by the fixed height |
| `px` units in media queries and component widths | Breakpoints don't track the effective viewport when zoom (not window width) is the mechanism |
| Absolutely positioned chrome (a toolbar pinned with `position: absolute; right: 0`) | Overlaps reflowed content instead of stacking with it |
| `overflow: hidden` used to "clip" a card or panel to a fixed size | Silently truncates content that should have grown the container |
| Sticky headers/toolbars that assume a fixed viewport height | At 400%, a sticky header + sticky sub-nav + sticky filter bar can consume the entire 320px-equivalent viewport, leaving zero rows visible |

### 7.3 Fixes

**Do:**
- Use `rem` for type and spacing so **browser text-zoom** (which scales the root font-size) scales layout proportionally instead of clipping fixed-pixel boxes.
- Use container queries (`@container`) for component-level responsiveness instead of only viewport media queries — a card inside a narrowed sidebar needs to reflow independently of the window width.
- Constrain text measure with `max-width: 60ch` rather than a pixel width, so line length stays readable at every zoom level without an arbitrary cutoff.
- Let dense UI **collapse its chrome** at small effective widths exactly as it would at a small physical viewport — a sidebar that collapses to a rail at 768px physical width must also collapse when 400% zoom produces an equivalent 320px effective width. Treat "effective viewport" and "physical viewport" as the same input to your responsive logic.
- Reserve the two-dimensional-scroll exception for genuinely 2D content — a data table with `overflow-x: auto` inside its own scroll container ([./data-display.md](./data-display.md) §2) — and document that exception; don't let it become the default excuse for un-reflowed chrome.

**Don't:**
- Set `height` on a row or card that contains text; use `min-height`.
- Position primary chrome with `position: absolute` and fixed pixel offsets when it needs to coexist with reflowed content; use flow layout or `sticky` with a bounded height budget (§7.2 of [./app-shell.md](./app-shell.md) — chrome budget ≤25% of viewport height applies doubly hard at 400% zoom).
- Clip a container with `overflow: hidden` as a substitute for correct sizing.

### 7.4 How to actually test — three different code paths

Zoom, viewport width, and OS text scaling are **not the same mechanism** and can pass or fail independently. Test all three:

1. **Browser zoom** (`Cmd/Ctrl +`, up to 400%) — scales the whole page including images and layout; exercises 1.4.10 directly. Available in every browser's native zoom.
2. **DevTools responsive width** (resize the viewport to 320px at 100% zoom) — exercises the same breakpoint but via a genuinely narrow physical viewport, which can behave differently from a zoomed wide viewport if any code branches on `window.innerWidth` vs. a zoom-derived metric.
3. **OS-level text-size scaling** (macOS/iOS Dynamic Type, Android font scale, Windows text size) — scales only text, not chrome or images, and exercises 1.4.4's "text-only zoom" clause specifically; a layout that survives browser zoom can still clip when only the font size grows and the container doesn't.

A layout that passes #1 but not #2 usually has a `window.innerWidth`-driven breakpoint instead of a CSS media query. A layout that passes #1/#2 but not #3 usually has fixed-height text containers.

---

## 8. Text Spacing Override (WCAG 1.4.12)

Users may override text spacing via a user stylesheet or extension; the app must remain functional and non-clipped under these exact values without requiring the app to implement them — they are imposed externally:

| Property | Required minimum |
|---|---|
| Line height | 1.5× font size |
| Space between paragraphs | 2× font size |
| Letter spacing | 0.12× font size |
| Word spacing | 0.16× font size |

**Test with the bookmarklet technique**: inject a stylesheet applying exactly these values (`* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; margin-bottom: 2em !important; }`) site-wide and check for:

- Text clipped by a fixed-height container (the row/card fixed-height problem from §7.2, resurfacing under spacing rather than zoom).
- Overlapping text where line-height increases inside a container with `overflow: hidden`.
- Icons or badges that no longer vertically center against the now-taller line box.

Fixed-height text containers are the common root cause behind failures in §7 (zoom), §8 (spacing), and CJK line-height (§6) — the same underlying rule (never `height` a text container; always `min-height`) fixes all three.

---

## 9. Test Matrix & Checklist

| Threat | Representative test |
|---|---|
| String growth | Pseudo-localize at +40%; check buttons, tabs, table headers, badges, nav labels for clipping/wrap |
| Concatenation | Grep source for string concatenation feeding user-visible text; verify every plural uses ICU `plural`, not `=== 1` |
| Date/number formatting | Render every date, currency, and number through `Intl.*`; snapshot test at ≥3 locales including one with a different decimal separator |
| Timezone | Verify every timestamp states its zone (label or tooltip) and that a shared/report timestamp shows absolute UTC |
| RTL layout | Flip to `ar` or `he`; verify nav/chevrons/progress mirror and clocks/media/checkmarks/charts do not |
| RTL CSS mechanism | Grep for physical properties (`margin-left`, `text-align: left`) in shared layout components; should be logical properties |
| Bidi isolation | User-generated name/handle inside a templated sentence renders correctly when the name is RTL and the sentence is LTR (or vice versa) |
| Font coverage | Render a string in every shipped script; confirm no tofu (missing-glyph boxes) and Arabic/Hebrew line-height is visibly taller than Latin |
| Zoom 200% | Browser text-zoom to 200%; every action remains reachable with no horizontal scroll on text content |
| Reflow 400%/320px | DevTools width to 320px; single-column reflow, no 2D scroll except documented tables/diagrams |
| OS text scaling | Set OS text size to largest; no clipped or overlapping text |
| Text spacing override | Bookmarklet spacing values applied; no clipped or overlapping text |

### Section checklist

- [ ] No control is sized to fit only the English string
- [ ] Every user-facing sentence is a single template with named placeholders — zero runtime string concatenation
- [ ] All plurals use ICU `plural` categories, not an equality check on count
- [ ] All dates, numbers, currency, and units render through `Intl.*`
- [ ] Every displayed timestamp states or exposes its timezone
- [ ] Pseudo-localization build available in CI and design review
- [ ] RTL verified against the mirror/no-mirror table in §5, not just flipped wholesale
- [ ] Shared layout components use logical CSS properties, not `left`/`right`/`text-align: left`
- [ ] User-generated text embedded in templated sentences is bidi-isolated (`<bdi>`)
- [ ] Fonts verified for glyph coverage per shipped script; RTL scripts get increased `line-height`
- [ ] Zoom to 200%, DevTools width to 320px, and OS text scaling all tested independently
- [ ] Text-spacing override bookmarklet tested on every dense/data-heavy screen

---

## References

- [../typography.md](../typography.md) — base type scale, line-height, and measure that this file's zoom/RTL rules build on
- [../design-tokens.md](../design-tokens.md) — spacing and size tokens; convert to `rem`/`ch` per §7.3
- [../patterns/layout.md](../patterns/layout.md) — grid systems this file's reflow rules apply to
- [../patterns/responsive.md](../patterns/responsive.md) — breakpoint system and container queries
- [../patterns/accessibility.md](../patterns/accessibility.md) — focus management and landmark rules referenced for RTL nav
- [./app-shell.md](./app-shell.md) — chrome budget and sticky mechanics that zoom/reflow stress hardest
- [./data-display.md](./data-display.md) — the documented two-axis-scroll exception for tables
- [../eval/rubrics/accessibility-audit.md](../../eval/rubrics/accessibility-audit.md) — audit procedure covering 1.4.4, 1.4.10, 1.4.12
- [../eval/rubrics/app-ui-rubric.md](../../eval/rubrics/app-ui-rubric.md) — scoring criteria this file's checklist feeds

---

*Version: 0.1.0*
