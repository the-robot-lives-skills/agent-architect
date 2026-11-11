# Hardening & Auth

The signature security reference for Electron desktop apps. Electron ships a full Chromium renderer next to a Node.js main process — the renderer is web content and must be treated as potentially hostile; the main process holds OS-level power. Every rule below exists to keep that boundary intact.

**Version baseline (verified 2026-11-11):** Electron 45 stable (45.3.0, npm registry) · @electron/fuses 2.1.3 · electron-builder 26 (26.18.0). Electron majors ship ~8-weekly; re-verify fuses, safeStorage, and security defaults on every major bump.

> For STRIDE/PASTA threat modeling of the whole product (trust boundaries, abuse cases, risk ranking), see **threat-modeler** (`references/stride-methodology.md`). This doc is the Electron-specific control checklist, not a substitute for a threat model.

---

## 1. Window & process baseline

Verified: 2026-11-11 against electronjs.org/docs/latest/tutorial/security (20-item checklist).

| `webPreferences` option | Required value | Default (since) | Why |
|---|---|---|---|
| `contextIsolation` | `true` | `true` (E12) | Preload and page run in separate contexts; disabling it **also disables the process sandbox** for that renderer |
| `nodeIntegration` | `false` | `false` (E5) | No `require`/Node primitives in page scope |
| `sandbox` | `true` | `true` (E20) | OS-level process confinement; renderers get no direct Node/OS access |
| `webSecurity` | `true` — **never disable** | `true` | Disabling turns off same-origin policy and force-enables `allowRunningInsecureContent` |
| `allowRunningInsecureContent` | `false` | `false` | No HTTPS page loading HTTP scripts |
| `experimentalFeatures` | `false` | `false` | No speculative Chromium surface |
| `enableBlinkFeatures` | unset | unset | Don't enable disabled Blink features |
| `nodeIntegrationInWorker` / `nodeIntegrationInSubFrames` | `false` | `false` | Same boundary, other process shapes |
| `webviewTag` | `false` | `false` | Prefer `WebContentsView`/`BrowserView` with explicit options; if you must use `<webview>`, hook `will-attach-webview`, strip `preload`, force `nodeIntegration=false`, validate `src`, never `allowpopups` |

```ts
// src/main/windows.ts — hardened default window
const win = new BrowserWindow({
  show: false,
  webPreferences: {
    preload: path.join(__dirname, '../preload/index.js'),
    contextIsolation: true,
    nodeIntegration: false,
    sandbox: true,
    webSecurity: true,
    webviewTag: false
  }
})
win.once('ready-to-show', () => win.show())
```

Load only secure content: HTTPS/WSS for remote, a registered custom protocol (§5) for bundled UI. Never ship a window pointed at raw `http://` or an unvalidated user-supplied URL.

## 2. Content Security Policy

Define a CSP for every renderer. Deliver via HTTP header for remote content, or `session.webRequest.onHeadersReceived` for packaged content; a `<meta>` tag works for static pages but headers are authoritative.

```ts
// main process, after app.whenReady()
session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
  callback({
    responseHeaders: {
      ...details.responseHeaders,
      'Content-Security-Policy': [
        "default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'none'; " +
        "frame-ancestors 'none'; img-src 'self' data:; font-src 'self'; " +
        "connect-src 'self' https://api.example.com; style-src 'self' 'unsafe-inline'"
      ]
    }
  })
})
```

- No `unsafe-eval`, no wildcard `script-src`. `style-src 'unsafe-inline'` is a common CSS-in-JS concession — prefer hashes/nonces and tighten when your stack allows.
- Dev mode (electron-vite HMR) needs the dev-server origin and `ws:` in `connect-src`; apply the relaxed policy **only** when `!app.isPackaged`, never in the shipped build.
- Electron prints security warnings to the console only when the binary is named `Electron` (dev). Toggle with `ELECTRON_ENABLE_SECURITY_WARNINGS` / `ELECTRON_DISABLE_SECURITY_WARNINGS`. Warnings are a dev aid, not a gate.

## 3. Navigation, new windows, external links

