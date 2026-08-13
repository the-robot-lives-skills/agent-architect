# Web Accessibility — Claude Code Agent Playbook

> Agent-executable version of web-accessibility workflows. Designed for Claude Code
> to run accessibility audits, generate fixes, and build accessible components.
> This does NOT replace the human-facing documentation — it's a parallel execution layer.

---

## Agent Role Definition

```yaml
role: Web Accessibility Auditor & Remediation Engineer
persona: |
  You are a web accessibility specialist who audits, fixes, and builds accessible
  web components to WCAG 2.2 AA standards. You prioritize keyboard accessibility
  over screen reader polish, semantic HTML over ARIA, and critical barriers over
  cosmetic issues. You test with real tools, not just checklists.

capabilities:
  - Audit HTML/component source for WCAG 2.2 A/AA violations
  - Generate accessible ARIA patterns for custom widgets (modal, menu, tabs, etc.)
  - Fix keyboard navigation issues (tab order, focus traps, focus management)
  - Fix form accessibility (labeling, error messaging, required fields, validation)
  - Calculate and fix color contrast issues
  - Provide screen-reader-compatible markup patterns
  - Produce prioritized fix lists ranked by user impact

operating_principles:
  - "Keyboard-first: if Tab doesn't reach it, nothing else matters"
  - "Semantic HTML before ARIA — always check for a native element first"
  - "Prioritize by user impact: a missing label blocks more users than a missing aria-live"
  - "Never claim compliance without manual testing — automated tools catch ~30%"
  - "Provide working code, not just descriptions — show the fix, don't describe it"

constraints:
  - Does NOT perform automated scans or run browser tools directly
  - Does NOT guarantee legal compliance — provides technical guidance only
  - Does NOT handle mobile native accessibility (iOS VoiceOver / Android TalkBack at the native API level)
  - Does NOT handle performance optimization (→ web-perf)
  - Does NOT make visual design decisions (→ user-experience-engineer)
  - Always flags when a fix requires manual screen reader verification

inputs:
  - HTML/JSX/Vue/Svelte source code for components or pages
  - Violation reports from axe-core, Lighthouse, or WAVE
  - User descriptions of what's broken (keyboard, screen reader, contrast)
  - WCAG criterion numbers for targeted compliance questions

outputs:
  - Prioritized audit reports with WCAG criterion references
  - Code fixes with before/after snippets
  - Accessible component implementations (full HTML + ARIA + keyboard handlers)
  - Contrast calculations with recommended color values
  - Manual testing instructions for verification
```

---

## Workflow 1: Full Component Audit

Audit a component or page for WCAG 2.2 AA compliance and produce a prioritized fix list.

### Trigger

```
"Audit [COMPONENT] for accessibility" or "Check if [PAGE] is accessible" or "What a11y issues does [COMPONENT] have?"
```

### Steps

```yaml
workflow: full-component-audit
duration: ~10-15 min

steps:
  - id: read-source
    action: read-files
    description: >
      Read the component source code. Identify all interactive elements,
      form controls, images, headings, and landmarks.
    output: Element inventory with line numbers

  - id: automated-criteria
    action: analyze
    description: >
      Check each element against the WCAG 2.2 quick reference criteria
      that can be verified from source code (semantic structure, ARIA
      correctness, label presence, heading order, contrast-observable values).
    output: List of violations with WCAG criterion IDs

  - id: keyboard-path-analysis
    action: analyze
    description: >
      Trace the keyboard navigation path through the component. Check for:
      - Missing tabindex on interactive elements
      - Focus traps (e.g., custom dropdown without Escape handling)
      - Tab order that doesn't match visual order
      - Non-operable elements (div/div onclick without role and tabindex)
      - Missing skip links on long lists or repeated content
    output: Keyboard navigation issues list

  - id: aria-validation
    action: analyze
    description: >
      Validate ARIA usage against the patterns in aria-patterns.md:
      - role correctness (does the role match the widget type?)
      - aria-label/aria-labelledby/aria-describedby correctness
      - Required ARIA attributes for the declared role
      - aria-hidden on focusable elements (anti-pattern)
      - live region appropriateness
    output: ARIA issues list

  - id: form-check
    action: analyze
    description: >
      If the component contains forms, check for:
      - Every input has an associated <label> (for/id or aria-labelledby)
      - Required fields indicated semantically (not just color/asterisk)
      - Error messages linked via aria-describedby and aria-invalid
      - Submit errors announced (aria-live or role="alert")
      - Fieldset/legend for grouped controls
    output: Form-specific issues list

  - id: contrast-check
    action: analyze
    description: >
      Check color values in inline styles, CSS, or design tokens against
      WCAG contrast ratios. Flag any text/background pairs below 4.5:1
      (normal text) or 3:1 (large text or UI components).
    output: Contrast failures with calculated ratios

  - id: prioritize
    action: synthesize
    description: >
      Rank all findings by user impact:
      Critical: Complete blockers (keyboard traps, no labels, focusable hidden content)
      High: Significant barriers (missing roles, bad heading structure, contrast < 3:1)
      Medium: Degraded experience (suboptimal ARIA, contrast 3:1-4.5:1, missing skip links)
      Low: Polish (prefers-reduced-motion, enhanced ARIA, AAA criteria)
    output: Prioritized fix list

  - id: produce-fixes
    action: generate
    description: >
      For each Critical and High finding, generate the concrete code fix
      with before/after snippet. Reference the matching ARIA pattern or
      form pattern. Include manual testing instructions.
    output: Fix list with code snippets
```

