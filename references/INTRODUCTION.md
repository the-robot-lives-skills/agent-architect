# Web Accessibility — Introduction

Consumer contract. Read this before SKILL.md to understand what the skill accepts, produces, and expects.

---

## Input Contract

| Input Type | Format | Required |
|-----------|--------|----------|
| Source code | HTML, JSX, Vue, Svelte, or TSX snippets | One of: source code OR violation report OR WCAG criterion question |
| Violation report | axe-core / Lighthouse / WAVE output (pasted) | Optional |
| WCAG criterion ID | e.g., "Does this meet 1.4.3?" | Optional |
| Component type | e.g., "build an accessible modal" | Optional (for build workflow) |

## Output Contract

| Output | When Produced |
|--------|--------------|
| Prioritized fix list with code snippets | Audit workflow |
| Accessible component implementation | Build workflow |
| Before/after fix with WCAG reference | Fix-violation workflow |
| Contrast calculations + recommended colors | Contrast workflow |
| Manual testing instructions | Always (appended to fix/build outputs) |

## Conventions

- **Target compliance level:** WCAG 2.2 AA
- **Framework-agnostic patterns:** All patterns work in React, Vue, Svelte, plain HTML
- **Semantic-first:** Native HTML elements recommended before ARIA in every case
- **Keyboard before screen reader:** Keyboard accessibility is verified before AT compatibility
- **Automated tools catch ~30%:** Manual testing instructions are always included
- **No legal guarantees:** Output is technical guidance, not legal compliance certification

## Reading Order

1. **SKILL.md** — Overview, philosophy, quick-start paths, ARIA decision tree
2. **references/audit-workflow.md** — For audit tasks (the most common entry point)
3. **references/aria-patterns.md** — For building/fixing custom widgets
4. **references/wcag-quick-reference.md** — For compliance questions
5. **references/accessible-forms.md** — For form-specific issues
6. **references/keyboard-navigation.md** — For focus/tab/keyboard issues
7. **references/color-and-contrast.md** — For contrast and color-independence issues
8. **references/screen-reader-testing.md** — For verification methodology
9. **references/worked-example-audit-react-form.md** — For a complete audit walkthrough
10. **assets/audit-checklist.md** — As a fillable companion during audits
