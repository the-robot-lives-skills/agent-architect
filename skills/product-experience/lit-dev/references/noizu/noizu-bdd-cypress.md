# Noizu Integration: BDD-Style Cypress Testing for Lit Islands

How Noizu verifies lit components end-to-end. Repo layout: [noizu-tobor-kit.md](noizu-tobor-kit.md).
**Per-family stub location and helper API: `Portfolio/Libs/tobor-kit/docs/CONVENTIONS.md` §7.**
Deploy: [noizu-cdn-deploy.md](noizu-cdn-deploy.md).

Kit families ship loadable Cypress helpers next to the element:

```
web/src/components/<slug>/test/
  e2e/<tag>.cy.ts    # stub spec (Given/When/Then in describe/it)
  steps.ts           # actions a host spec can import
  asserts.ts         # mount-proof + behavior asserts
  commands.ts        # optional Cypress.Commands.add wrappers
```

Host apps import those modules (or load `commands.ts` from `supportFile`) rather
than rewriting mount-proof logic. Shared helpers: `web/src/lit-test/cypress.ts`.
`web/cypress.config.ts` `specPattern` includes `src/components/**/test/e2e/**/*.cy.ts`.

## Conventions (reference: infra.noizu.com)

The canonical spec lives at `Portfolio/WebApps/Internal/infra.noizu.com/e2e/lit-components.cy.ts`.
Follow its shape for new island tests — **no `.feature` files in this codebase**; BDD
discipline is expressed as Given/When/Then structure inside plain `describe`/`it` blocks.

### Config

```ts
// cypress.config.ts
{
  specPattern: 'e2e/**/*.cy.ts',
  baseUrl: process.env.CYPRESS_BASE_URL ?? 'http://127.0.0.1:8080',
  supportFile: false,
  video: false,
}
```

Run: `npm run test:e2e` (= `cypress run`). Host override: `CYPRESS_BASE_URL=https://infra.noizu.com`.

### Assertion style — what a passing island test actually asserts

1. **Mount proof, not page-proof.** The page rendering is not evidence the component
   loaded. Assert the island mounted:
   ```ts
   // ComponentDemo only un-hides the frame after customElements.whenDefined(tag)
   cy.get(tag).parents('.demo-frame').should('be.visible', {timeout: 15_000});
   ```
   The generous timeout covers CDN fetch + module eval + element registration.
2. **Absence-of-error assertions.** Assert the known failure strings never render:
   "Couldn't load" / "may not be published" states must not appear — these were the
   production symptoms of the CORS/import-map outage (see deploy gotchas file).
3. **`data-css-var` attribute hooks** for theme/editor interactions — components expose
   stable test hooks rather than brittle class selectors.
4. **Viewport-gated layout checks** — sidebar visibility gated on viewport (lg = 1440px).
   Set `cy.viewport(1440, 900)` before breakpoint-dependent assertions; don't assert
   sidebar visibility at default width and call it done.
5. **No `cy.session`** on public pages — islands pages are anonymous; don't import auth
   machinery you don't need.

### BDD structure example

```ts
describe('noizu-faq island', () => {
  beforeEach(() => {
    // Given: the lit-dev gallery page with the catalog loaded
    cy.visit('/lit-dev');
  });

  it('mounts from the CDN and registers the custom element', () => {
    // When: the component demo frame un-hides (implies whenDefined resolved)
    // Then: the island is visible and no load-error state rendered
    cy.get('noizu-faq').parents('.demo-frame').should('be.visible', {timeout: 15_000});
    cy.get('body').should('not.contain', "Couldn't load");
  });
});
```

Keep one `it` per behavior (mount, search+filter combo, theme persistence, docs table
completeness) — matches the shipped suite's granularity: sidebar search + keyword
combination, back-pill navigation, per-component styling editor (live `--tobor-kit-*`
application + localStorage persistence), documentation tables, source links, version badge.

## CI Wiring

Island e2e runs as a **CI smoke stage** via `cypress-io/github-action` against the built
container on `:8080` — same pattern as the Authentik SSO smoke (`npm run test:e2e:authentik`
from an app's `app/frontend`, using dc-sourced `CYPRESS_TEST_EMAIL`/`CYPRESS_AUTHENTIK_PASSWORD`).
For auth-gated pages, use the SSO smoke path; for public islands pages, the plain suite
above. Validate SSO fixes with the e2e lane — never by hand-driving a browser.

## Local Loop Gotchas

| Gotcha | Rule |
|--------|------|
| Port 3100 silently falls back (occupied by `llm-toolkit`) | Serve islands locally on **3111+**; verify `baseUrl` actually serves your page before trusting a green run |
| Green against wrong origin | Pin `CYPRESS_BASE_URL` explicitly when testing prod (`https://infra.noizu.com`) — a green run against a stale local server proves nothing |
| CDN variant caching | A failing CORS test may be a stale origin-keyed cache variant, not a code bug — re-check with `curl -H 'Origin: …'` and `purge_everything` (see deploy gotchas) |

## Cross-References

> For test-strategy depth (fixture design, flakiness triage, suites beyond these conventions): the **sdet-engineer** skill.
> For component unit tests (web-test-runner, shadow-DOM queries): `../lit-v3-testing-publishing.md`.
> For the mount-signal pattern (`whenDefined` → frame visibility): [noizu-tobor-kit.md](noizu-tobor-kit.md).
