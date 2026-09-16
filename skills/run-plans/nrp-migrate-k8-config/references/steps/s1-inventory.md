# s1 — Locate and classify the legacy files

Upstream: the command's **Step 1 (Locate Legacy Files)**, promoted to a gated
milestone. Follow these steps exactly.

## 1. Confirm the project root

The runbook defines project root as **the directory containing `.git`**. Verify
`{inputs.project_root}/.git` exists (the gate does this mechanically). A monorepo
subdirectory is not the root — if the user pointed you at one, stop and re-ask.

## 2. Read and classify each legacy file

Find and read these files at `{inputs.project_root}`:

| File | Required | Format |
|------|----------|--------|
| `config.env` | yes | Shell `KEY=VALUE` exports |
| `tiers.yaml` | yes | YAML with `.tiers[].charts[]` |
| `namespaces.conf` | yes | `release-name=namespace` per line |
| `timeout-overrides.conf` | yes | `chart-name=timeout` per line |
| `.envrc` | optional | Shell exports (may contain secrets to extract) |

## 3. Write `{runs_dir}/inventory-report.md`

The gate greps this file — use the exact row format. One section per file is fine,
but the disposition table must carry one row per class in precisely this shape:

```markdown
# Legacy Config Inventory — {inputs.project_root}

| File | Status | Notes |
|------|--------|-------|
| config.env | FOUND | 23 exports, 4 K8_* secret-bearing |
| tiers.yaml | FOUND | 6 tiers, 19 charts |
| namespaces.conf | FOUND | 11 mappings |
| timeout-overrides.conf | FOUND | 4 overrides |
| .envrc | MISSING | no direnv config at root |
```

`Status` is exactly `FOUND` or `MISSING`. Notes carry the useful counts (export
lines, tier/chart counts, mapping lines, which K8_* vars are present) — s2 and s3
consume them.

## 4. Missing required classes — waiver protocol

The runbook says "If any are missing, note it and proceed with what exists." This
plan proceeds **only with explicit user consent**: for each missing required class
(`config.env`, `tiers.yaml`, `namespaces.conf`, `timeout-overrides.conf`), tell the
user what will be skipped and get a yes. On consent, record a line in the run log:

```
WAIVED: <file> — user <circumstance> approved proceeding without it
```

The m1 gate greps the run log for `WAIVED: <file>` on every file missing from disk;
a silent gap fails the gate. `.envrc` is optional — a MISSING row needs no waiver.

## Done when

- `.git` exists at `{inputs.project_root}`
- all five classes rowed FOUND/MISSING in `{runs_dir}/inventory-report.md`
- every missing required class has its `WAIVED:` line in the run log
