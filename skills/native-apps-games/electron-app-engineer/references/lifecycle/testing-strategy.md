# Testing Strategy

Thin by design. This doc decides **what to test, where, and what gates a release** for an Electron app. Automation implementation — Playwright `_electron.launch`, fixture design, selector conventions, IPC-as-serialization-contract testing, flake elimination — is owned by the SDET skill.

> For desktop UI test automation (Playwright Electron launching, `data-cy` selectors, IPC contract test implementation), see **sdet-engineer** (`references/ui/desktop-app-ui-testing.md`). Hand it the brief template at the bottom of this doc instead of writing Playwright code here.

**Version baseline (verified 2026-11-11):** Electron 45 stable (45.3.0) · electron-vite 5.0.0 (electron-vite.org) · electron-builder 26 (26.18.0). Strategy is version-stable; the environment quirks table is not — re-check on major bumps.

Related: [ipc-contracts](../architecture/ipc-contracts.md) (the contracts you test), [ci-release](ci-release.md) (where tests run), [release-readiness-checklist](../../assets/release-readiness-checklist.md) (the gate record).

---

## 1. The Electron test pyramid

Electron has three process types and one serialization boundary. Test each where it lives — a renderer component test cannot catch a main-process bug, and an e2e test that clicks through five screens to reach a validator is testing the wrong thing expensively.

| Layer | Target | Runs in | What it proves | What it must NOT do |
|---|---|---|---|---|
| Main-process unit | Services, stores, token lifecycle, path logic, updater wiring | Node (vitest/jest), Electron APIs mocked | Business logic, fail-closed security paths, error handling | Launch a real window; touch the real keychain |
| Preload unit | `contextBridge` surface shape | Node with `electron` mocked | The exposed API is exactly the intended capability set; listeners wrapped (no event-object leak) | Re-test main logic |
| Renderer component | React components, hooks, state | jsdom/happy-dom + Testing Library | UI states: loading/empty/error/denied-permission; a11y basics | Depend on real IPC — mock the `window.api` surface |
| IPC contract | Every channel, both directions | Node, real schemas, structured-clone round-trip | Payloads survive serialization; schemas reject malformed input; sender validation rejects spoofed frames | Mock the schema itself |
| E2E smoke | 3–5 critical user journeys | Real packaged (or `out/`) app via Playwright Electron, per OS | The assembled app actually works: launch → login → core action → persist → relaunch | Exhaustive UI coverage; re-test unit-level branches |

**IPC is a serialization boundary, not a function call.** Arguments cross via structured clone: functions, class instances (prototypes), DOM nodes, and symbols do not survive; `Date`/`Map`/`Set`/`ArrayBuffer` do; `Error` objects degrade. Contract tests must round-trip real payloads through clone, then schema-parse both ends — a TypeScript type that "matches" on both sides can still lie about what actually arrives. This is the single highest-value test layer unique to Electron; invest here before adding e2e breadth.

## 2. Risk-based placement

| Risk | Primary layer | Secondary | Why there |
|---|---|---|---|
| Token storage / refresh / logout | Main unit (mocked safeStorage) | Manual per-OS (real Keychain/DPAPI/secret-service) | OS backends can't be faked honestly in CI; logic can |
| IPC injection / spoofed sender | Contract + main unit | E2E negative path | Cheap to simulate hostile frames at the contract layer |
| Navigation/protocol guards | Main unit | E2E smoke (hostile URL) | Guard logic is pure; one e2e proves wiring |
| Core user journey broken by refactor | E2E smoke | Renderer component | Only the assembled app catches integration breaks |
| Update path broken | Manual staged test (old → new, per OS/channel) | CI smoke against a staging feed | Updater needs real installers + feeds; dev mode lies (§4) |
| Packaging/signing/notarization | CI verification commands (not tests) | First-run on clean OS VM | `spctl`/`signtool`/`stapler` are the evidence; see [packaging-and-signing](packaging-and-signing.md) |
| OS-specific behavior (tray, DPI, Wayland) | Manual matrix + e2e on real sessions | — | CI runners have no real desktop; see [platform-quirks](../platform/platform-quirks.md) §12 |
| Renderer a11y | Component + axe-style scans | Manual keyboard/screen-reader pass | Scans catch regressions cheaply; humans catch meaning |

### IPC contract test checklist (per channel)

For every channel in the contract registry, assert:

- [ ] Happy path round-trips through structured clone and parses against the schema on the receiving side
- [ ] Missing required fields, wrong types, and out-of-range values are rejected with typed errors — not crashes
- [ ] Unknown/extra fields are stripped or rejected per the schema's policy — pick one and test it
- [ ] Payloads carrying functions/class instances/symbols fail loudly at the boundary (they cannot survive clone)
- [ ] List endpoints have explicit size limits; oversize payloads are rejected, not OOM'd
- [ ] Sender validation refuses messages from non-allowlisted origins/frames (simulate at the handler)
- [ ] Error responses serialize into the agreed error shape — a thrown `Error` in main is not a contract
- [ ] Version skew: an old renderer payload against a new main handler degrades per the compatibility policy in [ipc-contracts](../architecture/ipc-contracts.md)

Coverage is a map, not a goal: 100% of IPC channels contract-tested is worth more than 90% line coverage of renderer components.

### Placement quick map