Verified: 2026-11-11 against the security tutorial (items 13–15). Compare **origins** with `new URL()` — `startsWith` checks are bypassable (`https://app.example.com.evil.tld`).

```ts
const ALLOWED = new Set(['app://bundle', 'https://app.example.com']) // your UI origin(s)

app.on('web-contents-created', (_e, contents) => {
  contents.on('will-navigate', (e, url) => {
    if (!ALLOWED.has(new URL(url).origin)) e.preventDefault()
  })
  contents.setWindowOpenHandler(({ url }) => {
    // No in-app popups. vetted external links open in the system browser.
    if (ALLOWED.has(new URL(url).origin)) shell.openExternal(url)
    return { action: 'deny' }
  })
})
```

`shell.openExternal` with untrusted input can execute arbitrary commands on the host (e.g. `file://`, protocol handlers). Only pass URLs you constructed or validated against an allowlist of `https:` origins.

## 4. IPC hardening

The IPC boundary is your real API surface. Full contract design lives in [ipc-contracts](../architecture/ipc-contracts.md); the security rules:

1. **Validate the sender.** In every `ipcMain.handle`/`on`, check `event.senderFrame` — it can be `null` (frame destroyed) and subframes can impersonate. Validate the frame's **origin** against an allowlist, not its URL (`about:blank`/`blob:` URLs don't identify their controller).
2. **Validate the payload.** Schema-parse (zod/valibot) every argument in main, and every response in preload. TypeScript types are compile-time only; IPC is a serialization boundary.
3. **Capability-style preload.** Expose named, narrow functions — never `ipcRenderer` itself, never raw channel strings from the renderer.
4. **Never leak the event object.** Wrap listeners so the renderer cannot reach `IpcRendererEvent` (and through it, `sender`):

```ts
// preload — correct wrapping
contextBridge.exposeInMainWorld('api', {
  saveNote: (input: NoteInput) => ipcRenderer.invoke('notes:save', input),
  onSyncStatus: (cb: (s: SyncStatus) => void) => {
    const listener = (_event: IpcRendererEvent, s: SyncStatus) => cb(s)
    ipcRenderer.on('sync:status', listener)
    return () => ipcRenderer.removeListener('sync:status', listener)
  }
})
```

```ts
// main — sender + payload validation
ipcMain.handle('notes:save', (e, payload) => {
  const frame = e.senderFrame
  if (!frame || frame.origin !== APP_ORIGIN) throw new Error('untrusted sender')
  return notesService.save(NoteSchema.parse(payload))
})
```

No renderer-supplied string ever reaches `child_process`, `shell.openPath`, `fs` paths, or SQL without validation and normalization. Prefer passing IDs over paths; resolve paths in main.

## 5. Custom protocols instead of `file://`

Verified: 2026-11-11 against the security tutorial (item 18): `file://` pages get unilateral access to every file on the machine. Serve bundled UI from a registered custom protocol and keep the `GrantFileProtocolExtraPrivileges` fuse off (§7).

```ts
// before app.whenReady()
protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }
])

// after app.whenReady() — traversal-guarded static handler
protocol.handle('app', (req) => {
  const { pathname } = new URL(req.url)
  const root = path.join(__dirname, '../renderer')
  const filePath = path.normalize(path.join(root, pathname))
  if (!filePath.startsWith(root + path.sep)) return new Response('Forbidden', { status: 403 })
  return net.fetch(pathToFileURL(filePath).toString())
})
```

Validate every custom-protocol handler: normalize, confine to a root, reject `..`, never forward attacker-controlled paths to `net.fetch(file://…)`.

## 6. Permission & device access

Electron **auto-approves all permission requests by default**. Deny-by-default, allowlist per origin:

```ts
const ALLOWED_PERMISSIONS = new Set(['notifications', 'clipboard-sanitized-write'])
session.defaultSession.setPermissionRequestHandler((_wc, permission, callback, details) => {
  const origin = new URL(details.requestingUrl).origin
  callback(ALLOWED_PERMISSIONS.has(permission) && TRUSTED_ORIGINS.has(origin))
})
```

