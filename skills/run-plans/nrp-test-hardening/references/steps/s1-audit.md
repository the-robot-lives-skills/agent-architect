# s1 — Inventory existing tests and CI

Write the draft of `test-hardening/{inputs.repo_name}/test-gap-inventory.md` with three
sections, evidence first:

## `## Existing tests`

Enumerate what already exists — suites, counts, locations. Check:

- **Backend** (Elixir): `test/` trees — `mix test` file count:
  `find {inputs.repo_path} -path '*/test/*' -name '*_test.exs' | grep -c .`
  Note any `@moduletag` exclusions already in use (tags are the raw material of tiers —
  see s3).
- **Frontend** (JS/TS): component/unit tests —
  `find {inputs.repo_path}/{inputs.frontend_dir} -path '*/node_modules/*' -prune -o \( -name '*.test.*' -o -name '*.spec.*' \) -print | grep -c .`
- **Any existing e2e**: `{inputs.frontend_dir}/cypress/`, `e2e/`, `playwright*`,
  cucumber feature files. For current candidates (tracktimo.com, the-robot-reviews)
  expect: none — but verify, don't assume.
- **Test scripts**: `grep -A 15 '"scripts"' {inputs.repo_path}/{inputs.frontend_dir}/package.json`
  and the backend's `mix.exs` aliases. Quote what you find.

## `## CI today`

Read every file in `{inputs.repo_path}/.github/workflows/` and list each job: name,
trigger (`on:`), what it runs, approx wall-clock from recent `gh run list` output
(`gh run list --limit 5` in the repo). The push-lane jobs define the budget baseline
the fast lane must not regress past (m5).

## `## Gap table (draft)`

Create the empty table with headers:

```
| Critical user path | Risk if broken | Current coverage | Planned tier |
```

s2 fills the rows. Keep quotes of real paths — the runner grades this file's evidence,
not its tone.

If the sdet-engineer skill is available, its test-strategy-and-architecture reference
covers the audit framing; otherwise this guide is self-sufficient.
