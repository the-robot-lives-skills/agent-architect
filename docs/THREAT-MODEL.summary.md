# Threat Model — Summary

Pure-content repo: no runtime, DB, listeners, or CI — but merged Markdown
becomes agent instruction material. Full: [`THREAT-MODEL.md`](THREAT-MODEL.md).

## Boundaries

GitHub PRs (review-only gate) → repo → agent harness sessions (symlink
installs) · catalog.yaml → llm-toolkit enable-sets · host filesystem ↔
checkout.

## Register

| ID | Severity | Component | Status |
|----|----------|-----------|--------|
| T-001 | High | Prompt injection via merged skill content | Partial (review only) |
| T-002 | Medium | Catalog poisoning → mass enable | Partial (review only) |
| T-003 | Medium | Trigger hijack via frontmatter name/description collision | Open |
| T-004 | Low | Internal detail in references/assets | Partial (review only) |
| T-005 | Low | Symlink re-targeting of installs | Accepted (single-operator) |

## Residual risk

Whole repo is agent-executed content with review as the only gate — accepted
while internal. External contributors or a public mirror ⇒ T-001/T-002 become
Critical and require content scanning/provenance gates first.