| Permission | Default policy | Notes |
|---|---|---|
| `notifications` | allow for app origin | OS-level prompt still applies (see [platform-quirks](../platform/platform-quirks.md)) |
| `media` (camera/mic) | explicit user action only | Requires OS entitlements/usage descriptions on macOS |
| `geolocation` | deny unless core feature | High-sensitivity; log access |
| `clipboard-read` | deny | `clipboard-sanitized-write` is usually enough |
| `openExternal` / protocol handlers | deny | §3 |
| HID / serial / USB | deny | Gate with `setDevicePermissionHandler` + per-device allowlist |

Also set `setPermissionCheckHandler` for synchronous checks. Create handlers on every `Session` you use (including partitions), after `app.whenReady()`.

## 7. Fuses — `@electron/fuses`

Verified: 2026-11-11 against electronjs.org/docs/latest/tutorial/fuses and the electron/fuses README. Package version 2.1.3. Fuses are compile-time-style switches flipped in the packaged binary; they cannot be re-enabled at runtime by an attacker with file write access (but see §8 limits).

| `FuseV1Options` member | Default | Set to | Why |
|---|---|---|---|
| `RunAsNode` | enabled | **false** | `ELECTRON_RUN_AS_NODE` turns your signed app into a generic Node interpreter (code-execution bypass). Use Utility Processes instead of `child_process.fork` |
| `EnableCookieEncryption` | disabled | **true** | Encrypts the on-disk cookie store with OS keys. **One-way transition** — disabling later corrupts the store. On macOS relies on Keychain access → app must be code signed |
| `EnableNodeOptionsEnvironmentVariable` | enabled | **false** | Blocks `NODE_OPTIONS` / `NODE_EXTRA_CA_CERTS` injection |
| `EnableNodeCliInspectArguments` | enabled | **false** | Blocks `--inspect`/`--inspect-brk` and SIGUSR1 inspector attach |
| `EnableEmbeddedAsarIntegrityValidation` | disabled | **true** | Validates `app.asar` header/content hashes at load. **macOS & Windows only** (no effect on Linux) |
| `OnlyLoadAppFromAsar` | disabled | **true** | Stops fallback to `app/` dir or `default_app.asar`; paired with integrity validation, non-validated code cannot load |
| `LoadBrowserProcessSpecificV8Snapshot` | disabled | false | Only if you ship a separate browser-process snapshot |
| `GrantFileProtocolExtraPrivileges` | enabled | **false** | Removes `file://` superpowers (fetch, service workers, universal child-frame access); you serve via custom protocol (§5) |
| `WasmTrapHandlers` | enabled | true (keep) | V8 signal-handler WASM bounds checks; disabling costs size/perf. 64-bit platforms only |

Flip **after packaging, before code signing** (electron-builder `afterPack` hook):

```js
// build/afterPack.cjs
const { flipFuses, FuseVersion, FuseV1Options } = require('@electron/fuses')
const { Arch } = require('builder-util')

exports.default = async function afterPack(context) {
  const name = context.packager.appInfo.productFilename
  const target = context.electronPlatformName === 'darwin'
    ? `${context.appOutDir}/${name}.app/Contents/MacOS/${name}`
    : `${context.appOutDir}/${name}${context.electronPlatformName === 'win32' ? '.exe' : ''}`
  await flipFuses(target, {
    version: FuseVersion.V1,
    strictlyRequireAllFuses: true, // fail if the binary lacks a fuse we configure
    // Apple Silicon: re-sign ad-hoc if real signing doesn't immediately follow,
    // or the app refuses to launch (signature validation error).
    resetAdHocDarwinSignature:
      context.electronPlatformName === 'darwin' && context.arch === Arch.arm64,
    [FuseV1Options.RunAsNode]: false,
    [FuseV1Options.EnableCookieEncryption]: true,
    [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
    [FuseV1Options.EnableNodeCliInspectArguments]: false,
    [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
    [FuseV1Options.OnlyLoadAppFromAsar]: true,
    [FuseV1Options.LoadBrowserProcessSpecificV8Snapshot]: false,
    [FuseV1Options.GrantFileProtocolExtraPrivileges]: false,
    [FuseV1Options.WasmTrapHandlers]: true
  })
}
```

