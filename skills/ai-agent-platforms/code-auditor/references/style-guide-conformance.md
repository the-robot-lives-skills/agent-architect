# Style-Guide Conformance

How to discover a project's real rules, apply them, and classify misses. The auditor's stance: **the project's conventions outrank the auditor's taste.** We conform, we don't re-litigate.

## Rule Discovery Order

Sources in priority order — later sources never override earlier ones:

1. **CLAUDE.md / AGENTS.md** (repo root, subdirs) — explicit house rules; highest authority
2. **CONTRIBUTING.md, docs/style*, ADRs** — documented conventions and decisions
3. **Linter/formatter configs** (`.credo.exs`, `eslint`, `rubocop`, `.editorconfig`, `prettier`, `mix format`) — mechanical rules; the audit does not re-report these unless systematically broken (i.e., CI isn't running them)
4. **De facto conventions** — sample 3-5 established modules (not the files under audit, when possible) and extract patterns: naming, module layout, error-return shapes, test structure
5. **The user's explicit guide** — a `--style-guide` argument overrides everything *for this audit* and should be noted in the report header

## Building the Rule Sheet

Before sweeping, produce a compact rule sheet:

```markdown
## Rule Sheet (derived)
- Explicit: "no raw SQL interpolation" (CLAUDE.md §Conventions)
- Mechanical: credo + mix format in CI (not re-reported)
- De facto: contexts return {:ok, struct} | {:error, changeset}; tests use ExMachina factories
- User-supplied: docs/style-guide.md §3 (naming), §5 (module size)
```

For workflow 4 (style-conformance), **present the rule sheet before sweeping** so the user can correct it — auditing against the wrong rule set wastes everyone's time.

## Miss Classification

| Class | Definition | Severity | Report? |
|-------|-----------|----------|---------|
| **Violation** | Breaks an explicit rule (CLAUDE.md/CONTRIBUTING/user guide) | P2 | Yes |
| **Drift** | Deviates from de facto convention (the 3-5 sampled modules disagree with it) | P3 | Yes, themed |
| **Nit** | Pure taste; no rule, no convention | — | Only if asked |

Edge rule: if the "de facto" sample is split 50/50, there is no convention — say so once and move on. Do not manufacture a majority.

## Mechanical vs Judgment Fixes

For each violated rule, name the fix class:

- **Mechanical** — a formatter/linter setting or codemod fixes it (say which; don't hand-list 40 files)
- **Semi-mechanical** — pattern is clear, judgment per site needed (estimated count + example)
- **Judgment** — each site needs a decision (give one worked example, count the rest)

Group the report **by rule**, not by file: rule text → hit count → representative examples → fix class. 

## Anti-Patterns

- Importing your personal style preferences as pseudo-rules ("I'd use a pipe here")
- Flagging formatter-enforceable formatting by hand — that's the formatter's job
- Treating a convention you dislike as a violation
- Reporting one miss in 14 files as 14 findings — it's one themed finding with a count
