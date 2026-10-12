# Hologram Testing & Deployment

How to test Hologram pages/components and ship them. Both areas are lightly documented (pre-1.0); this captures the current state and pragmatic guidance.

## Testing

> There is **no first-party testing doc page yet** — a "Testing Toolkit" is on the roadmap as a *planned* item. The guidance below reflects the current ecosystem state.

### Where tests live

Tests live under `test/` as usual. The Hologram formatter config includes `test/**/*.{ex,exs,holo}`, so `.holo` templates referenced in tests are formatted too.

### The two layers

| Layer | Tool | Use for |
|-------|------|---------|
| **Browserless page/component tests** | **Mirage** (community project: "Browserless testing for Hologram pages and components") | Fast unit-style tests of rendering, state, and action logic without a real browser |
| **Feature / browser tests** | Phoenix feature testing / a browser driver | Anything involving **JS interop** (no-op during SSR, not unit-testable) and full-stack action→command→realtime flows |

### What must be a feature (browser) test

- **JavaScript interop** — interop functions are no-ops during SSR and are not unit-testable; only a real browser exercises them.
- **End-to-end interaction flows** where you want to assert the actual DOM after client actions.

### Practical strategy

1. **Pure server logic** (commands' business logic, changeset validation) — plain ExUnit tests, no Hologram needed.
2. **Component render + action state transitions** — Mirage (browserless).
3. **Interop + full interaction paths** — feature/browser tests.
4. Keep client-reachable code **pure and small** so most of it is testable without a browser; concentrate untestable interop behind narrow, clearly-marked functions.

> Verify current Mirage APIs and any emerging first-party helpers against their docs and the installed Hologram version — this space is moving.

## Deployment

> There is **no dedicated deployment doc page.** Deployment follows from the build model.

### The model

A Hologram app **is a Phoenix app**. Deploy it like any Phoenix / OTP release:

1. The **`:hologram` mix compiler** produces the client JS bundle at build time.
2. The Phoenix endpoint serves Hologram's runtime bundle from the **`"hologram"` static path** (configured during install).
3. Build the standard release (`mix release` / your normal Phoenix pipeline).

**Build-time requirement:** Node.js **20+** must be available where you build (the JS toolchain runs during compilation). Ensure your CI/build image includes Node, even if the runtime image does not.

### Docker release lessons (REQUIRED — all three bite every new site)

**Lesson 1 — builder stage needs node + npm.** Hologram's compiler shells out to `npm install` + esbuild during `mix compile`. The stock elixir builder image has neither; the build fails with `executable not found in PATH: npm`.

- Alpine: `RUN apk add --no-cache git make gcc libc-dev nodejs npm`
- Debian/slim: install NodeSource's `nodejs` (bundles npm)

**Lesson 2 — runtime stage must pin `ENV HOLOGRAM_ENV=prod`.** `Hologram.env/0` reads `HOLOGRAM_ENV || MIX_ENV` at RUNTIME; a `mix release` sets neither, so it falls back to `:dev`, which DISABLES `Hologram.Router` — every page 404s with a bare "Not Found" body while `/robots.txt` (Plug.Static, pre-router) stays 200, so readiness probes look healthy and the deploy looks fine.

Add to the release/runtime stage, near `ENV MIX_ENV=prod` or `ENV PORT`:

```dockerfile
# Hologram.env/0 reads HOLOGRAM_ENV || MIX_ENV at RUNTIME and falls back to
# :dev when neither is set (true in a mix release) — which disables the
# Hologram router and 404s every page. Pin the env explicitly.
ENV HOLOGRAM_ENV=prod
```

Reference: powertoys.therobotlives.com PR #12 (2026-10-11) and promptornot's `app/backend/Dockerfile`. Both lessons already live in powertoys (reference implementation) — copy its `app/Dockerfile` shape.

**Lesson 3 — no committed secrets, salts, or source maps.** Scaffold-level leaks that every generated site inherited until hologram-start-app fixed them; never reintroduce them when scaffolding or hand-rolling config:

1. **Secrets and signing salts are never literals in `config.exs`/`dev.exs`.** Plug options are evaluated at compile time, so the cookie-session signing salt cannot be read from a plain `signing_salt:` option in `endpoint.ex` — it would be baked into the bytecode (and has been, e.g. a salt equal to the app name). The settled pattern (from direnv-config `main`, generalized in hologram-start-app):
   - `config.exs`: `config :phoenix, :plug_init_mode, :runtime`
   - `config/runtime.exs` (all envs): `secret_key_base = System.get_env("SECRET_KEY_BASE") || (:crypto.strong_rand_bytes(48) |> Base.encode64() |> binary_part(0, 64))`, likewise a `session_signing_salt` from `SESSION_SIGNING_SALT` with a random fallback; both set on the endpoint config.
   - A session plug (`StarterWeb.Plugs.Session`) whose `init/1` fetches the salt from app env and delegates to `Plug.Session`; the endpoint plugs it instead of `Plug.Session, @session_options`.
   - Sessions resetting on restart when no env var is injected is intentional. Do not "fix" it by committing a literal.
2. **Source maps leak builder paths.** Hologram's bundler hardcodes `--sourcemap --sources-content=true`, so every `.js.map` embeds builder-absolute paths (`/Users/<you>/...`, CI `/home/runner/...`). Deleting committed maps is not enough — the next build regenerates them. Belt and braces: `*.js.map` in `.gitignore` and `.dockerignore`, `find _build/$MIX_ENV/rel -name '*.js.map' -delete` in the Dockerfile after `mix release`, and a structural CI gate that fails if any `.js.map` is tracked (a content grep only catches path prefixes it knows).

Reference: hologram-start-app `backend/config/runtime.exs`, `backend/lib/starter_web/plugs/session.ex`, `backend/Dockerfile`, and the "No committed source maps" step in its `.github/workflows/ci.yml` (PR fixing scaffold leaks, 2026-10-12).

### Kubernetes probes — probe a Hologram route (REQUIRED)

Lesson 2 above ends with "readiness probes look healthy." This is how to stop that being true.

**The mechanism.** `Hologram.Router.call/2` returns the conn **untouched** when Hologram is disabled — no halt, no response. The router is mounted *before* the Phoenix router, so a passed-through request falls into Phoenix and matches Phoenix's own routes. Hologram page routes are **not** compiled into the Phoenix router; they resolve at request time inside the plug that just went dark.

So **two** classes of probe target are blind, not one:

| Probe target | Why it stays 200 with the router dark |
|---|---|
| `/robots.txt`, any `Plug.Static` file | Served before the router is reached |
| `/health`, `/healthz` on a Phoenix controller | Served *after* the pass-through, by Phoenix |

Only a `route "/..."` declared in a **Hologram page module** is a valid probe target.

**The settled pattern — readiness and liveness answer different questions:**

```yaml
# Readiness: "should this pod receive traffic?" -> probe the Hologram router.
readinessProbe:
  httpGet:
    path: /            # a route "/..." in a Hologram page module
    port: {{ .Values.backend.port }}
    httpHeaders:
    - name: Host       # MUST be the canonical host (see below)
      value: {{ .Values.domain | quote }}
  initialDelaySeconds: 5
  periodSeconds: 10
  timeoutSeconds: 3    # k8s defaults to 1s — tight for a rendered page
  failureThreshold: 3
# Liveness: "should this pod be restarted?" -> only a dead listener warrants that.
livenessProbe:
  tcpSocket:
    port: {{ .Values.backend.port }}
  initialDelaySeconds: 15
  periodSeconds: 30
  failureThreshold: 3
```

**Why liveness must NOT be an `httpGet` on a Hologram route.** The commonest cause of a dark router is a **misconfigured environment** (Lesson 2) — not a wedged process. Restarting does not fix it. An `httpGet` liveness probe on a Hologram route therefore converts a diagnosable `NotReady` pod into `CrashLoopBackOff`: you lose the pod, the logs churn, and the actual fault (a missing `HOLOGRAM_ENV`) gets *harder* to see. Readiness pulls the pod out of rotation and leaves it up and inspectable, which is what you want. Restart only helps when the listener is dead — and that is exactly what `tcpSocket` detects.

Slow rendering under load is the same story: it should drop the pod from the load balancer, not restart the BEAM.

**The `Host` header is not optional, and it has a trap.** Probes hit the **pod IP**, so `Host` would otherwise be an IP and page-internal canonical URLs render wrong. Set it explicitly. But it **must be the canonical host**: if the app has a host-redirect plug, presenting a legacy `from_hosts` domain makes the probe 308 — and kubernetes counts **3xx as healthy**, so the probe goes blind again in a new way. Verify the value is absent from the redirect plug's `from_hosts` list before shipping it.

**One owner for the probe path.** If a Phoenix controller still answers the path, it keeps returning 200 while the router is dark and the fix is incomplete — *delete that route*. The same goes for a reverse-proxy stub such as `location = /healthz { return 200 "ok\n"; }`, which reports healthy with the BEAM entirely dead. Reclaiming an existing path (e.g. `/healthz`) for a Hologram page is good and cheap — chart `healthPath`, Dockerfile `HEALTHCHECK` and both probes keep their values — but only once the other owner is gone. Leave a comment on the router stating that no Phoenix fallback may own the path, or someone will silently re-create the blind probe.

**Do NOT pin `HOLOGRAM_START=1` in the chart as "hardening."** The dev gate is `env in [:dev, :test] AND HOLOGRAM_START != "1"`, so forcing the flag on makes the router serve **even when the environment is misconfigured** — masking precisely the fault these probes exist to catch.

**If you add a CI smoke, assert both directions — and do not gate it on `push` alone.** A useful smoke boots the real endpoint with the DB deliberately unreachable (the probe page must not touch it) and asserts the probe is **200 with Hologram live** *and* **404 with it dark**. The dark lane is the actual guard; without it you have only proved the happy path. Four traps, all observed:

- `if: github.event_name == 'push'` means the job is **skipped on PR lanes**, so the PR reports green with the job never having run. If `build-push` has `needs: [that job]`, the release merges cleanly and builds **no image** — a silent no-op deploy. Run the smoke on PRs that touch the probe/router paths.
- Under `set -e`, `code=$(curl ... )` aborts the step on curl's exit 7 **before** any `if [ "$code" = "000" ]` diagnostic branch runs, so the failure dumps no logs. Use `|| true` on the capture, poll `%{http_code}` and break on any response rather than only a 2xx, and dump the boot log before every `exit 1`.
- **On Linux CI the dev-mode boot needs `inotify-tools`.** A toggleable smoke has to run in **dev** (that is the only env where `HOLOGRAM_START` can turn the router off), and dev is the only env where `Hologram.LiveReload` starts. It launches a `file_system` watcher and pattern-matches on the watcher starting; stock GitHub runners have no inotify backend, so the watcher returns `:ignore` and the `MatchError` at `live_reload.ex:31` brings down `Hologram.Application` **before the endpoint ever binds**. The symptom is curl *connection refused* (exit 7), not a wrong status code — so it reads like “server slow to start” and burns the whole readiness budget. Install it in the job:

  ```yaml
  - name: inotify-tools (file_system backend for Hologram.LiveReload in dev)
    run: sudo apt-get update && sudo apt-get install -y inotify-tools
  ```

  This **never reproduces on macOS**, where `file_system` uses the built-in `fsevents` backend — so a probe verified by hand on a developer machine can still fail every CI run for a reason that has nothing to do with the probe.
- **Compile with `HOLOGRAM_START=1`, or the probe budget pays for the build.** The `:hologram` mix compiler is itself dev-gated on that flag (`compiler_enabled?/0` in `deps/hologram/lib/mix/tasks/compile/hologram.ex`), so a plain `MIX_ENV=dev mix compile` **silently skips hologram** — no error, no warning. The first `HOLOGRAM_START=1 mix phx.server` then pays `npm install` (hundreds of packages, cold on a fresh runner) plus client-runtime compilation *inside* the probe's readiness window, and binds the port only afterwards. On a cold cache that overruns the budget and the smoke fails with the server never having listened — indistinguishable from the crash above. Compile with the flag set:

  ```yaml
  - run: HOLOGRAM_START=1 MIX_ENV=dev mix compile   # NOT a bare `mix compile` — that skips hologram
  ```

  Both lanes then boot warm, with npm artifacts cached under `deps/`.

Reference implementations: `the-robot-lives/the-robot-reviews` (`helm/watching/templates/deployment.yaml`, with the readiness contract documented in its home-page moduledoc) and `the-robot-lives/the-robot-harness`. Settled 2026-10-12 after a five-repo sweep in which `tracktimo.com` shipped `httpGet` liveness and the others shipped `tcpSocket`; `tcpSocket` is the pattern.

### Server-side concerns tied to deployment

- **Session** is stored in a secure, integrity-protected cookie. Ensure your endpoint secret/signing config is set (as with any Phoenix session).
- **Cookies** default to `http_only: true`, `same_site: :lax`, `secure: true`. Keep `secure: true` in production (requires HTTPS).
- **SSE transport** for Realtime is a long-lived HTTP response — make sure proxies/load balancers do not buffer or prematurely close SSE streams (disable response buffering on the Realtime path; allow long-lived connections).

### Pre-deploy checklist

- [ ] `mix compile` is clean — no transpilation warnings (unsupported client code fails loudly)
- [ ] Node 20+ present in the build environment
- [ ] Endpoint serves the `"hologram"` static path
- [ ] `Hologram.Router` mounted before the Phoenix router
- [ ] Readiness probes a `route "/..."` in a Hologram page module — NOT a `Plug.Static` file, NOT a Phoenix controller route
- [ ] Liveness is `tcpSocket`, not an `httpGet` on a Hologram route
- [ ] Probe `Host` header set to the canonical host, and verified absent from any host-redirect `from_hosts` list
- [ ] `timeoutSeconds: 3` on the readiness probe (k8s defaults to 1s)
- [ ] No Phoenix controller route or proxy stub still answers the probe path
- [ ] `HOLOGRAM_START=1` NOT pinned in the chart as "hardening"
- [ ] Session signing secret configured; cookies `secure: true`
- [ ] Proxy/LB configured to allow SSE (no buffering, long-lived connections) if using Realtime
- [ ] Feature tests pass for any JS-interop paths
