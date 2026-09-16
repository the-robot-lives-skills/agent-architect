# s5 — Extractions and summary sync

Goal: land the `docs/layout/*.md` files the outline calls for, and bring
`docs/PROJ-LAYOUT.summary.md` back in sync with the refreshed main doc.

## Extraction files

For each extraction in the outline:

1. Create (or update) `docs/layout/{directory}.md`: full tree of that directory with
   the same one-line description style, plus any detail that earned the extraction
   (multi-line notes, key files, internal organization). Keep under 100 lines —
   decompose further if it grows past that.
2. Confirm the main doc's placeholder link points at it:
   `├── src/   # Application source → [layout/src.md](layout/src.md)`.
3. Update any existing `layout/*.md` files whose subject area drifted — an extraction
   file is part of the doc family and goes stale the same way.

All extraction links must resolve — this is checked mechanically at the gate:

```bash
for f in $(grep -oE '\(layout/[A-Za-z0-9._-]+\.md\)' \
  {inputs.repo_path}/docs/PROJ-LAYOUT.md | tr -d '()'); do \
  test -e "{inputs.repo_path}/docs/$f" || echo "BROKEN LINK: $f"; done
```

## Summary sync

`PROJ-LAYOUT.summary.md` is the quick-reference companion (for tools and agents):

- Same directory hierarchy as the main doc — regenerate its tree from the refreshed
  main doc, not from disk (the main doc's extraction links are deliberate collapses;
  the summary mirrors the same collapses, not the full subtree).
- Brief annotations allowed; shorter than the main doc's descriptions.
- Obsolete entries removed, new top-level entries added — never leave either file
  describing a tree the other doesn't.

Gate check (root-level entry parity):

```bash
test "$(grep -cE '^[├└]' {inputs.repo_path}/docs/PROJ-LAYOUT.md)" -eq \
     "$(grep -cE '^[├└]' {inputs.repo_path}/docs/PROJ-LAYOUT.summary.md)"
```
