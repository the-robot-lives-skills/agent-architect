# Security Checklist

Sweep target code with these classes, in order. Every hit must be confirmed in context before it becomes a finding — grep hits are candidates, not findings.

## 1. Injection

- [ ] **SQL**: string interpolation/concatenation into queries (`"#{var}"` in Elixir fragments, f-strings/format into SQL, template-built queries). Parameterized queries only. Check query builders for escape hatches (`fragment`, `sql()`, raw exec).
- [ ] **Command injection**: user input reaching `System.cmd`/`exec`/shell strings; path traversal into file ops (`../`, absolute paths from user input).
- [ ] **HTML/XSS**: `raw`/`dangerouslySetInnerHTML`/`{:safe, ...}` wrapping user content; unescaped interpolation in templates.
- [ ] **Header/redirect injection**: user input in redirect targets (open redirects), headers, or filenames.

## 2. AuthN / AuthZ

- [ ] Privileged routes/actions with **no authorization check** — the classic missing `authorize!`/policy plug on a new endpoint.
- [ ] **IDOR**: object access keyed on a user-supplied id without scoping to the requesting user/org (`Repo.get(Post, id)` vs `Repo.get_by(Post, id: id, user_id: current.id)`).
- [ ] Client-trusted fields: mass assignment / changeset `cast` including role, tenant, price, or admin flags from request params.
- [ ] Auth checks at the UI layer only (button hidden, endpoint open).
- [ ] Session/token handling: tokens in URLs, missing expiry, no revocation on logout.

## 3. Secrets

- [ ] Credentials, API keys, tokens hardcoded or defaulted in source, configs, fixtures, or comments.
- [ ] Secrets logged (error reporters, debug prints, structured logs carrying headers/bodies).
- [ ] Secrets in client-bundled code (NEXT_PUBLIC_, window.__, embedded JS).
- [ ] Weak defaults: "changeme", empty-string fallbacks on required credentials.

## 4. Input handling & deserialization

- [ ] Unvalidated/unbounded input into trusted contexts (file sizes, array lengths, pagination limits).
- [ ] Unsafe deserialization of untrusted data (Erlang term `:erlang.binary_to_term` on external input, YAML load, pickle, eval).
- [ ] SSRF: server-side fetch of a user-supplied URL without allowlisting.
- [ ] Upload validation: content-type trusted from client, no extension/mime/bounds checks.

## 5. Crypto & randomness

- [ ] Non-cryptographic randomness for tokens/passwords (`Enum.random`, `Math.random`).
- [ ] Hand-rolled crypto, md5/sha1 for passwords, hardcoded IVs/salts, ECB mode.
- [ ] Comparison of secrets with timing-sensitive equality (`==` on tokens instead of constant-time compare).

## 6. Data integrity

- [ ] Money as floats; timestamps compared across timezones/naive-vs-UTC; IDs as floats.
- [ ] Destructive operations (delete/drop/truncate/reset) without guards, confirmation, or scoping.
- [ ] Multi-step writes without transaction boundaries (partial-write windows).

## Reporting

Security findings are P0/P1 by default (see severity-model.md). For each: the attack path in one sentence ("unauthenticated POST /admin/reset deletes any user"), the evidence, and the minimal fix. If a finding warrants design-level analysis, hand off to **threat-modeler**.
