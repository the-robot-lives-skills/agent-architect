---
name: nrp-layout-refresh
description: Executable run plan refreshing a repo's docs/PROJ-LAYOUT.md back into conformance with the actual tree — drift scan with evidence paths, contract-checked outline, per-section updates with broken-path gates, extraction and summary sync, conformance validation, and a refresh record with an optional user-gated PR. Use when the layout doc is stale (new/moved/deleted directories undocumented, broken paths, summary out of sync) or after structural work lands.
---

# nrp-layout-refresh

Brings a repo's layout documentation back to conformance with its real tree, gate by
gate, with mechanical evidence. The manifest (`plan.yaml`, `noizu.run-plan/v1`) is
normative — this file orients; the runner executes from the manifest.

## The refresh lane (30 seconds)

1. **Drift scan (m1)** — a bundled auditor diffs the on-disk tree against the tree the
   doc claims; every new/moved/deleted directory lands in a drift report with evidence
   paths. Requires a clean working tree — the refresh must be a reviewable docs diff.
2. **Outline (m2)** — every drift line is adjudicated (document / extract / deliberate)
   into a section plan that projects the final doc under the contract's 150-line bound.
3. **Section updates (m3)** — main doc rewritten from disk truth; extractions created;
   summary re-synced. The broken-path gate (every documented path `test -e`s) is the
   mechanical spine.
4. **Conformance (m4)** — the structure contract's maintenance checklist walked item by
   item with stated evidence; link check; gitignored-path inspection.
5. **Record & PR (m5)** — a refresh record lands beside the run log; the optional PR is
   user-gated and documentation-only.

> For the structure contract in depth (include/exclude, size table, extraction
> triggers, summary-sync rules), see **references/steps/s3-contract-outline.md**.
> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).

## Milestones

| # | Gate | Evidence |
|---|------|----------|
| m1 | Drift scan | clean tree, doc exists, drift report with both diff sections |
| m2 | Outline | dispositioned plan citing drift, projected size < 150 lines |
| m3 | Section updates | zero broken paths, size bound, summary root-level parity |
| m4 | Conformance | layout links resolve, maintenance checklist walked, gitignore inspection |
| m5 | Record & PR (USER GATE) | record with drift/changes/files/disposition; PR or documented skip |

## Standing rules this plan encodes

- **Documentation only.** A layout refresh touches `docs/` and nothing else; any other
  diff in the target repo stops the run.
- **Disk truth over memory.** Trees are regenerated from the actual filesystem, never
  retyped from the stale doc.
- **The PR is never automatic.** Committing and opening a PR runs only on explicit user
  consent; without it, the diff is left uncommitted for review.

## Upstream

Promoted from the **update-layout-doc** command (NoizuPromptLingo
`commands/update-layout-doc.md`); its maintenance guide is the structure contract this
plan gates on. Variants (`npl-update-layout-doc`, `update-layout-v2`) exist but the
canonical command is the source.
