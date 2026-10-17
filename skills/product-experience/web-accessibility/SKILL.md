---
name: web-accessibility
description: >
  Audit, fix, and build accessible web UIs for WCAG 2.2, WAI-ARIA, keyboard,
  screen readers, and forms. Use for a11y, ADA/508, contrast, focus management,
  or accessible components.
extended_description: >
  Web accessibility (a11y) audit, fix, and build guidance for WCAG 2.2, WAI-ARIA,
  keyboard navigation, screen reader compatibility, and accessible forms. Use this
  skill when the user wants to make a site or component accessible, audit for WCAG
  compliance, fix ARIA or semantic HTML issues, implement keyboard navigation or
  focus management, ensure color contrast meets accessibility standards, or build
  accessible forms — even if they don't say "accessibility" or "WCAG." Also trigger
  when users mention a11y, ADA compliance, Section 508, screen readers (NVDA, JAWS,
  VoiceOver), tab order, focus traps, skip links, ARIA roles/labels, contrast ratios,
  reduced motion, or when they say "can a screen reader user navigate this?"
---

# Web Accessibility

Practical WCAG 2.2 compliance, ARIA patterns, and audit methodology for web applications.

## Overview

This skill transforms accessibility from a compliance checklist into a development
practice. It provides audit-driven discovery, pattern-based fixes, and verification
workflows that work across React, Vue, plain HTML, and server-rendered frameworks.

It provides:

- **WCAG 2.2 quick reference** — A/AA success criteria organized by POUR principles, with pass/fail checks
- **ARIA pattern library** — Battle-tested patterns for modals, menus, tabs, accordions, comboboxes, and more
- **Audit workflow** — Component-level and page-level audit methodology with prioritized fix lists
- **Accessible forms guide** — Labeling, error handling, validation, and required-field patterns
- **Keyboard navigation** — Focus management, tab order, focus traps, skip links, and custom-widget keymaps
- **Color & contrast** — Ratio calculations, color-independence checks, dark-mode and high-contrast considerations

## Core Philosophy

**Five Principles:**

1. **Semantic HTML first, ARIA second** — Native HTML elements carry built-in accessibility. Use ARIA only when HTML can't express the semantics. `aria-*` attributes don't add behavior — they add meaning to behavior you already built.
2. **Keyboard or it doesn't work** — If a feature is unreachable via keyboard, it's inaccessible regardless of ARIA. Test keyboard before screen readers.
3. **Progressive compliance** — Fix critical barriers first (keyboard traps, missing labels, contrast), then polish (ARIA refinement, reduced motion). A prioritized fix list beats an unranked audit.
4. **Test with real tools, not just checklists** — Automated tools catch ~30% of issues. Manual keyboard + screen reader testing is mandatory for confidence.
5. **Accessibility is architecture, not decoration** — Design for it at component level. Bolt-on a11y at the end costs 10x more and breaks under refactoring.

## When to Use This Skill

- **Auditing an existing page or component** — The user has code and wants to know what's inaccessible and how to fix it
- **Building a new accessible component** — The user is creating a modal, dropdown, tab panel, form, or custom widget and wants it accessible from the start
- **Fixing a specific a11y violation** — The user has a known issue (Lighthouse flag, axe-core failure, user complaint) and needs the fix
- **WCAG compliance question** — The user asks what a specific success criterion requires or whether their approach satisfies it
- **Keyboard/screen reader debugging** — The user reports that keyboard navigation or screen reader behavior is broken and needs to diagnose why

> For web performance optimization (Core Web Vitals, bundle size, lazy loading), see **web-perf**.
> For general React component architecture, see **react-engineer**.
> For visual/UX design decisions, see **user-experience-engineer**.

## WCAG 2.2 Compliance Levels

| Level | Meaning | Legal Baseline |
|-------|---------|---------------|
| **A** | Minimum accessibility — critical barriers removed | Section 508, ADA (de facto) |
| **AA** | Industry standard — usable with assistive tech | EU EAA, most procurement requirements |
| **AAA** | Enhanced — not required or achievable for all content | Optional; some criteria can't be met site-wide |

**Target AA.** Most legal frameworks require Level AA. Targeting A leaves significant barriers; AAA is aspirational for specific content, not a site-wide goal.

## Audit Workflow Overview

```
1. Automated Scan          → axe-core / Lighthouse (catches ~30%)
2. Keyboard Navigation     → Tab through every interactive element
3. Screen Reader Spot-Check → NVDA/VoiceOver on critical paths
4. Manual Criteria Review   → WCAG checklist for remaining criteria
5. Prioritized Fix List     → Critical → High → Medium → Low
```

