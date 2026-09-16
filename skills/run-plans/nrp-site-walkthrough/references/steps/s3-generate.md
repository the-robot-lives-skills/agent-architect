# s3 — Generate the walkthrough scripts

For each `goals/<goal-id>.yaml`, generate `.npl/sites/{inputs.site_domain}/walkthroughs/<goal-id>.md`
— the executable script s4 will drive. This is the site-walkthrough skill's "Walkthrough
Script Output" format. The generation is mechanical *if* the registry is good: every
flow step, edge, and selector already exists as data. Do not improvise steps that
aren't in the registry — if a needed step is missing, fix the registry and regenerate.

## Required format

```markdown
# Walkthrough: Sign Up

**Goal:** A first-time visitor creates an account
**Registry:** goal=sign-up · pages=[home, signup] · elements=[signup-link, signup-form, submit-button]

## Preconditions
- [ ] Site is accessible at {inputs.target_url}
- [ ] Test email address available

## Steps

### 1. Navigate to Home
- [ ] Go to {inputs.target_url}
- [ ] Verify home page loads

### 2. Open Signup
- [ ] Click signup-link (`a[href="/signup"]`)
- **If success:** → Step 3 (Fill Form)
- **If failure:** → Step 4 (Escalate — no signup affordance)

### 3. Fill Form
- [ ] Fill email and password on `#signup-form`
- [ ] Submit
- [ ] Verify dashboard visible with account name

### 4. Escalate — no signup affordance
- ❌ FAIL — record what WAS available (nav labels, footer links) as evidence

## Success Criteria
- [ ] Dashboard visible with the new account's name
```

## The rules the gates check

- **One script per goal** — `walkthroughs/*.md` count must equal `goals/*.yaml` count
  (m3 verify).
- **Every script carries the `**Registry:**` line** — `goal=<id> · pages=[…] ·
  elements=[…]` — that's what m3's `grep -L '^\*\*Registry:\*\*'` checks and what
  makes a script traceable back to registry ids instead of free-floating prose.
- **Branching is explicit**: any step whose flow entry has `on_failure:` must show its
  "If failure →" branch in the script. A script that only models the happy path is a
  generation defect — the whole point of the fallback edges was that failure paths are
  first-class.
- **Selectors ride along**: each step quotes the registry selector in parens, so the
  executor (and the repair ladder at s4) knows exactly what was expected.
- **Terminal steps are unambiguous**: the success step's `verify` text becomes the
  final checkbox; failure terminals render as "❌ FAIL —" lines with the reason.

If the site-walkthrough skill is installed, it can also emit the Mermaid task-flow
graph per goal — include it under a `## Flow` heading (useful, not gated).

## Done when

- Counts match: one `walkthroughs/<goal>.md` per goal YAML, ≥1.
- Every script has its `**Registry:**` citation line.
- Spot-check one script against its goal YAML end-to-end: every flow step appears, in
  order, with its edges — quote the spot-check in the run log.
