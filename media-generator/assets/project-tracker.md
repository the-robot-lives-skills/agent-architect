# Media Generation — Project Tracker

Track a media-generation effort: the prompts authored, their runs, providers, and eval outcomes. Copy per project.

## Effort

- **Goal:** <!-- e.g. "brand hero + OG image + 4 product shots" -->
- **Default provider stance:** neutral (per-prompt `service:`/`quality:` decides) <!-- or note a project pin -->
- **Output root:** <!-- e.g. media/ or public/ -->

## Prompts

| Path | Type | Quality / Service | Eval? | Status | Output | Last eval |
|------|------|-------------------|-------|--------|--------|-----------|
| `media/<id>.media.prompt` | image | high / — | yes | draft | — | — |

Status: `draft` → `validated` (dry-run ok) → `generated` → `pass` / `iterating`.

## Run log

| Date | Prompt | Command | Provider | Result | Notes |
|------|--------|---------|----------|--------|-------|
| | | `generate-media-prompt --dry-run <file>` | | | |

## Iteration notes

<!-- When a criterion fails, record the defect + the rubric edit that fixed it,
     so the lesson stays with the prompt. -->

-

## Definition of done

- [ ] Every shippable asset has an `eval` block.
- [ ] Every prompt passes `--dry-run` with the intended provider.
- [ ] Outputs land at their expected paths.
- [ ] Final eval: pass on all `required_pass` criteria.
