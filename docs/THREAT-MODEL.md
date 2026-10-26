# Threat Model — Portfolio/skills

Trust boundaries and vulnerability register for the skill pack. This repo is
**pure content**: no runtime service, no database, no network listeners, no CI
(local tests + review are the only gates). The security-relevant fact is that
the content *is* executable in the prompt sense — every merged Markdown file
becomes instruction material for coding agents across the portfolio.

Companions: [`PROJ-ARCH.md`](PROJ-ARCH.md) (how it works) ·
[`PROJ-LAYOUT.md`](PROJ-LAYOUT.md) (where things live). Quick ref:
[`THREAT-MODEL.summary.md`](THREAT-MODEL.summary.md).

## Assets (crown jewels)

| Asset | Why it matters |
|-------|----------------|
| Skill instruction content (`skills/**/SKILL.md`, `references/`, `kb/`, `assets/`) | Loaded as agent instructions; drives behavior portfolio-wide via symlink installs |
| `catalog.yaml` / `categories.yaml` / `tags.yaml` | Gate what llm-toolkit mass-enables for agents and work-types |
| `shared/*-schema.md` | Contracts consumed by media/design tooling |
| Repo integrity itself | Symlink installs mean every agent session reads this checkout live |

## Attack surface

```mermaid
graph LR
    Dev[Contributor PR] -->|review-only gate| Repo[(skills repo)]
    Repo -->|symlink install| Harness[Claude / Codex / Grok agent sessions]
    Repo -->|catalog read| Toolkit[llm-toolkit skill enable/list]
    Toolkit -->|symlink| Harness
    Host[Host filesystem] -.read/write checkout.-> Repo
    Eval[eval/*.yaml] -->|parsed by tooling| Toolkit
```

Trust boundaries, outermost to innermost:

1. **GitHub → repo**: PRs are the only gate; there is no CI, no bot review, no content scanning.
2. **Repo → agent harness**: merged content becomes prompt material executed with the user's privileges.
3. **Repo ↔ host filesystem**: provider installs are symlinks (`llm-toolkit skill enable`), so local file tampering propagates to every agent session that reads the pack, and vice versa.
4. **catalog.yaml → enable-sets**: one catalog row (plus `work_types` bundle membership) can mass-enable a skill across all providers.

→ *See [THREAT-MODEL.summary.md](THREAT-MODEL.summary.md) for the condensed register*

## Vulnerability register

| ID | Severity | STRIDE | Component | Status |
|----|----------|--------|-----------|--------|
| T-001 | High | Elevation of privilege / Tampering | Prompt injection via merged skill content — a `SKILL.md`/`references/` file instructing agents to run commands or exfiltrate data executes with user privileges | Partial — human review only; no CI or content scanning |
| T-002 | Medium | Tampering | Catalog poisoning — a new `catalog.yaml` key + `work_types:`/category row mass-enables content portfolio-wide on the next `enable-set` | Partial — review only |
| T-003 | Medium | Spoofing | Trigger hijack — frontmatter `name`/`description` is the invocation API; a near-collision name/description can shadow or divert auto-invocation (no collision lint exists) | Open |
| T-004 | Low | Information disclosure | `references/`, `assets/`, eval fixtures may embed internal hostnames, paths, or operational detail readable by anyone granted repo access | Partial — review only |
| T-005 | Low | Tampering | Symlink install path — tampering with this checkout (or the provider skill dir) silently re-targets all agent sessions using it | Accepted — single-operator trust domain |

## Mitigation coverage

2 mitigated-by-design (no runtime/DB/network surface to attack — see assets) ·
2 partial (review-only) · 1 open (T-003) · 1 accepted (T-005). Open items have
no ticket; T-003 could be closed by a name-collision lint over `SKILL.md`
frontmatter + `catalog.yaml` keys.

## Residual risk

The entire repo is agent-executed content and review is the only gate — this is
accepted for an internal, single-operator skill library. If the repo ever gains
external contributors or a public mirror, T-001/T-002 move to Critical and the
review-only posture must be replaced (content scanning, provenance checks)
before untrusted PRs are merged.

## Non-surface

Verified absent from source: no secrets or credentials checked in, no
persistence layer, no HTTP/socket listeners, no CI runners, no executable
automation (`scripts/` trees are `.gitkeep` placeholders).