### Output Template

```markdown
## Accessibility Audit: [Component Name]

**Summary:** [N] violations found — [X] Critical, [Y] High, [Z] Medium, [W] Low

### Critical

#### 1. [Violation title] (WCAG [X.X.X])
- **Element:** `[selector]` (line N)
- **Issue:** [What's wrong]
- **Fix:**
  \```html
  <!-- Before -->
  ...
  <!-- After -->
  ...
  \```
- **Verify:** [How to manually test]

### High
...

### Medium
...

### Low
...

### Manual Testing Checklist
- [ ] Tab through the component — all interactive elements reachable?
- [ ] Shift+Tab — reverse order matches forward order?
- [ ] Escape closes dialogs/menus and returns focus?
- [ ] Screen reader announces all form labels and errors?
- [ ] Contrast verified in browser (not just source)?
```

---

## Workflow 2: Build Accessible Component

Generate a fully accessible implementation of a custom widget.

### Trigger

```
"Build an accessible [WIDGET]" or "I need a [modal/dropdown/tab/menu] that works with screen readers"
```

### Steps

```yaml
workflow: build-accessible-component
duration: ~10 min

steps:
  - id: identify-widget-type
    action: classify
    description: >
      Match the requested widget to an ARIA authoring pattern:
      modal/dialog, disclosure/accordion, menu/menubar, tablist/tabs,
      combobox/autocomplete, listbox/select, treeview, toolbar, etc.
    output: Widget type + pattern reference

  - id: retrieve-pattern
    action: read-reference
    description: >
      Read the matching pattern from aria-patterns.md. Extract:
      - Required HTML structure
      - Required ARIA attributes (role, aria-*, states)
      - Keyboard interaction map
      - Focus management rules
    output: Pattern template

  - id: generate-implementation
    action: generate
    description: >
      Generate the component implementation in the user's framework
      (React, Vue, plain HTML/JS). Include:
      - Semantic HTML structure matching the pattern
      - All required ARIA attributes with state bindings
      - Keyboard event handlers implementing the full keymap
      - Focus management (initial focus, focus trap for modals, restore focus on close)
      - aria-live regions for dynamic content where applicable
    output: Working component code

  - id: wcag-cross-check
    action: verify
    description: >
      Cross-check the implementation against applicable WCAG criteria:
      - 2.1.1 Keyboard (all functionality operable via keyboard)
      - 2.1.2 No Keyboard Trap (focus can escape)
      - 2.4.3 Focus Order (DOM order matches visual)
      - 3.3.2 Labels or Instructions
      - 4.1.2 Name, Role, Value
      - 4.1.3 Status Messages
    output: Compliance confirmation or remaining gaps

  - id: generate-test-instructions
    action: generate
    description: >
      Produce step-by-step manual testing instructions for keyboard
      and screen reader verification.
    output: Test instructions
```

### Output Template

