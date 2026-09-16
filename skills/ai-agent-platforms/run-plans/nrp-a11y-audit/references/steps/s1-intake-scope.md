# s1 — Freeze scope and write the criterion list

> For the full audit method, see **web-accessibility** (`references/audit-workflow.md`).
> This guide is self-sufficient when that skill is absent.

## 1. Resolve the target

Confirm `{inputs.target_url}` responds:

```bash
curl -sf -o /dev/null '{inputs.target_url}'
```

Note anything that shapes the run: an auth wall (audit public pages only unless the user
supplied a test session — record which), redirects (record the final base URL), or a
local dev server (record how it was started so later steps can re-check it).

## 2. Freeze the page list

Apply `{inputs.scope}`. Default: **top-navigation pages plus one primary user flow** —
home, sign-in/sign-up, one core workflow (the money path: checkout, create, submit), one
content page. Enumerate the pages from the site's nav plus the flow; resolve each to a
concrete URL and record it. If the site has obvious page archetypes beyond the default
(dashboard, pricing, docs), the default scope still stands — record them as "out of
scope, candidate for a follow-up run" rather than silently expanding.

## 3. Write `{runs_dir}/scope.md`

```markdown
# Audit Scope

target: <resolved base URL>
pages: <N>
conformance: <{inputs.conformance}>
scope_decision: <one line on how {inputs.scope} was applied, incl. auth-wall handling>

## Page list
- <url> — <one-line role: home / sign-up / core flow / content>
…

## Out of scope
- <url or area> — <why>
```

The gate greps for `^target: `, `^pages: <number>`, and `^conformance: ` — keep those
line shapes exact.

## 4. Write the criterion list

```bash
grep -oE '^[0-9]+\.[0-9]+\.[0-9]+' "{plan_root}/references/wcag-2.2-aa-checklist.md" | sort -u > "{runs_dir}/criteria.txt"
```

That file (the plan's own WCAG 2.2 A+AA list, 53 criteria) is canonical for the run. If
the **web-accessibility** skill is installed, also open its `references/wcag-quick-
reference.md` for the pass/fail detail per criterion — but do not swap the id list;
criteria.txt is what the coverage gate grades against. Spot-check the count:
`wc -l < criteria.txt` must be ≥ 45.
