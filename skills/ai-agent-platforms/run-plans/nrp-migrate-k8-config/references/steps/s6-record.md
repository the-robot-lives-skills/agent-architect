# s6 — Write the migration record and state the verdict

Upstream: the command's **Step 7 (Report)**, promoted to a structured, gated record.
Write `{runs_dir}/migration-record.md` wholesale (rewritten from run facts each
time — never appended to).

## Required sections (the gate counts `## ` headers — need ≥ 6)

```markdown
# k8-config Migration Record — {inputs.project_root}

## Files Found
(from inventory-report.md — five classes, FOUND/MISSING, counts; waiver notes)

## Files Generated
(k8-util-config.yaml + .k8-secrets.yaml — section-by-section settings count,
 destination: scratch or {inputs.output_dir} per dry_run)

## Validation Results
(each m3 check PASS/FAIL with the evidence — parse, apiVersion anchor, count
 parities with the actual numbers, secret separation, relative paths, legacy
 files untouched)

## Unmigrated Values
(every value that couldn't be migrated, with the reason — s5's judgment list)

## Deltas & Legacy Fallback
(deviations from the upstream command, if any; explicit statement that the legacy
 files remain on disk as the fallback until verified against a live
 helm-upgrade --list)

## Verdict & Next Steps
Verdict: DRY-RUN COMPLETE | MIGRATED | ESCALATED
```

## Verdict discipline

- `DRY-RUN COMPLETE` — dry run finished and validated; the project tree is untouched.
  Next Steps names the go-live move exactly: re-run with `dry_run=false` (or
  hand-place the scratch copies), then `helm-upgrade --config ./k8-util-config.yaml
  --list`.
- `MIGRATED` — dry_run=false placement happened, validated, and left uncommitted in
  the working tree. The record says **not committed** — the user reviews and lands
  the changes (the gate greps for this). Next Steps is the `helm-upgrade --list`
  smoke before deleting anything legacy.
- `ESCALATED` — a gate failed irreparably; name the failing check and the evidence.

A dry run that claims `MIGRATED` is a false verdict — the final checklist catches it.

## Secret hygiene (final gate — judge-checked)

Re-read `{runs_dir}/migration-record.md` and `{runs_dir}/inventory-report.md` and
confirm no secret VALUE appears anywhere — credential evidence is limited to file
paths, key names, presence checks, and section names. State where credential evidence
appears and that no value is present.

## Done when

Six sections present, `Verdict:` line matches the run mode, the not-committed
statement is present, and the record is secret-free.
