# scripts/ — NPL id checker

`check-npl-ids.py` — stdlib-only Python 3 CLI validating NPL load expressions in
agent/skill files against the **live id registry** (see `references/` loader notes).

## Usage

```
python3 scripts/check-npl-ids.py FILE... [--conventions DIR] [--json]
```

- Default registry is baked in (77 ids, probed 2026-11-11).
- `--conventions DIR` (or env `NPL_CONVENTIONS_DIR`) rebuilds it by parsing
  `<section>.yaml` files there (`components:` entries' `slug:` / `name:`);
  `npl.yaml` skipped. Verified byte-identical to the baked registry.
- Output: `file:line: LEVEL: message` (or a JSON list with `--json`).
- Exit: `0` clean or warnings-only · `1` errors · `2` usage / unreadable input.

## What it flags

- Errors: dead ids (`tangent`, `panel` — no equivalent on any server) · unknown
  sections/ids · mixed grammar (`:` in NPLLoad, `#` in NPLSpec) · legacy
  `npl-load` CLI lines · legacy dot grammar (`pumps.cot`).
- Warnings: alias ids (`cot` → `chain-of-thought`, `critique`, `rubric`,
  `npl-intent`, … — "alias of <canonical>; prefer canonical id"; they load on
  servers ≥ wave 1, error on older) · the legacy whole-section alias of
  `prompt-sections` ("loads all 16 — name components instead") · whole-section
  loads of `pumps`/`prompt-sections`/`prefixes`
  ("load components, not the section") · `<npl-reflection>` tag (use `<npl-ref>`).
- Info: instructional ids (`pumps#pump-ordering`, … — "loads only when named
  explicitly; whole-section loads exclude it").

## Tests

`python3 -m unittest scripts.test_check_npl_ids -v` (22 tests).