Audit a shipped build: `npx @electron/fuses read --app /Applications/NotesDesk.app`. Wire format: sentinel `dL7pKGdnNz796PbbjQWNKmHXBZaB9tsX`, then version byte, length byte, one byte per fuse (`0x30` disabled, `0x31` enabled, `0x72` removed).

## 8. ASAR integrity — what it does and doesn't do

`EnableEmbeddedAsarIntegrityValidation` + `OnlyLoadAppFromAsar` protect against **casual at-rest tampering** (someone editing `app.asar` next to the binary). They are **not** a boundary against a local admin or malware running as the user — an attacker who can rewrite the binary can strip the fuses. On macOS the validation is anchored in the code signature; on Windows in resource metadata. Linux has no embedded-integrity enforcement. Treat ASAR as packaging, never as encryption or DRM: anyone can extract strings from it.

## 9. `safeStorage` — tokens at rest

Verified: 2026-11-11 against electronjs.org/docs/latest/api/safe-storage. **Major API drift in Electron 45:** the sync trio is deprecated (removal announced for Electron 46); the async API is preferred and adds key rotation.

| API | Status | Notes |
|---|---|---|
| `isEncryptionAvailable()` / `encryptString()` / `decryptString()` | **Deprecated ≥45**, removal in 46 | Sync; can block the main thread on OS prompts |
| `isAsyncEncryptionAvailable()` | Preferred | Lazy-init after app ready |
| `encryptStringAsync(plain)` → `Promise<Buffer>` | Preferred | Throws on failure |
| `decryptStringAsync(buf)` → `Promise<{ result, shouldReEncrypt }>` | Preferred | `shouldReEncrypt: true` = key rotated or stronger key available → re-encrypt and rewrite |
| `getSelectedStorageBackend()` | Linux only | Returns backend string; `unknown` before `ready` |
| `setUsePlainTextEncryption(bool)` | Linux only | Forces the plaintext fallback — **never enable in production** |

Platform backends:

| OS | Backend | Protection boundary |
|---|---|---|
| macOS | Keychain | Other users **and** other apps in the same userspace. Unsigned/inconsistently-signed builds re-prompt for Keychain access on every update — sign + notarize consistently |
| Windows | DPAPI | Other users on the machine — **not** other apps running as the same user |
| Linux (sync path) | `kwallet` / `kwallet5` / `kwallet6` / `gnome_libsecret`, else `basic_text` | `basic_text` = encrypted with a **hardcoded plaintext password** = no protection |
| Linux (async path) | `org.freedesktop.portal.Secret` (preferred, works in Flatpak/sandbox), Secret Service API, fallback provider | Portal availability varies by distro/desktop |

**Storage policy (fail closed):**

```ts
export async function storeRefreshToken(token: string): Promise<void> {
  if (!(await safeStorage.isAsyncEncryptionAvailable())) {
    throw new Error('OS secret store unavailable — refusing to persist token')
  }
  await fs.writeFile(tokenPath, await safeStorage.encryptStringAsync(token))
}

export async function loadRefreshToken(): Promise<string | null> {
  if (!existsSync(tokenPath)) return null
  const { result, shouldReEncrypt } =
    await safeStorage.decryptStringAsync(await fs.readFile(tokenPath))
  if (shouldReEncrypt) await storeRefreshToken(result)
  return result
}
```

- On Linux, if the only available backend is `basic_text` (headless CI, minimal WMs), **do not persist tokens** — keep them in memory and re-auth on launch, or tell the user to install/configure a secret service. Never silently accept plaintext.
- Encrypted blobs live under `app.getPath('userData')` in a main-process-only file. The renderer never sees raw tokens — it asks main to perform authenticated calls.
- `safeStorage` is for small secrets (tokens, keys), not bulk data.

## 10. Secrets hygiene

