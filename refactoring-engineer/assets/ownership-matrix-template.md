# Ownership Matrix

> Fill at pipeline stage 5. HARD RULES: one file, one owner; shared files coordinator-owned and frozen; merge order = matrix order (see references/parallel-decomposition.md §Non-Overlap Rules).

```yaml
project:
  tracks:        # N
  interface_rev: # frozen revision all tracks started from
```

## Shared (Coordinator-Owned, Frozen)

| File | Role | Frozen at rev | Change requests |
|---|---|---|---|
|  | interface definitions |  |  |
|  | shim |  |  |
|  | contract tests |  |  |

## Track Grid

| Track | Owner | Branch | Files owned | May read | May edit | Merge order | Status (assigned/running/done/gate-fail) | Done when |
|---|---|---|---|---|---|---|---|---|
| 1 |  |  |  | interfaces | own files only | 1 |  |  |
| 2 |  |  |  | interfaces | own files only | 2 |  |  |
| 3 |  |  |  | interfaces | own files only | 2 |  |  |
| 4 |  |  |  | interfaces | own files only | 3 |  |  |

## Conflict Check (must pass before tracks launch)

- [ ] Every inventoried file appears in exactly one row (or in Shared)
- [ ] No track's "files owned" intersects another's
- [ ] Interface/shim/contract files are NOT in any track
- [ ] Merge order respects dependencies (foundation → leaves → caller migrations)
- [ ] Track briefs issued: owned files + frozen interface + contract suite + budget rules, nothing else

## Integration Gate Log (stage 7)

| Merge # | Track merged | Gate result (build/tests) | Failures → reassigned to | Notes |
|---|---|---|---|---|

Exit criteria: [ ] all tracks merged  [ ] whole suite green  [ ] contract suite green  [ ] single green tree
