---
name: nrp-go-live-hostname
description: Executable run plan lighting up a new hostname for an already-deployed cluster app — explicit Cloudflare A record (wildcard DNS does not auto-cover new hosts), TLS via the *.noizu.com wildcard or a minted per-domain origin cert landed in .secrets/ + Infisical, ArgoCD repository-secret (3 keys) and Application wiring applied by hand, live HTTPS verification, and a go-live record naming the Terraform drift to reconcile. Use when standing up a new subdomain or portfolio domain against the cluster.
---

# nrp-go-live-hostname

Takes a hostname from "dark" to "serving 200 over valid TLS through the cluster",
gate by gate, and leaves a record that names exactly what drifted from Terraform and
what to register where. The manifest (`plan.yaml`, `noizu.run-plan/v1`) is normative —
this file orients; the runner executes from the manifest.

## The go-live shape (30 seconds)

1. **Preflight & conflict check** — tooling present, cluster reachable, hostname NOT
   already live (a 200 at M1 means someone beat you to it — stop and reconcile).
2. **Explicit A record** — the `*.noizu.com` (and cross-account `*.therrobotlives.com`)
   wildcards do NOT auto-cover new hosts: uncovered hostnames return Cloudflare error
   1014 until an explicit proxied A record to the cluster edge IP exists. Created via
   CF API/dashboard on the zone's account — user-gated, and it is Terraform drift by
   construction.
3. **TLS** — `*.noizu.com` hosts ride the `/shared/tls` wildcard; every other zone gets
   a per-domain CF origin cert minted with the SAME account's token, landed in
   gitignored `.secrets/tls/` + seeded to Infisical. Certs are never committed.
4. **ArgoCD wiring** — repository secrets need THREE data keys (`sshPrivateKey`, `type:
   git`, `url`), and `argocd/apps/*.yaml` is NOT GitOps-reconciled: `kubectl apply` is
   the only thing that makes a manifest change live. Both hops are user-gated.
5. **Live verify** — DNS resolves to the edge IP, HTTPS 200, cert SAN covers the host,
   ArgoCD Synced+Healthy, content marker when provided.
6. **Reconcile & record** — the drift pointer (A-record include for the zone dir,
   advisory `terragrunt plan`), Infisical section pointer if a cert was minted, and
   monorepo registration handoff notes. This plan does not commit to the monorepo.

## Milestones

| # | Gate | Evidence |
|---|------|----------|
| m1 | Preflight & conflict check | tools + cluster reachable, curl non-200 (not already live), zone identified in `zone.txt` |
| m2 | Explicit A record live | dig resolves the host to the cluster edge IP; creation path recorded |
| m3 | TLS provisioned | decision recorded; cert material inspected; no key material outside gitignored `.secrets/` |
| m4 | ArgoCD wiring applied | repo secret with 3 keys matches the app repoURL; Application + ingress exist |
| m5 | Live verify | HTTPS 200, SAN coverage, Synced+Healthy, conditional content marker |
| m6 | Reconcile & record | six-section go-live record incl. drift pointer + handoff notes |

## Standing rules this plan encodes

- **Certs never commit.** Cert/key material goes to Infisical (section-scoped) and the
  gitignored `.secrets/` tree — the M3 gate fails the run if anything cert-shaped
  appears outside those paths.
- **Live-infra mutations are user-gated.** DNS record creation, cert minting, and every
  `kubectl apply` in this plan carry `confirmation: user`. Verify-only steps do not.
- **Derive domain strings shell-side.** Domain tokens in hand-typed paths/commands have
  a history of spelling corruption; s2 derives the zone from the hostname with shell
  expansion and the preflight checklist enforces the habit.
- **This plan does not deploy apps.** If the app behind the hostname still needs a
  release, run **nrp-release-promote** first (declared `related` in the manifest).

> For the manifest schema, see **run-planner** (`references/plan-manifest-spec.md`).
> For cutover/incident semantics (ordering rule, webhook denials, per-revision guard),
> see the monorepo's `docs/runbook-domain-cutover.md`.