> Full methodology: [references/audit-workflow.md](references/audit-workflow.md)

## ARIA Decision Tree

```
Is there a native HTML element that does this?
  Yes → Use it. Done.
  No → Does the element need a semantic role?
    Yes → Add role attribute (e.g., role="dialog")
    No → Is the element's purpose unclear to AT?
      Yes → Add aria-label / aria-labelledby / aria-describedby
      No → You probably don't need ARIA
```

> Full pattern library: [references/aria-patterns.md](references/aria-patterns.md)

## Quick Start Guides

### Audit an Existing Component
1. Read [references/audit-workflow.md](references/audit-workflow.md) for the step-by-step methodology
2. Use [assets/audit-checklist.md](assets/audit-checklist.md) as a fillable tracker
3. Run automated scan (axe-core or browser extension) on the target
4. Tab through every interactive element — note any traps, skips, or unreachable controls
5. Produce prioritized fix list with code snippets for each fix

### Build an Accessible Component
1. Check [references/aria-patterns.md](references/aria-patterns.md) for the widget type
2. Copy the pattern's HTML structure, ARIA attributes, and keyboard map
3. Cross-check against [references/wcag-quick-reference.md](references/wcag-quick-reference.md) for applicable criteria
4. Verify keyboard navigation per [references/keyboard-navigation.md](references/keyboard-navigation.md)

### Fix a Specific Violation
1. Identify the WCAG criterion from the violation (see [references/wcag-quick-reference.md](references/wcag-quick-reference.md))
2. Find the matching pattern in [references/aria-patterns.md](references/aria-patterns.md) or [references/accessible-forms.md](references/accessible-forms.md)
3. Apply the fix
4. Re-test with keyboard + screen reader

## Reference Guide

### When to Read Each Reference

| Task | Read These |
|------|-----------|
| **Auditing a page or component** | `references/audit-workflow.md`, `assets/audit-checklist.md` |
| **Looking up a WCAG criterion** | `references/wcag-quick-reference.md` |
| **Building a modal/menu/tab/accordion** | `references/aria-patterns.md`, `references/keyboard-navigation.md` |
| **Building or fixing a form** | `references/accessible-forms.md` |
| **Fixing focus management** | `references/keyboard-navigation.md` |
| **Checking color contrast** | `references/color-and-contrast.md` |
| **Testing with screen readers** | `references/screen-reader-testing.md` |
| **Understanding agent execution** | `references/agent-playbook.claude-code.md` |
| **Full audit walkthrough (example)** | `references/worked-example-audit-react-form.md` |

All reference paths are relative to `references/`.

## Related Skills

- **web-perf** — Performance optimization (Core Web Vitals, bundle analysis); a fast site that's inaccessible fails users too
- **react-engineer** — Component architecture; accessible patterns should be baked into component design
- **user-experience-engineer** — Visual/UX design; accessibility constraints shape the design space
- **seo-guru** — Semantic HTML and proper heading structure overlap with both SEO and a11y

## Bundled Resources

### References

- [agent-playbook.claude-code.md](references/agent-playbook.claude-code.md) — Agent role definition and execution workflows
- [wcag-quick-reference.md](references/wcag-quick-reference.md) — WCAG 2.2 A/AA success criteria organized by POUR
- [aria-patterns.md](references/aria-patterns.md) — Common ARIA widget patterns with HTML, roles, and keyboard maps
- [audit-workflow.md](references/audit-workflow.md) — Step-by-step audit methodology from automated scan to fix list
- [accessible-forms.md](references/accessible-forms.md) — Form labeling, error handling, validation, and required-field patterns
- [keyboard-navigation.md](references/keyboard-navigation.md) — Focus management, tab order, focus traps, skip links, custom keymaps
- [color-and-contrast.md](references/color-and-contrast.md) — Contrast ratios, color independence, dark mode and high-contrast
- [screen-reader-testing.md](references/screen-reader-testing.md) — NVDA, JAWS, VoiceOver testing methodology
- [worked-example-audit-react-form.md](references/worked-example-audit-react-form.md) — End-to-end audit of a React registration form

### Assets

- [audit-checklist.md](assets/audit-checklist.md) — Fillable WCAG 2.2 AA audit checklist
- [project-tracker.md](assets/project-tracker.md) — Accessibility project progress tracker
