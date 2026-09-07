# Operate and Observe

Stage 6 of the SDLC loop: run the product in production, see failures before users report them, and convert incidents into prevention. No sibling owns SRE practice — sdlc-engineer holds this doctrine.

> For alerts/dashboards-as-code tooling (Terraform provider, JSON quirks), see **signoz-terraform-provider**.
> For infra-level failure modes (pods, HPA, storage, networking), see **kubernetes-engineer**.

## Telemetry minimum viable set

Per product, before launch — not "later":

| Signal | What | How |
|--------|------|-----|
| RED per endpoint | Rate, Errors, Duration (p50/p95/p99) | auto-instrumentation at router/framework layer |
| Saturation | CPU, memory, queue depth, DB connections, disk | node/exporters via infra layer |
| Business events | signup_completed, upgrade, core_action_success/fail | **structured events with attributes** (user_id, plan, cohort, variant) — not parsed from log text |
| Client vitals | LCP, INP, CLS, JS error rate | RUM snippet or edge collector |
| Dependencies | upstream API latency/error, external provider health | instrument every outbound client |

Rules:

- Business events are first-class telemetry. If a KPI can only be computed by grepping logs, it does not exist for Operate purposes.
- Every new endpoint/feature ships its RED signals by default (framework middleware), plus at least one business event if it touches the core loop.
- Log quality bar: request-id correlation, no PII/secrets, error logs carry stack + context. Logs are for debugging; metrics/events are for dashboards and alerts.

## SLO practice

Pick **2–4 SLOs on user journeys**, not 40 on infrastructure. An SLO a team never consults is inventory, not governance.

Good SLO shapes:

- "Critical path availability: non-5xx responses on core journey endpoints ≥ 99.5% over 30d"
- "Core action latency: p95 < 800 ms on primary write endpoints over 30d"
- "Activation flow success: ≥ 95% of started onboarding flows complete within 24h"

```yaml
# slo.yaml — one per product, versioned with the code
product: <name>
slos:
  - name: core-journey-availability
    slug: availability
    description: Non-5xx on critical path endpoints
    sli:
      type: ratio
      good_events: http_requests_total{route=~"/api/(core|critical).*", status!~"5.."}
      total_events: http_requests_total{route=~"/api/(core|critical).*"}
    window: 30d
    target: 99.5
    error_budget_policy: freeze   # freeze | throttle | burn-down-meeting
  - name: core-action-latency
    slug: latency
    description: p95 under 800ms on primary writes
    sli:
      type: latency
      metric: http_request_duration_seconds
      route_match: /api/(core|critical).*
      quantile: 0.95
      threshold_ms: 800
    window: 30d
    target: 99.0
    error_budget_policy: throttle
on_call:
  runbook_dir: docs/runbooks/
```

**Error budget = release throttle.** Budget burning fast → slow the ramp of feature flags, prioritize reliability tickets, skip non-essential deploys. Budget intact → ship freely. This is the only mechanism that keeps "move fast" and "stay up" from arguing forever.

## Dashboards that get used

One **overview dashboard per service**, nothing else by default:

- Row 1 — golden signals: request rate, error rate, p95/p99 latency, saturation (top 3 resources).
- Row 2 — business KPI strip: signups today, active users, core-action success rate, revenue-adjacent metric.
- Every alert definition links its dashboard panel; every panel that can go red links a runbook.
- If a dashboard has not been opened in 90 days, delete it. Dashboards are consumables, not monuments.

> Dashboard-as-code workflow lives in **signoz-terraform-provider**; keep panels versioned next to the service.

## Alert design

**Symptoms over causes.** Page on what users feel ("checkout error rate > 2%"), not on what might cause it ("CPU > 80%"). Cause-metrics go on dashboards, not in pager channels.

| Severity | Meaning | Delivery | Response expectation |
|----------|---------|----------|---------------------|
| Page | users actively hurt, error budget burning | phone/push, 24/7 | acknowledge <5 min, mitigate <30 min |
| Ticket | degraded but survivable; budget leaking slowly | issue assignment | same/next business day |
| Signal | worth knowing, no action yet | dashboard annotation / digest | review weekly |

