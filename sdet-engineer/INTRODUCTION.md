---
skill: sdet-engineer
version: "1.0"
compatible_with:
  - claude-code
  - codex
  - grok
last_updated: 2026-09-05
---

# SDET Engineer — Introduction

This skill provides staff-level Software Development Engineer in Test capability: auditing test
suites for real defect-detection power, designing test strategies, authoring tests across four
stacks and four UI platforms, refactoring test code with the xUnit Test Patterns vocabulary, and
diagnosing flaky tests structurally. It is for engineers who already write tests and now need
judgment about which technique, which layer, and what the evidence actually proves. Its
distinguishing position is that coverage is a floor rather than a verdict — every quality claim is
tied to a rung of an explicit adequacy ladder, and mutation testing or defect seeding is what
promotes a claim above "the tests pass."

## Input Contract

```yaml
inputs:
  arguments:
    - name: target
      type: file-path
      required: false
      description: "Repository path, module directory, test file, or diff to work on. Defaults to the current repository."
      example: "lib/billing/"
    - name: intent
      type: freeform
      required: false
      description: "What you want done. Maps to one of the six agent workflows; inferred when unstated."
      example: "audit the tests and tell me if they'd catch a real bug"
    - name: stack
      type: choice
      required: false
      description: "elixir | js-ts | python | c-cpp | web-ui | desktop-ui. Detected from the repository when unstated."
      example: "elixir"
  file_conventions:
    - pattern: "test/**/*_test.exs | **/*.test.ts | tests/test_*.py | test/test_*.c"
      format: custom
      description: "Existing test files. Read to infer conventions before authoring anything new."
      schema: "Whatever the repository already uses — the skill adopts local convention rather than imposing one."
      example: |
        defmodule Billing.InvoiceTest do
          use ExUnit.Case, async: true
          test "totals exclude cancelled line items" do
            invoice = build(:invoice, items: [build(:item, status: :cancelled)])
            assert Billing.total(invoice) == Money.zero(:usd)
          end
        end
    - pattern: "coverage/**, cover/**, .coverage, *.lcov"
      format: custom
      description: "Existing coverage artifacts. Used as the rung-2/3 input; never accepted as an adequacy verdict on its own."
      schema: "Tool-native (lcov, cobertura, coverage.py sqlite, ExCoveralls json)."
      example: |
        SF:lib/billing/invoice.ex
        DA:12,1
        DA:13,0
        end_of_record
    - pattern: "assets/*.md"
      format: markdown
      description: "This skill's own fillable worksheets and report templates."
      schema: "Markdown tables with blank cells and checkboxes; fill in place."
      example: |
        | Metric | Value | Note |
        |---|---|---|
        | Mutation score | 41% | module: billing |
  context_expectations:
    - "A readable source tree; a git repository when history-based analysis (churn, escape analysis, bisect) is requested."
    - "Ability to run the project's test command, when measurement rather than review is requested."
    - "For mutation or coverage runs: the stack's tooling installed, or acceptance of the hand-seeded fallback."
    - "For UI work: an app that can be launched, or its source, so stable selectors or accessibility identifiers can be added."
```

## Output Contract

```yaml
outputs:
  artifacts:
    - name: Test suite audit report
      path: "conversation, or a path you name"
      format: markdown
      description: "Inventory, adequacy by ladder rung, smell inventory, findings with file:line evidence, prioritized action list, recorded baselines."
      example: |
        ## Adequacy
        | Rung | Measurement | Value |
        |---|---|---|
        | 2 — line coverage | ExCoveralls | 84% |
        | 5 — mutation score | hand-seeded, billing | 41% (7/17 caught)
    - name: Mutation / seeded-defect report
      path: "conversation, or assets/mutation-testing-report-template.md filled in"
      format: markdown
      description: "Score, survivor triage with a verdict per survivor, equivalent-mutant ledger, remediation, before/after."
      example: |
        | Mutant | Location | Operator | Verdict | Action |
        |---|---|---|---|---|
        | m-14 | invoice.ex:88 | boundary (> → >=) | missing assertion | assert on the boundary case in "applies discount at threshold"
    - name: Test strategy / test plan
      path: "a document you name, or assets/test-plan-template.md filled in"
      format: markdown
      description: "Risk-ranked investment order, suite shape with rationale, layer allocation, technique selection, fixture architecture, CI tiering, entry/exit criteria."
    - name: Test code
      path: "the repository's existing test locations"
      format: custom
      description: "New or refactored tests following local convention, each observed failing before being reported complete."
    - name: Flake diagnosis
      path: "conversation, plus assets/flake-triage-log.md"
      format: markdown
      description: "Classification, root cause at file:line, deterministic reproduction command, structural fix, and a proof record including the revert check."
  side_effects:
    - "Runs the project's test suite, coverage tooling, and — when requested — mutation tooling. Mutation runs are long."
    - "Writes and modifies files under test directories."
    - "May add stable selector or accessibility-identifier attributes to production UI source, which ship to production by design."
    - "Does not modify non-test production logic except where a testability seam is explicitly agreed."
  handoff:
    - skill: code-auditor
      artifact: "Production-code defects noticed while reading the SUT"
      description: "This skill reports only what bears on testability; defect review of production code belongs there."
    - skill: devops-engineer
      artifact: "CI tiering and gate policy"
      description: "Pipeline mechanics, caching, and deploy wiring are implemented there."
    - skill: threat-modeler
      artifact: "Abuse cases and the authorization matrix"
      description: "Threat identification feeds in; executable security tests come back out."
    - skill: user-experience-engineer
      artifact: "Usability findings with severity"
      description: "Evaluation happens here; redesign happens there."
    - skill: sdlc-engineer
      artifact: "Escape analyses and prioritized findings"
      description: "Converted into tickets and fed into the improvement loop."
    - skill: story-to-release
      artifact: "Acceptance-criteria regression tests"
      description: "Story acceptance criteria come in; executable regression evidence goes back."
    - skill: site-walkthrough
      artifact: "Usability findings from a live site"
      description: "Human walkthrough findings feed the automated UX evaluation here."
    - skill: react-engineer
      artifact: "Selector and identifier gap PRs"
      description: "Identifier-coverage audits produce the change list implemented there."
```