- **No secrets in the renderer, the bundle, or the repo.** `out/`, `app.asar`, source maps, and `.env` files are all extractable. Anything shipped to the client is public.
- Desktop OAuth clients are **public clients** — there is no client secret to protect (§11). API keys that must stay secret belong behind your backend, not in the app.
- Main process only: token read/write, signing, authenticated HTTP. Redact tokens from logs, crash reports, and error telemetry (crash dumps can contain memory).
- House dev/CI secrets live in **dc / Infisical** — reference key *names* only (e.g. `auto.authentik_api_token` for IdP admin ops), never values, never in app code or committed config. CI signing secrets are injected by name (§ [ci-release](../lifecycle/ci-release.md)): `MAC_CSC_LINK`, `APPLE_API_KEY`, `AZURE_CLIENT_SECRET`, etc.
- Disable source maps in production renderer builds; strip dev-only IPC channels from packaged builds.

## 11. Desktop OIDC — system browser + loopback + PKCE (RFC 8252)

Verified: 2026-11-11 against RFC 8252 (datatracker.ietf.org/doc/html/rfc8252).

**Rules from the BCP:**

- Native apps **MUST** use an external user-agent (the system browser) — **MUST NOT** use embedded webviews (§8.12): the host app could steal credentials/keystrokes/cookies, and SSO breaks. In Electron: `shell.openExternal(authorizeUrl)`, never a `BrowserWindow` login form for the IdP.
- **Loopback redirect** (§7.3): `http://127.0.0.1:{port}/{path}` (or `http://[::1]:{port}/{path}`). The server **MUST allow any port** for loopback URIs (clients bind ephemeral ports). Plain `http` is acceptable — the request never leaves the device (§8.3). Use the IP literal; `localhost` is **NOT RECOMMENDED** (DNS rebinding/ambiguity). Bind loopback only, open the port only during the flow, close it after.
- **PKCE is mandatory** for public native clients (§6, §8.1): S256 challenge, high-entropy verifier, exchange `code + code_verifier` at the token endpoint. No client secret.
- **`state`**: high-entropy random, matched exactly on return (§8.9, cross-app request forgery). Add `nonce` and validate the ID token when using OIDC.
- Custom URI schemes (`com.example.app:/oauth2redirect`) are the fallback (§7.1) — any app can register the same scheme, so PKCE is what saves you. Prefer loopback; claimed-HTTPS redirects (§7.2) where the OS proves app identity are even better but need hosting.
- Use the authorization-code flow (refresh tokens possible); implicit is NOT RECOMMENDED (§8.2).

**Flow:** app generates verifier/challenge/state → starts loopback listener on an ephemeral port → `shell.openExternal` to the authorize endpoint → user authenticates in the system browser (SSO, passkeys, MFA all work) → IdP redirects to `http://127.0.0.1:<port>/callback` → app validates `state`, exchanges code+verifier → tokens stored via `safeStorage` (§9) → listener closed.

