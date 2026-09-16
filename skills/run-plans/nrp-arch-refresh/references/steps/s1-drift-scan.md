# s1 — Drift scan across the five validation lanes, evidence-path register

Fill `{runs_dir}/drift-register.md` by comparing what the docs claim against what
the code is. For big repos, delegate each lane to a scout/tasker and merge their
findings — but the evidence paths land here, verified by you. Mode note:
**drift-check-only stops after this step** — everything downstream runs as its
no-op form, and the record (s7) documents findings only.

First read the current state: `docs/PROJ-ARCH.md`, `docs/PROJ-ARCH.summary.md`,
and every `docs/arch/*.md`. Extract the claims before you check anything — you
are auditing claims, not vibes. Mark any section carrying human annotations
(decision rationale, incident notes, dated asides) as a **preserve row** in the
Discoveries section — s3 must merge those, not regenerate them.

## The five lanes

| Lane | Compare | Against | Typical drift |
|---|---|---|---|
| Layers | claimed components/layers and their paths | actual directories and modules | renamed/moved modules; components that no longer exist; new top-level modules undocumented |
| Services | claimed services, stores, queues, and their config/schema paths | manifests and config on disk (mix.exs, package.json, docker-compose, helm values, liquibase dirs) | config moved; new services (cache, search, queue) absent from docs; dead services still listed |
| Patterns | claimed architectural patterns with file locations | the cited implementations | pattern refactored away; deprecated pattern still presented as current; new cross-cutting pattern undocumented |
| Stack | claimed framework/library versions | manifest files (mix.exs/mix.lock, package.json, pyproject.toml, .tool-versions) | version bumps; new frameworks; dropped dependencies |
| Diagrams | components/nodes in every ```mermaid / ```plantuml fence | the same reality as above | diagram shows removed nodes; new edges missing; ERD missing new entities |

Discovery method, per lane: inventory first (`ls` the module/service roots, read
the manifests), then diff against the claim list you extracted — not the reverse.
Claims that check out are **Current** rows too; they are what proves the scan ran.

## Register format

```markdown
# Drift Register — <repo> @ <date>

## Layers
| Claimed | Status | Issue | Evidence |
|---|---|---|---|
| ... | Current / Missing / Renamed / Changed | ... | `lib/foo/bar.ex` |

## Services
## Patterns
## Stack
## Discoveries
- new components/services/patterns not in docs (each with an evidence path)
- preserve rows (human-annotated sections)
```

Rules:

- **Every row's Evidence cell is a repo-relative path that exists.** Run
  `test -e "{inputs.repo_path}/<path>"` on each and state the result in the run
  log — this is the gate. A row whose evidence cannot be located gets rewritten
  with a real path, never waved through.
- Status vocabulary: `Current` (docs right), `Missing`, `Renamed`, `Changed`,
  `New` (code exists, docs don't mention it), `Stale` (docs claim something
  deprecated). No blank cells — the gate greps for them.
- Disposition is NOT this step's job (that lands in s5); this step only finds and
  evidences drift.

## Gate

The step verify is mechanical (register present, five `##` sections, no blank
cells). The judge-checked half is the evidence-path sweep — read the register row
by row in the run log, stating each `test -e` result.