## Conventions

```yaml
conventions:
  naming:
    - "Smells and refactorings are named using the canonical xUnit Test Patterns vocabulary (Meszaros), not ad-hoc descriptions."
    - "Test doubles are named precisely: dummy, stub, spy, mock, fake. 'Mock' is never used as a catch-all."
    - "Quality claims cite a rung of the Adequacy Ladder (0-7) so the strength of the evidence is explicit."
    - "New tests adopt the surrounding suite's naming and structure rather than importing a different house style."
  structure:
    - "Four-phase test structure with visually distinct setup, exercise, verify, and teardown."
    - "One act per test; one logical assertion, which may be several physical assertions collapsed by an Expected Object or Custom Assertion."
    - "Fixtures mention only data relevant to the behavior under test."
    - "Every seam gets one integration test proving the wiring; behavior is proven at the lowest layer that can prove it."
    - "UI automation uses stable semantic identifiers — data-cy attributes on web, accessibility identifiers on native."
  anti_patterns:
    - "Reporting coverage percentage as evidence of suite quality — that is a rung-2 claim dressed as a rung-5 one."
    - "Fixing a flaky test with a retry or a longer sleep instead of removing the nondeterminism."
    - "Refactoring test code without a mutation-score baseline; test code has no tests of its own."
    - "Mocking a type the codebase does not own, instead of wrapping it and contract-testing the wrapper."
    - "Reporting a test as complete without having observed it fail for the right reason."
    - "Deleting tests to raise a metric, rather than on stated evidence that they detect nothing."
    - "Writing a property-based test whose property restates the implementation."
  prerequisites:
    - "The suite must be deterministically green before mutation or seeded-defect measurement; otherwise triage flakes first."
    - "Tool flags and APIs are verified against the repository before being asserted."
```

## Reading Order

| Priority | File | When to Read |
|----------|------|-------------|
| 1 (always) | `INTRODUCTION.md` | Before any interaction |
| 2 (before executing) | `SKILL.md` | Philosophy, the Adequacy Ladder, technique selection, smell and fixture indexes |
| 3 (during execution) | `references/agent-playbook.claude-code.md` | Running any of the six workflows |
| 4 (as needed) | `references/test-strategy-and-architecture.md` | Deciding what to test and where |
| 4 (as needed) | `references/xunit-test-patterns.md`, `references/test-smells-and-refactorings.md` | Naming and fixing what is wrong with existing tests |
| 4 (as needed) | `references/defect-seeding-and-mutation-testing.md` | Measuring whether the suite detects defects |
| 4 (as needed) | `references/stacks/{stack}.md` | Writing code in a specific stack |
| 4 (as needed) | `references/ui/index.md` | Any web or desktop UI automation |
| 5 (reference) | `assets/*.md` | Filling in a worksheet or report |

## Quick Examples

### Audit a suite
`/sdet-engineer audit the tests in lib/billing and tell me whether they would catch a real bug`

### Measure real adequacy
`/sdet-engineer run a mutation study on the invoice module`

### Design a strategy
`/sdet-engineer design a test strategy for this new payments service`

### Fix a flake
`/sdet-engineer test/billing/settlement_test.exs fails about 1 in 30 runs in CI`
