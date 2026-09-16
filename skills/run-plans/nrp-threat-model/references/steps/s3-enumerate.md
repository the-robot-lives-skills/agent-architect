# s3 — Enumerate STRIDE threats per boundary, seed the register

Seed `{runs_dir}/risk-register.md`. At this step likelihood/impact carry **provisional**
values (your best first guess) — s4 calibrates them against the rubric and the
validator enforces consistency. Do not leave L/I empty: downstream gates and the
bundled validator parse them.

## Register format (the validator parses exactly this)

```markdown
| ID | Threat | STRIDE | Boundary | L | I | Risk | Disposition | Mitigation / Acceptance |
|----|--------|--------|----------|---|---|------|-------------|-------------------------|
| R-01 | Forged JWT from weak secret lets attacker impersonate any user | S | TB-2 | 3 | 5 | High | open | — |
```

- ID: `R-` + two digits, unique, never reused.
- STRIDE: exactly one letter — `S` `T` `R` `I` `D` `E`.
- Boundary: the `TB-n` the threat crosses or sits behind (always fill one; if a threat
  spans boundaries, pick the outermost and say so in the description).
- Disposition: `open` at this step; s5 changes it to `mitigated` or `accepted`.
- Mitigation/Acceptance: `—` at this step.

## STRIDE categories (complete fallback — use verbatim if the threat-modeler skill is absent)

| Letter | Category | Ask per element | Typical controls |
|--------|----------|-----------------|------------------|
| S | Spoofing | Can an attacker impersonate a user or service here? | mTLS, strong auth, key rotation |
| T | Tampering | Can data be altered in transit or at rest? | Signatures, integrity checks, immutable logs |
| R | Repudiation | Can an actor deny performing this action? | Audit logging, non-repudiation controls |
| I | Information Disclosure | Can data leak to unauthorized parties? | Encryption, access control, classification |
| D | Denial of Service | Can this be made unavailable? | Rate limits, autoscaling, circuit breakers |
| E | Elevation of Privilege | Can someone gain more privilege than intended? | Least privilege, RBAC, input validation, sandboxing |

## Procedure

1. For **every** boundary TB-n from threat-model.md, walk its entry points and data
   flows and ask all six STRIDE questions. Record every plausible threat — s4's scoring
   exists precisely so over-recording is cheap and under-recording is not.
2. If a category genuinely has no threat at a boundary, note the justification in the
   register's notes section — but the **plan gate** requires at least one row per
   category across the whole register and at least six rows total, so coverage must be
   complete somewhere.
3. Workflow overlays (apply on top of the STRIDE pass):
   - `web-app-review` — check each OWASP Top-10 category; injection, broken access
     control, and auth failures usually surface as T/E/S rows at the app boundary.
   - `k8s-audit` — pod securityContext, RBAC over-grant, missing NetworkPolicy,
     unencrypted Secrets, unpinned images → E/I/T/D rows.
   - `compliance-gap` — map each in-scope requirement's failure mode to a row; the gap
     itself is the threat.
   - `ir-plan` — the top scenarios from the register become the IR plan's scenarios;
     enumerate generously, s4 will rank them.
4. Provisional L/I: score instinctively but record honestly; s4 recalibrates.

When done, run the two s3 `done_when` checks mentally — six categories, every row has
a TB — before declaring the step complete.
