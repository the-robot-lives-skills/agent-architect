# s6 — Author critical-path specs

One spec per `critical`-tier row in the gap table (≥ 3 files under
`cypress/e2e/critical/`). The m4 gate compares gap-table rows to spec filenames — name
specs after the path they cover (`auth-loop.cy.ts`, `track-time.cy.ts`), not after
page numbers.

## Method

- **Itinerary, not click-throughs**: for each user path, write the shortest state
  journey that exercises it — deep-link straight to the page under test where auth
  state allows (jump-to-SUT) instead of clicking through the menu tree in every spec.
  Shared journey prefixes (login → org → workspace) belong in a step-library helper
  (`cypress/e2e/_helpers.ts`), invoked, not repeated.
- **Data seams**: seed state through the backend/API (`cy.request` against seed
  endpoints, fixtures, or test factories) — never by driving UI to *arrange*, only to
  *act and assert*. If the app has no seed path, note that in the spec header comment;
  it is the first fixture debt to record.
- **Network antiflake**: route/stub third-party calls (analytics, media embeds) in
  `cy.intercept`; wait on assertions, not on timers.
- **SSO-heavy specs**: full SSO loop specs (login through Authentik) follow the s4
  house rules — one `cy.session` per spec, `visitAuthed()` retries, shadow-DOM pacing.
  If the app has a local test-auth bypass (dev-mode password login), prefer it for
  non-auth specs and keep exactly ONE spec exercising the real SSO chain.

## Budget discipline

The critical tier must fit the budget from tier-design.md (default ≤ 10 min). Auth is
usually the cost driver — one cached session per spec, not per test. If the authored
suite visibly exceeds budget, move specs to `full` (with a row update in the gap
table's planned-tier column) rather than inflating the budget.

s7 runs and times the suite — author with that reckoning in mind.