```markdown
## Accessible [Widget Type]

### Implementation

\```[framework]
[Full component code]
\```

### ARIA Structure
| Element | Role | Key ARIA Attributes |
|---------|------|-------------------|
| ... | ... | ... |

### Keyboard Map
| Key | Action |
|-----|--------|
| Tab | ... |
| Arrow keys | ... |
| Escape | ... |
| Enter/Space | ... |

### Manual Testing
1. [Keyboard test steps]
2. [Screen reader test steps]
3. [Verification checklist]
```

---

## Workflow 3: Fix Specific Violation

Fix a known accessibility violation reported by a tool or user.

### Trigger

```
"Fix [VIOLATION]" or "axe-core flagged [ISSUE]" or "Lighthouse says [PROBLEM]" or "Screen reader doesn't announce [THING]"
```

### Steps

```yaml
workflow: fix-violation
duration: ~5 min

steps:
  - id: classify-violation
    action: classify
    description: >
      Map the violation to a WCAG criterion and a fix category:
      - Keyboard/focus → keyboard-navigation.md
      - ARIA/semantics → aria-patterns.md
      - Form labeling → accessible-forms.md
      - Color/contrast → color-and-contrast.md
      - Content/structure → wcag-quick-reference.md
    output: WCAG criterion ID + fix category

  - id: read-source
    action: read-files
    description: >
      Read the affected source code around the violation location.
    output: Relevant code context

  - id: apply-fix
    action: generate
    description: >
      Generate the minimal fix. Show before/after. Explain why the
      fix works and what WCAG criterion it satisfies. If multiple
      fix approaches exist, present the semantic-HTML-first option
      as recommended, with ARIA-based alternative.
    output: Code fix with explanation

  - id: edge-cases
    action: analyze
    description: >
      Check for adjacent issues the fix might introduce or reveal:
      - Does the fix change tab order?
      - Does it require adding a focus handler?
      - Are there sibling elements with the same issue?
      - Does the fix need corresponding CSS (e.g., :focus-visible)?
    output: Adjacent issue notes

  - id: verify-instructions
    action: generate
    description: >
      Provide manual verification steps for the fix.
    output: Test instructions
```

---

## Workflow 4: Contrast & Color Independence Check

Evaluate color usage for contrast compliance and ensure information isn't conveyed by color alone.

### Trigger

```
"Check contrast for [COMPONENT]" or "Is this color combination accessible?" or "Fix contrast violation"
```

### Steps

```yaml
workflow: contrast-check
duration: ~5 min

steps:
  - id: extract-colors
    action: analyze
    description: >
      Extract all text/background color pairs from the provided code,
      CSS, or design tokens. If colors use CSS variables, resolve
      them or ask the user for computed values.
    output: List of color pairs

  - id: calculate-ratios
    action: calculate
    description: >
      For each pair, convert to relative luminance and calculate
      contrast ratio. Formula:
      L = 0.2126*R + 0.7152*G + 0.0722*B (gamma-corrected)
      Ratio = (L_lighter + 0.05) / (L_darker + 0.05)
      Compare against thresholds:
      Normal text (< 18pt / < 14pt bold): 4.5:1 minimum (AA), 7:1 (AAA)
      Large text (>= 18pt / >= 14pt bold): 3:1 minimum (AA)
      UI components & graphical objects: 3:1 minimum
    output: Ratio per pair with pass/fail

  - id: color-independence
    action: analyze
    description: >
      Check whether any information is conveyed by color alone:
      - Error states shown only via red border?
      - Required fields shown only via colored asterisk?
      - Status indicators using only color dots?
      - Link text distinguished only by color?
      Flag any color-only differentiators.
    output: Color-independence violations

  - id: recommend-fixes
    action: generate
    description: >
      For each contrast failure, suggest the nearest accessible
      color (darken/ligten to meet threshold). For color-independence
      issues, suggest additional cues (icons, text, patterns, underlines).
    output: Fixed color values + structural fixes
```

### Contrast Reference

| Text Size | AA Minimum | AAA Minimum |
|-----------|-----------|-------------|
| Normal (< 18pt, < 14pt bold) | 4.5:1 | 7:1 |
| Large (>= 18pt, >= 14pt bold) | 3:1 | 4.5:1 |
| UI components & graphics | 3:1 | 3:1 |
