# Hostile Fixtures

`hostile-data.json` is a deployments-style fixture set built to break layouts.

## Why this exists

Roughly half of the layout failures a UI will ever have surface the instant
hostile data is the **default** seed rather than a special test you run once.
`Lorem ipsum`, `John Doe`, and three tidy rows will pass every review and then
fail on the first real customer whose service name is 200 characters, whose
name contains a combining diacritic, or whose optional field is `null`.

The rule this file encodes: **design against ugly data from the first render.**
Point your dev server, your component stories, and your screenshot tests at this
file. If a screen looks right with `hostile-data.json` loaded, it will look
right in production. If you only ever see `many[14..249]` — the deliberately
boring rows — you have learned nothing.

## Shape

| Key | Contents | Use it for |
|---|---|---|
| `fields` | Per-field contract, including which fields may be null or empty | Writing the TypeScript row type honestly |
| `empty` | 0 rows | The `first-run` empty state |
| `single` | 1 row — the 200-character name | Singular/plural copy, "1 item" not "1 items" |
| `few` | 3 rows — CJK, all-nulls, whitespace-only | The common case that hides most bugs |
| `many` | 250 rows — the 14 pathological rows first, then 236 ordinary ones | Scroll, sticky header, pagination, virtualization |

Every row carries a `case` label, and each pathological row carries a `note`
naming what it breaks.

## Case → failure it detects

| `case` | Fixture value | Layout failure it surfaces |
|---|---|---|
| `long-name-200` | 200-char hyphenated service name | Cell without `max-width` + ellipsis blows the column; header wraps to two lines; flex sibling gets squeezed to zero |
| `cjk` | `検索インデックス` | No word-space break opportunities — `word-break: normal` overflows; CJK glyphs are taller, so a fixed `--row-h` clips |
| `rtl-arabic` | `بوابة-واجهة-برمجة` | Bidi reordering: an LTR sha next to RTL text renders in a surprising order; icon/label gaps flip; `text-align: left` should be `start` |
| `combining-diacritics` | `numériquẽ`, `Zoë Châtelet` | Composed diacritics raise the line box and get clipped by `overflow: hidden` on a tight row; naive `.length` truncation splits a grapheme |
| `empty-string` | `service: ""`, `author: ""` | Zero-height cell, collapsed flex item, an avatar with no initials to derive, a link with no clickable text |
| `nulls` | every optional field `null` | `null.toFixed()` crashes; `—` placeholder missing; sort comparator throws or sorts nulls to the top silently |
| `huge-number` | `931238400` ms, `104857600.00` USD | Numeric column sized for 3 digits; without `tabular-nums` the column jitters on refresh; unformatted, it is unreadable |
| `negative-number` | `-1842.75` | Minus sign breaks right alignment; red-for-negative applied as decoration instead of meaning; `Math.abs` hiding the sign |
| `ancient-timestamp` | 2023-09-06 | Relative time degrades to "1096 days ago" instead of switching to an absolute date; `title` tooltip missing |
| `just-now-timestamp` | 2 seconds old | "0 minutes ago" instead of "just now"; a live-updating cell that reflows the row every second |
| `missing-avatar` | `avatarUrl: null` | Broken-image icon or a gray silhouette instead of deterministic initials |
| `unbroken-token-40` | 40-char base64-ish token, no spaces | No wrap opportunity: overflows its container or forces horizontal page scroll; needs `overflow-wrap: anywhere` or middle truncation |
| `emoji` | `🚀 rocket-deploy 🚨 hotfix`, a ZWJ flag sequence | Emoji raise the line box; `slice()` truncation splits a ZWJ cluster into mojibake; color emoji ignore `color` |
| `whitespace-only` | `service: "   "` | Renders as a blank cell that looks like a bug — needs a trimmed check and an explicit placeholder |
| `ordinary` | 236 generated rows | Scroll performance, sticky header behavior, pagination boundaries, select-all across a page |

## Suggested use

```ts
import fixtures from '../hostile-fixtures/hostile-data.json';

// Dev seed and Storybook default — not an afterthought.
export const rows = fixtures.many;
export const emptyRows = fixtures.empty;
export const oneRow = fixtures.single;
```

Then run the content-stress pass from
[`../../references/app/elegance-playbook.md` §13](../../references/app/elegance-playbook.md)
against each of the four array sizes.
