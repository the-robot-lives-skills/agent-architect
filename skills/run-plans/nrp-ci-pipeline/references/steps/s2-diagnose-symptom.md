# s2 — Diagnose the symptom (root cause)

Goal: name the root cause in the audit's `## Symptom` section with quoted evidence.
Check the known fleet failure modes before inventing a new one — most portfolio CI
breakage to date is one of these:

## Known failure-mode table (check in this order)

| Failure mode | Signature | Fix class (s3) |
|---|---|---|
| **Org billing / spending cap** | every run fails instantly; errors mention billing, payment, or spending limit | NONE — stop, report to user (file edits cannot repair billing; fleet precedent: 2026-08 `the-robot-lives` outage where push-to-main silently stopped deploying) |
| **Liquibase CLI missing in test job** | `mix test` dies: `** (Mix) liquibase CLI is required…` (start-app schema trap) | install liquibase in the CI test job |
| **Empty BuildKit cache mount** | buildx `RUN mix compile` fails `dependency is not available, run mix deps.get` while a `--mount=type=cache,id=…,target=/app/deps` comes up empty | replace cache mounts with lockfile-gated layers (or fix sharing/scope); suffix cache IDs with `${TARGETARCH}` if cross-arch |
| **QEMU JIT segfault (Next/Turbopack)** | `qemu: uncaught target signal 11` during `npm run build` under `--platform linux/amd64` on arm64 | binplace Dockerfile: compile on `$BUILDPLATFORM`, `prod-deps` stage on `$TARGETPLATFORM` |
| **BEAM JIT under emulation** | Erlang `Exec format error` / RWX page corruption | `ERL_AFLAGS="+JMsingle true"` — NEVER `+J false` (invalid in OTP 28, exits 1) |
| **Concurrency cancellation** | runs conclude `cancelled`, killed by newer pushes | concurrency groups; `cancel-in-progress` only where intended |
| **Dev-env compile waste** | test job compiles `MIX_ENV=dev` artifacts; cache holds dev artifacts only | compile `MIX_ENV=test`; key caches on the test env |
| **`continue-on-error` masking red** | deploys ship with failing tests | remove from the push path entirely |

For symptom `slow`, the "root cause" is the top of the critical path: the largest
sequential contributors from the s1 job inventory (usually full dep re-downloads, a
cold docker build, or a monolithic test tier).

## Writing the section

`## Symptom` must contain: the class (`{inputs.symptom}`), a one-sentence root cause,
and at least one quoted evidence line (error line, run timing, or the empty-workflows
listing). The runner restates those quotes in the run log — the gate is judge-checked
and the quotes are the evidence.

If the diagnosis is billing-class, **stop the plan here** and report — do not proceed
to s3.