Anti-fatigue ritual (monthly, 15 min):

1. List every alert that fired in 30 days. For each: was it actionable? did someone act within SLA?
2. No-action alerts get tightened, demoted a severity, or deleted. No orphans.
3. Any alert that fired >3×/week with no action is deleted — it is training the team to ignore the channel.
4. Target: a human can read every page-worthy alert and know what to do without investigation.

## Incident response ladder

```
detect (alert or user report)
  → triage (assign severity, name an incident lead)
  → mitigate (stop the bleeding: flag off / roll back / scale / shed load)
  → communicate (status note to users if user-visible; internal channel updates every 30 min)
  → resolve (verify recovery on dashboards, close watch window)
  → postmortem within 48h
```

Mitigation first, diagnosis second. In the moment, choose the fastest reversible action from the rollback doctrine (see build-verify-release.md) — root-cause analysis belongs in the postmortem, not the outage.

Severity and response table:

| Sev | Definition | Roles | Comms cadence |
|-----|-----------|-------|---------------|
| SEV1 | core journey down or data loss | lead + comms + investigator (can be same person at small scale) | status page + user comms; internal every 30 min |
| SEV2 | major feature degraded, workaround exists | lead | internal hourly |
| SEV3 | minor, contained | assignee | ticket updates |

Rules:

- The person mitigating does not debug; the person debugging does not communicate. Split the roles when there are two people.
- Every mitigation taken gets logged with a timestamp — the postmortem timeline is assembled from these, not memory.

## Blameless postmortem template

```markdown
# Postmortem: <incident title> (<date>)
Severity: SEV? | Duration: detect→resolve | Author: <name>

## Impact
Users affected: <count or %>. Business impact: <metric deltas>. Data loss: yes/no.

## Timeline (UTC)
- HH:MM change/trigger deployed or event occurred
- HH:MM first alert / detection
- HH:MM triage, severity assigned
- HH:MM mitigation applied (what)
- HH:MM recovered, verified on dashboard

## Root cause
What technically happened. The chain, not the proximate bug.

## Contributing factors
- Why did detection take as long as it did?
- Why did mitigation take as long as it did?
- Process/env factors (missing alert, unclear runbook, risky change shipped un-flagged)

## What went well
Detection, mitigation, or comms that worked — keep these.

## Action items
| # | Action | Type | Owner | Ticket | Due |
|---|--------|------|-------|--------|-----|
| 1 | Add alert on X with threshold Y | preventive | @dev | TICKET-1 | date |
| 2 | Flag-guard the risky path | preventive | @dev | TICKET-2 | date |
| 3 | Accept risk: <why not fixing> | acceptance | @owner | — (noted) | — |

## Lessons
One paragraph. What would we tell last week's selves?
```

Blameless means: names appear only as owners of future actions, never as causes. "X deployed the bug" is banned; "the deploy pipeline allowed an un-flagged risky change" is the finding.

## Incident → loop

Every incident produces **at least one** of:

- a preventive ticket (alert, guard, flag, test, runbook) that enters Plan with a real owner, or
- an explicit risk-acceptance note in the postmortem (risk known, not worth fixing now, revisit date set).

Silent closure ("we'll be careful") is not allowed. This is the Operate → Learn → Plan loop closure; postmortem action items are tracked to completion the same as feature tickets.

## Monitoring-as-code workflow

Dashboards, alerts, and SLOs are versioned like infrastructure:

1. Alert or panel changes go through PR review, like code — never hand-edited in the UI alone.
2. UI edits are treated as drift: imported back into config or reverted within the week.
3. New feature checklist includes "alert + panel definitions in the same PR as the feature code."
4. CI validates definitions (schema/JSON correctness) before apply.

> The exact provider, import, and JSON-quirk guidance for SigNoz: see **signoz-terraform-provider**.