| Code under change | First test to write | Escalate to e2e when |
|---|---|---|
| Pure function / service in main | Main unit | Never — keep it unit-testable |
| New IPC channel | Contract test + handler unit | The channel sits on a critical journey |
| Preload surface change | Preload unit (surface shape) | The change rewires a critical journey |
| React component / hook | Renderer component | It gates a critical journey (login, save) |
| Window / lifecycle / protocol code | Main unit + one e2e smoke | Always — assembly bugs hide here |
| OS-touching code (tray, paths, prompts) | Manual per-OS checklist | CI can't fake the OS honestly |

> For WCAG depth and the audit workflow, see **web-accessibility** (`references/audit-workflow.md`).

## 3. Release gates (risk-based, velocity-first)

House posture: fast subset on every change; the full matrix at the release boundary. Never bundle a release with in-flight work; ship as gates pass. Integrity gates (signing, schema/data compatibility, secret hygiene) are **never** skipped for speed.

| Gate | When | Evidence | Blocking? |
|---|---|---|---|
| Typecheck + lint + main/preload/renderer unit + IPC contract | Every PR/commit | CI green (fast subset, minutes not tens of minutes) | Yes |
| E2E smoke (3–5 journeys) on 3 OSes | Release candidate | CI matrix green | Yes at release; per-change only if the diff touches launch/IPC/navigation |
| Update from previous released version | Release candidate | Manual or staged-feed test per OS/channel | Yes — an app that can't update is a dead app |
| Signing/notarization/SmartScreen verified | Release candidate | Verification commands + clean-VM first run | Yes |
| Security checklist | Release candidate | [hardening-and-auth](../security/hardening-and-auth.md) §12 + fuse read output | Yes |
| Full regression / slow suites | Nightly or pre-major, not per-change | Scheduled CI | No — a red nightly nobody reads is not a gate; triage it |
| Manual OS matrix (tray, DPI, Wayland, denial paths) | First release + OS-affecting changes | Checklist record | Risk-judged; required when the diff touches those areas |

Record gate outcomes in [release-readiness-checklist](../../assets/release-readiness-checklist.md), not in chat. "Done/verified" claims get a verify-the-thing pass: run the packaged app, not the dev server — dev mode disables or fakes exactly the behaviors (updater, signing, sandbox, single-instance) that release gates exist to prove.

## 4. Electron test-environment quirks

| Quirk | Consequence | Handling |
|---|---|---|
| Headless Linux CI has no display | Electron won't launch | `xvfb-run` (or Playwright's headed-under-xvfb setup); GPU falls back to llvmpipe — never benchmark there |
| CI Linux has no secret service | `safeStorage` → `basic_text` (plaintext) or unavailable | Tests must assert the **fail-closed** path; never let CI "pass" by silently storing plaintext |
| macOS Keychain prompts on unsigned test builds | Hangs or prompts in CI | Use unsigned-build-tolerant paths in tests; real Keychain behavior is a manual gate |
| Single-instance lock | Parallel e2e workers fight over the lock; second worker quits instantly | One app instance per worker; or `app.setPath('userData', <unique tmp>)` **before ready** + distinct locks per test run |
| `userData` pollution between tests | State leaks, false greens | Fresh temp `userData` per test; never test against a developer's real profile |
| `app.isPackaged` branches | Dev-only code paths tested, prod paths never | E2E runs against `out/` (electron-vite build) and, at release, the actual installer |
| Updater inert in dev | `checkForUpdates` no-ops unless packaged | `dev-app-update.yml` + `forceDevUpdateConfig` for wiring tests only; real update proof needs installed builds (see [auto-update](auto-update.md)) |
| Wayland vs X11 CI sessions | Different API availability (`setPosition`, capturer, global shortcuts) | Run Linux e2e on both session types where the app uses those APIs |
| Timeouts on first launch | SmartScreen/Gatekeeper/AV scanning slows cold start | Generous first-launch timeouts; warm-run assertions separately |

## 5. SDET handoff brief template

Copy, fill, and hand to the SDET lane. Everything it needs to implement automation without re-deriving the app:

```markdown
## SDET handoff — <app name> <version/tag>
- Repo / branch / worktree: <absolute paths>
- Stack: Electron <major.minor>, electron-vite <ver>, React <ver>, TS <ver>
- Build: `npm ci && npm run build` → out/ (main: out/main/index.js)
- Launch for e2e: `npx electron out/main/index.js` · packaged: <installer path>
- Critical flows (max 5, in priority order):
  1. <e.g. first-run → system-browser login → token persisted → relaunch stays signed in>
  2. <core create/edit/save journey>
  3. <offline → reconnect → sync>
  4. <permission-denied path>
  5. <deep link / second-instance focus>
- Selector convention: data-cy="<kebab>" (renderer team owns adding them)
- IPC contract source: <schema file paths> + references/architecture/ipc-contracts.md
- OS matrix required: macOS arm64 (+x64 if shipped) / Windows x64 / Ubuntu LTS — X11 AND Wayland if window-positioning/capture/hotkeys used
- Test accounts & data: secret NAMES in dc/Infisical only (never values): <names>
- Known quirks: <keychain prompts, single-instance lock, xvfb, first-launch AV scan>
- Acceptance criteria: <ticket links / explicit pass-fail statements>
- Out of scope: updater e2e (manual staged gate), store builds, perf benchmarks
```

## 6. What this doc deliberately does not cover

Playwright launch code, fixture frameworks, test doubles strategy, mutation testing, coverage adequacy, flake debugging, pairwise design, QA verdicts on tickets — all owned elsewhere.

> For test-suite design and implementation depth, see **sdet-engineer** (`references/ui/desktop-app-ui-testing.md`). For CI wiring and where each gate runs, see [ci-release](ci-release.md). For pipeline speed optimization, see **devops-engineer** (`references/pipeline-tuning.md`).