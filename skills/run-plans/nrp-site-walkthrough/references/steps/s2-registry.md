# s2 — Author the registry

Turn the fingerprint and the named goals into the durable YAML registry under
`.npl/sites/{inputs.site_domain}/`. This is the site-walkthrough skill's registry
format; when the skill is installed, load it (its `references/page-inventory-guide.md`
and `references/goal-flow-patterns.md` carry the depth). This guide restates the
minimal schema so the step works without it.

Two rules before anything:

- **Selectors come from the live DOM** — open each page with the declared browser
  tooling (`read_page` / `find`) and record real selectors. If `{inputs.app_repo}` is
  set, cross-check against source templates. A guessed selector fails at s4, where it
  costs a repair attempt.
- **Never delete pre-existing registry content** — a previous run's pages/goals stay;
  this run adds/updates what its goals need.

## Files to author

### `.npl/sites/{inputs.site_domain}/site.yaml`

```yaml
domain: {inputs.site_domain}
name: <human name>
base_url: {inputs.target_url}
last_audited: <today>
tags: [<from fingerprint>]

global_nav:
  - label: Home
    page: home
  # ...from the fingerprint's route enumeration

auth:
  login_page: login            # page id, or omit if no auth
  requires_auth_pages: [<page ids>]
```

### `pages/*.yaml` — one per page any goal touches (plus home)

```yaml
page: shop
url_pattern: /shop
title: Shop — Browse Products
requires_auth: false

elements:
  - id: search-bar
    type: input
    selector: "#product-search"      # REAL selector from the live DOM
    description: Product search field
    actions: [type, submit]

affordances:
  - search products by keyword

exit_points:
  - page: product-detail
    via: product-card click
```

### `goals/<goal-id>.yaml` — one per id in `{inputs.goals_list}`

Goal ids: lowercase-kebab the caller's names (`sign-up`, `find-pricing`). Each file
must satisfy the m2 shape gate (bundled `check_goal_registry.sh`):

```yaml
goal: sign-up
description: A first-time visitor creates an account
preconditions:                 # REQUIRED — ≥1
  - site is accessible
  - test email address available
success_criteria:              # REQUIRED
  - dashboard visible with the new account's name
estimated_steps: 4-6

flow:                          # REQUIRED — ≥2 '- id:' entries
  - id: start
    action: navigate
    target: home
    next: open-signup
  - id: open-signup
    action: click
    target: signup-link
    on_success: fill-form
    on_failure: escalate-no-signup    # REQUIRED — ≥1 fallback edge somewhere in the flow
  - id: fill-form
    action: form-fill
    target: signup-form
    fields: [email, password]
    next: done
  - id: escalate-no-signup
    action: terminal
    result: failure
    reason: "No signup affordance found from home"
  - id: done
    action: terminal           # REQUIRED — a terminal 'result: success' step
    result: success
    verify: "Dashboard visible with account name"

variables:
  email:
    description: test address to register
    example: walkthrough-test@example.com
```

Flow-action vocabulary: `navigate` (page id/URL), `click`, `form-fill`, `input`,
`select`, `assert`, `terminal`. Decision steps carry `on_success` / `on_failure`
edges; model the *real* fallback a user would take (browse instead of search, footer
link instead of nav button) — a flow with no `on_failure:` edge fails the gate, and a
fallback that no human would take fails review at s4.

## Validate before done

```bash
{plan_root}/bundled/check_goal_registry.sh .npl/sites/{inputs.site_domain}/goals
```

Exit 0 = shape gate passes. If PyYAML is available, additionally
`python3 -c "import yaml; yaml.safe_load(open('<file>'))"` each new file — the
validator checks shape, not full parseability.

## Done when

- `site.yaml` names `domain: {inputs.site_domain}` and a `base_url`.
- ≥1 page inventory exists under `pages/`.
- The bundled validator exits 0 on `goals/`.
- **Two-way traceability**: every id in `{inputs.goals_list}` maps to a
  `goals/<id>.yaml` with a matching top-level `goal:` id, and no goal YAML exists
  that isn't in `{inputs.goals_list}` — quote the two-way mapping in the run log
  (m2's judge-checked item).

If `{inputs.goals_list}` names a goal the site structurally cannot express (no signup
at all), author the goal YAML anyway with a terminal-failure flow and flag it in the
run log — s4 will record the honest FAIL rather than silently dropping the goal.
