# s1 — Fingerprint the site

Produce `{runs_dir}/site-fingerprint.md`: a compact, evidence-carrying summary of what
kind of site this is, which routes exist, and how auth works. Everything downstream
(registry authoring, goal flows, auth-gate handling) builds on this file. Read-only
probing — nothing here mutates the target.

## Method

### 1. Stack

- `curl -sI {inputs.target_url}` — server header, `x-powered-by`, cookies set
  (session names hint at the framework).
- Fetch `/` and look for framework markers in the HTML: Phoenix/Elixir app markers
  (`phoenix`, `data-phx-*` / Hologram `data-holo-*`), Next.js (`__NEXT_DATA__`),
  Rails (`csrf-param`), WordPress (`wp-content`), etc.
- If `{inputs.app_repo}` is set, cross-check: its `mix.exs` / `package.json` /
  framework dirs are ground truth over header guesses.
- Record each claim **with the observation that backs it** ("Phoenix — `data-phx-*`
  attributes on home HTML"), never a bare "elixir site".

### 2. Routes

- Try `/robots.txt` and `/sitemap.xml` — enumerate listed routes.
- Sample the home page's `<a href>` set (nav, footer) for the real link surface.
- Note 404 behavior on one nonsense path (soft-404 vs hard 404 matters for later
  element detection).
- Record the route list as bullets grouped by area (public / app / account), with the
  source of each group (sitemap vs nav crawl).

### 3. Auth

- Is there a login page? (probe `/login`, `/signin`, `/users/log_in`, or the nav's
  login link).
- Unauthenticated fetch of an app-route: does it 302 to an SSO provider
  (Authentik → auth.derobot.is on portfolio domains), a local login page, or 200 with
  a login form?
- Record: `login_page`, whether auth is OIDC-federated or local, and which routes
  appear gated (this seeds `site.yaml`'s `auth:` block and tells s4 when a goal needs
  credentials).

## Output format (the m1 gate greps these headers)

```markdown
# Site Fingerprint — {inputs.site_domain}

- Target: {inputs.target_url}
- Fingerprinted: <date>
- Browser tooling: {inputs.browser_tooling}

## Stack
- <framework/serve observations, each with its evidence>

## Routes
- <enumerated routes by area, with source (sitemap/nav/probe)>

## Auth
- <login page, federation shape, gated routes>

## Notes
- <anything that will matter at s2/s4: soft-404s, bot walls, cookie consent, etc.>
```

## Done when

- `{inputs.target_url}` answers 200.
- The file exists with `## Stack`, `## Routes`, `## Auth` sections — each claim backed
  by the observation that produced it (m1's verify string greps the headers; the run
  log should be able to quote evidence per claim).

If the target is unreachable or bot-walled, stop and escalate with the curl output —
there is no walkthrough to run against an unreachable site.
