# s5 — Screen-reader spot-check

Full coverage of every element is not required — one screen reader on one critical path,
done honestly. Load the **web-accessibility** skill (its `references/screen-reader-
testing.md` has the full methodology); this guide stands alone.

## Which screen reader

| Reader | Platform | How to start |
|---|---|---|
| VoiceOver | macOS (built in) | `Cmd+F5`, navigate with `VO` (Ctrl+Option) keys, Safari |
| NVDA | Windows | free, Firefox primary |

Minimum bar: **VoiceOver+Safari or NVDA+Firefox, one primary flow** (the flow frozen in
s1). If neither is available in the run environment, say so in the run log and cover the
flow with the structure checks below (landmark/heading/name extraction via the browser's
accessibility tree) — but record the degradation; the judge-checked gate still wants
quoted announcements from *something* (the a11y tree's accessible names count).

## Walk one primary flow and record

1. **Page load** — what is announced first? (title, main landmark, or silence/a banner?)
2. **Landmarks & headings** — are header/nav/main/footer exposed? Can the user jump by
   heading, and are the heading levels meaningful?
3. **First form field** — is the label announced with the field? Required state?
4. **Submit/error moment** — are errors announced in text? Is focus moved or a live
   region used, or does the screen reader stay silent while the page changes?
5. **Custom widgets on the path** — do roles/states announce (dropdown as "pop up
   button, collapsed", tab as "tab, 2 of 5"), or as plain text?

## Evidence rules

- **Findings → `## Screen Reader`** in register grammar, or `(no findings)`. Common
  rows: unlabeled icon-only button (1.1.1/4.1.2 high), custom dropdown announcing as
  plain text (4.1.2 high), status change not announced (4.1.3 medium), `<html lang>`
  wrong so the reader uses the wrong voice (3.1.1 medium).
- **The judge-checked gate needs quoted announcements.** In the run log, quote what the
  reader actually said at three moments: page load, the first form field, the
  submit/error moment. E.g.:
  > At the email field, VoiceOver announces: "Your email, edit text, blank, required" —
  > label and required state announced. At submit with an empty form, nothing is
  > announced; the error text appears visually only.

  "It announced things" is not evidence and does not pass the m4 gate.
