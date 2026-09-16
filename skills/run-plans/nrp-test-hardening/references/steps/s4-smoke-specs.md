# s4 — Scaffold e2e and author smoke specs

All work happens on the branch: if `{inputs.work_branch}` doesn't exist, create it off
`develop` from `{inputs.repo_path}` (`git -C {inputs.repo_path} worktree add` per the
canonical convention, or switch in place — but never commit to develop directly).

## Scaffold (skip what exists)

In `{inputs.repo_path}/{inputs.frontend_dir}`:

- `npm install --save-dev cypress` (plus `start-server-and-test` if CI will need to
  boot the dev server — s8 uses it).
- `npx cypress open` once to create `cypress/` skeleton, then edit
  `cypress.config.ts`: `baseUrl: {inputs.app_url}`, and check `specPattern` — if the
  app's config narrows it (TRP trap: `--spec` filters *within* specPattern), give each
  tier its own config (`cypress.smoke.config.ts`, `cypress.critical.config.ts`) rather
  than fighting one pattern.
- Add `cypress/screenshots/`, `cypress/videos/`, and any `e2e/.auth/` storageState dir
  to `.gitignore`.

## Smoke specs (≥ 2 files under `cypress/e2e/smoke/`)

Author to the smoke tier definition from tier-design.md:

1. **`app-up.cy.ts`** — visit `/`, assert the app shell renders (a stable marker:
   brand element, nav root — not a timestamp). Assert the health endpoint if one
   exists (`cy.request('/health')` → 200). Pure `cy.request` where possible — no UI
   clicks for what an HTTP status already proves.
2. **`front-door.cy.ts`** — the login page renders and the SSO entry point is present
   (selector only — do NOT drive full SSO in smoke; that belongs to critical).
3. Only if a cheap authenticated seed exists (test account + `cy.session`): one
   authenticated ping of the app's primary page.

## House rules (apply to every spec in this plan)

- **Selectors**: prefer `data-cy` attributes; add them to the app source where missing
  (that's part of the deliverable). Never sleep-based synchronization — use cypress
  retry-ability (`cy.get`, `cy.contains` with timeouts).
- **Auth**: at most ONE cached `cy.session` per spec (TRP: the app rotates single-use
  refresh tokens — a cached session can bounce to `/login` mid-spec; wrap visits in a
  `visitAuthed()` helper that retries 503s during deploys and re-auths on bounce).
  Put shared helpers in `cypress/e2e/_helpers.ts`.
- **Overlays**: dismiss any cookie-consent modal first (tobor-stage lesson — it eats
  clicks on every page) or stub it in `onBeforeLoad`.
- **SSO pacing**: when a spec does drive Authentik, shadow-DOM inputs
  (`ak-stage-identification input[name=uidField]`) can take 30–60s headless to accept
  typing — poll with probe keystrokes until `inputValue` sticks; fixed ~5s pacing plus
  an Enter/Continue-click fallback.

Green locally is s5's job — but leave the specs in a state where `npx cypress run
--spec "cypress/e2e/smoke/**/*"` against the running dev server is expected to pass.