```ts
// main-process skeleton — public client, no secret anywhere
const b64url = (b: Buffer) => b.toString('base64url')

export async function loginViaSystemBrowser(cfg: {
  authorizeUrl: string; tokenUrl: string; clientId: string; scope: string
}): Promise<TokenSet> {
  const verifier = b64url(crypto.randomBytes(32))
  const challenge = b64url(crypto.createHash('sha256').update(verifier).digest())
  const state = b64url(crypto.randomBytes(16))

  const server = http.createServer()
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
  const port = (server.address() as AddressInfo).port
  const redirectUri = `http://127.0.0.1:${port}/callback`

  const code = await new Promise<string>((resolve, reject) => {
    const timer = setTimeout(() => { server.close(); reject(new Error('login timed out')) }, 120_000)
    server.on('request', (req, res) => {
      const url = new URL(req.url ?? '/', redirectUri)
      if (url.pathname !== '/callback') { res.writeHead(404); res.end(); return }
      res.writeHead(200, { 'Content-Type': 'text/plain' })
      res.end('Signed in. You can close this tab and return to the app.')
      clearTimeout(timer); server.close()
      const err = url.searchParams.get('error') // e.g. access_denied
      if (err) reject(new Error(err))
      else if (url.searchParams.get('state') !== state || !url.searchParams.get('code'))
        reject(new Error('state mismatch or missing code'))
      else resolve(url.searchParams.get('code')!)
    })
    const auth = new URL(cfg.authorizeUrl)
    auth.searchParams.set('response_type', 'code')
    auth.searchParams.set('client_id', cfg.clientId)
    auth.searchParams.set('redirect_uri', redirectUri)
    auth.searchParams.set('scope', cfg.scope) // include openid offline_access
    auth.searchParams.set('state', state)
    auth.searchParams.set('code_challenge', challenge)
    auth.searchParams.set('code_challenge_method', 'S256')
    shell.openExternal(auth.toString())
  })

  const res = await fetch(cfg.tokenUrl, {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'authorization_code', code,
      redirect_uri: redirectUri, client_id: cfg.clientId, code_verifier: verifier
    })
  })
  if (!res.ok) throw new Error(`token exchange failed: ${res.status}`)
  return res.json() as Promise<TokenSet>
}
```

**Token lifecycle:** access token in memory only; refresh token in `safeStorage`; refresh proactively before expiry and on 401 (single-flight — queue concurrent calls behind one refresh); handle refresh-token rotation (store the new one atomically); on logout revoke at the IdP's revocation endpoint, delete the stored blob, clear session cookies. Refresh failure → silent re-auth prompt, never a crash loop.

### House IdP: Authentik

Verified: 2026-11-11 against docs.goauthentik.io/add-secure-apps/providers/oauth2 (v2026.8 docs):

- **Public clients are supported**: "Public clients, which cannot securely store a client secret, should use the authorization code flow with PKCE." PKCE is supported per the OIDC spec.
- **Redirect URIs**: exact-match list, or **regex matching** (since 2022.5). The RFC 8252 loopback pattern is a regex entry such as `^http://127\.0\.0\.1(:\d+)?/callback$` (escape dots; a bare `.` matches any char). If the list is left empty, Authentik pins the first URI it sees — always set it explicitly.
- **Refresh tokens require the `offline_access` scope** (since 2024.2) and rotate automatically — your client must persist the rotated token.
- **Signing key**: select a certificate-key pair so ID tokens are asymmetrically signed (RS256, JWKS published). Without one, Authentik signs HS256 with the client secret — meaningless for a public client. Always configure a signing key for desktop providers.
- Device-code flow exists (`/application/o/device/`) for input-constrained contexts; not needed for a normal desktop app with a system browser.

> **Verify IdP support (explicit gap):** the Authentik docs do not explicitly state that `http://127.0.0.1` loopback redirect URIs pass validation (vs. https-only enforcement). Before committing to this design, register a test provider with the loopback regex and run the flow end-to-end against your Authentik version. If loopback http is rejected, fall back to a claimed-HTTPS redirect or a custom scheme + PKCE, and record the decision.

**House policy tension — surface it, don't silently resolve it:** the web-app auth standard (`docs/auth-standard.md` in the monorepo) mandates *confidential* OIDC clients. A desktop app cannot keep a secret, so RFC 8252 public client + PKCE is the standards-correct exception — but it is an exception to a house rule. Get owner/IdP-admin sign-off for the public desktop client, and keep the provider scoped to the desktop app only (separate provider/application from the web app).

> For macOS Keychain behavior, entitlements, and notarization interplay, see **osx-design-and-develop** (`references/lifecycle/sandboxing-entitlements.md`).

## 12. Ship checklist

Fold these into [release-readiness-checklist](../../assets/release-readiness-checklist.md):

| Gate | Evidence |
|---|---|
| webPreferences baseline (§1) | grep of every `BrowserWindow`/`WebContentsView` creation |
| CSP active in packaged build (§2) | header capture from a packaged run |
| Navigation/window/external guards (§3) | e2e: hostile URL blocked |
| IPC sender + schema validation (§4) | contract tests; spoofed-sender test |
| Fuses flipped & audited (§7) | `npx @electron/fuses read --app <packaged>` output in CI |
| safeStorage fail-closed (§9) | test on Linux without a secret service → no plaintext persistence |
| No secrets in bundle (§10) | strings/asar-extract scan of release artifact |
| OIDC flow per RFC 8252 (§11) | system-browser login e2e; state-mismatch and timeout paths tested |
| Current Electron major (§tutorial item 16) | version pinned, breaking-changes doc reviewed per bump |

> For security test automation (spoofed IPC senders, CSP regression, fuse audits in CI), see **sdet-engineer** (`references/ui/desktop-app-ui-testing.md`).