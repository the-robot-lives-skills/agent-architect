# s2 — Decompose: context, data flows, trust boundaries

Produce `{runs_dir}/threat-model.md`. This is the substrate every later step works
from: threats attach to boundaries (s3), scores attach to threats (s4), mitigations
attach to risks (s5). A vague decomposition poisons all three.

## Required sections (the m1 gate greps for exactly these headings)

```markdown
# Threat Model — <target>

## Context            # what the system is, who runs it, one paragraph
## Data Flow          # context diagram + level-1 DFD (mermaid)
## Trust Boundaries   # one ### TB-n subsection per boundary
## Entry Points       # every place external input arrives
## Assets             # what an attacker wants, ranked by sensitivity
## Actors             # users, services, admins — and adversaries
```

## Workflow-specific decomposition

| {inputs.workflow} | How to decompose |
|---|---|
| `architecture` | Read the repo's architecture docs and module map; draw the context DFD from deploy topology (ingress → app → data). |
| `web-app-review` | Walk the route table / API spec: every route is an entry point; map auth boundaries (anonymous → session → admin). |
| `k8s-audit` | Read Helm charts/manifests: namespaces, NetworkPolicies, RBAC, Secret mounts define the boundaries. |
| `compliance-gap` | Decompose by data category (PII, credentials, payment) — boundaries are where data categories change custody. |
| `ir-plan` | Decompose by blast radius: which components failing which way constitute an incident; boundaries are containment seams. |

## Trust boundary conventions (the gate greps `^### TB-[0-9]+`)

Each boundary gets a numbered subsection:

```markdown
### TB-1 — Internet edge → application
Separates: untrusted public traffic from the app runtime.
Crossed by: HTTPS requests (auth headers, form bodies), outbound webhooks.
Controls in place: WAF, TLS termination, rate limiting.
```

Number boundaries in trust-decreasing order (TB-1 = outermost). Every entry point must
sit at a boundary; every data flow must either stay inside one boundary or cross
exactly the boundaries listed. If a flow's boundary is unclear, that ambiguity IS a
finding — record it in the boundary's subsection and flag it for s3.

## Diagrams

Mermaid renders in the run log and on most markdown viewers — use it for the context
diagram (external actors → system → data stores) and the level-1 DFD (processes,
stores, and TB crossings marked). Depth beyond level-1 only when a boundary is too
dense to read.
