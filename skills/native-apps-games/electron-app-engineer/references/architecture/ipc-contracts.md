# Typed IPC Contracts

IPC is not function calling — it is a **serialization contract across a trust boundary**. Design it like an API: typed channels, validated payloads, explicit errors, and tests that treat the boundary as the system under test.

---

## Non-Negotiables

| Rule | Why |
|---|---|
| Never `nodeIntegration: true` | Turns any renderer XSS into full machine access; also disables the sandbox |
| Never `@electron/remote` | Synchronous cross-process RPC with a huge implicit surface; removed from core for cause |
| Keep `contextIsolation: true` + `sandbox: true` | Defaults since Electron 12 / 20; disabling isolation disables sandboxing too |
| Expose **capabilities, not APIs** | `api.saveDocument(dto)` — never a generic `api.invoke(channel, ...args)` passthrough |
| Never expose raw `ipcRenderer` | Since Electron 29 the module can't cross the bridge anyway (arrives empty); wrapping individual calls is the only supported pattern |
| Validate **every** message in main | TS types evaporate at runtime; a compromised renderer can send anything |
| Validate the sender | Check `event.senderFrame` origin against an allowlist — origin, not URL (`about:blank`, `blob:` lie) |

> Verified: 2026-11-11 against electronjs.org/docs/latest (tutorial/security, api/context-bridge, tutorial/sandbox) and zod.dev. Electron 45 stable; zod 4 stable.

> For the surrounding hardening story (CSP, navigation, fuses), see [hardening-and-auth.md](../security/hardening-and-auth.md).
> For threat-modeling this boundary, see **threat-modeler** (`references/stride-methodology.md`).

---

## Contract-First Layout

One shared module, imported by all three targets. Pure TS + zod — no `electron` imports, so it type-checks in both the Node and web worlds ([electron-vite-project.md](../foundations/electron-vite-project.md)).

```ts
// src/shared/ipc.ts
import { z } from 'zod'

// ---- Channel registry: single source of truth for names ----
export const IpcChannels = {
  notesList: 'notes:list',
  notesCreate: 'notes:create',
  settingsGet: 'settings:get',
  settingsSet: 'settings:set',
  // push events (main → renderer)
  syncStatus: 'sync:status'
} as const

// ---- Payload schemas (zod 4) ----
export const NoteSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1).max(500),
  body: z.string().max(1_000_000),
  updatedAt: z.number().int()
})
export const CreateNoteSchema = NoteSchema.pick({ title: true, body: true })
export const SettingsSchema = z.object({
  theme: z.enum(['system', 'light', 'dark']),
  launchAtLogin: z.boolean()
})

export type Note = z.infer<typeof NoteSchema>
export type CreateNote = z.infer<typeof CreateNoteSchema>
export type Settings = z.infer<typeof SettingsSchema>

// ---- Result envelope: errors are data, not exceptions ----
export type IpcResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: IpcErrorCode; message: string } }

export const IpcErrorCodes = ['invalid-payload', 'not-found', 'permission-denied', 'io-error', 'internal'] as const
export type IpcErrorCode = (typeof IpcErrorCodes)[number]

// ---- The capability surface the renderer sees ----
export interface DesktopApi {
  listNotes(): Promise<IpcResult<Note[]>>
  createNote(input: CreateNote): Promise<IpcResult<Note>>
  getSettings(): Promise<IpcResult<Settings>>
  setSettings(input: Settings): Promise<IpcResult<Settings>>
  onSyncStatus(cb: (status: { online: boolean; pending: number }) => void): () => void
}
```

### Channel naming

| Convention | Example | Notes |
|---|---|---|
| `domain:action`, kebab-case | `notes:list`, `settings:set` | Domain = service, action = verb |
| Request/response vs push | `notes:list` (invoke) vs `sync:status` (event) | Keep the two kinds visibly distinct |
| Central registry | `IpcChannels` const | No string literals at call sites; renames are compile errors |
| No secrets or user data in names | — | Names appear in logs and error messages |

---

## Preload: The Allowlist

The preload is the only place `ipcRenderer` exists. Expose named capabilities; wrap everything; strip the event object.

```ts
// src/preload/index.ts
import { contextBridge, ipcRenderer } from 'electron'
import { IpcChannels, type DesktopApi } from '../shared/ipc'

const api: DesktopApi = {
  listNotes: () => ipcRenderer.invoke(IpcChannels.notesList),
  createNote: (input) => ipcRenderer.invoke(IpcChannels.notesCreate, input),
  getSettings: () => ipcRenderer.invoke(IpcChannels.settingsGet),
  setSettings: (input) => ipcRenderer.invoke(IpcChannels.settingsSet, input),
  onSyncStatus: (cb) => {
    // wrap: never hand the renderer the IpcRendererEvent (it carries `sender`)
    const listener = (_event: unknown, status: Parameters<typeof cb>[0]) => cb(status)
    ipcRenderer.on(IpcChannels.syncStatus, listener)
    return () => ipcRenderer.removeListener(IpcChannels.syncStatus, listener)
  }
}

contextBridge.exposeInMainWorld('desktop', api)
```

```ts
// src/renderer/src/env.d.ts
import type { DesktopApi } from '@shared/ipc'
declare global {
  interface Window { desktop: DesktopApi }
}
```

Renderer usage is then ordinary typed async code — `const res = await window.desktop.listNotes()` — with zero Electron imports in the renderer bundle.

---

## Main: Validate, Then Delegate

Handlers are thin adapters: sender check → schema parse → service call → envelope. Business logic lives in services ([app-architecture.md](app-architecture.md)).

```ts
// src/main/ipc.ts
import { app, ipcMain, type IpcMainInvokeEvent } from 'electron'
import { IpcChannels, CreateNoteSchema, SettingsSchema, type IpcResult } from '../shared/ipc'
import type { NotesService, SettingsService } from './services'

const allowedOrigins = new Set(['app://bundle'])   // your renderer origin(s)

function assertTrustedSender(event: IpcMainInvokeEvent): void {
  const origin = event.senderFrame?.url ? new URL(event.senderFrame.url).origin : null
  if (!origin || !allowedOrigins.has(origin)) throw new Error('untrusted IPC sender')
}

async function guard<T>(event: IpcMainInvokeEvent, fn: () => Promise<T>): Promise<IpcResult<T>> {
  try {
    assertTrustedSender(event)
    return { ok: true, data: await fn() }
  } catch (err) {
    // map to codes; never leak stacks/paths to the renderer
    return { ok: false, error: { code: 'internal', message: 'Operation failed' } }
  }
}

export function registerIpc(notes: NotesService, settings: SettingsService): void {
  ipcMain.handle(IpcChannels.notesList, (e) => guard(e, () => notes.list()))

  ipcMain.handle(IpcChannels.notesCreate, (e, raw: unknown) =>
    guard(e, async () => {
      const parsed = CreateNoteSchema.safeParse(raw)   // zod 4: { success, data | error }
      if (!parsed.success) throw new InvalidPayload(parsed.error)
      return notes.create(parsed.data)
    })
  )

  ipcMain.handle(IpcChannels.settingsSet, (e, raw: unknown) =>
    guard(e, async () => {
      const parsed = SettingsSchema.safeParse(raw)
      if (!parsed.success) throw new InvalidPayload(parsed.error)
      return settings.set(parsed.data)
    })
  )
}
```

(`InvalidPayload` is a tiny internal error class the `guard` maps to `invalid-payload`; keep the mapping in one place.)

Why validate even though the preload is typed? **The preload is not a security boundary you control end-to-end** — a compromised renderer calls `ipcRenderer` through the bridge with arbitrary payloads, and future code paths (guest content, new windows) may share the handler. Bounds (`.max()`) also stop memory-exhaustion payloads.

### Why result envelopes instead of thrown errors

- Electron wraps handler exceptions into a generic `"Error invoking remote method '…'"` rejection — the original type and custom properties are lost across the bridge.
- Stacks and internal paths leak to the renderer (and thus to any XSS).
- `{ ok, data | error }` makes failure an explicit, typed branch the UI must handle — no silent `catch {}`.

---

## Push Events (main → renderer)

Use `webContents.send` for state changes; expose subscription through the same allowlist with an unsubscribe return (shown above). For high-frequency streams (progress, logs, media), prefer a `MessageChannelMain` port handed to the renderer once via invoke, or a utility process port — not thousands of `send` calls. See [app-architecture.md](app-architecture.md) for utility-process wiring.

---

## Serialization Constraints

`invoke` payloads use the **structured clone algorithm**; `contextBridge` copies and freezes everything except functions (which are proxied). Design DTOs accordingly:

| Type | Crosses IPC? | Notes |
|---|---|---|
| Plain objects, arrays, primitives | Yes | Copied + frozen via bridge; mutations never propagate |
| `Date`, `Map`, `Set`, `RegExp`, `ArrayBuffer`/typed arrays | Yes (structured clone) | Still prefer plain JSON DTOs for contract clarity |
| `Error` | Partially | Message survives; **custom properties lost**; don't rely on subclass identity |
| Functions | Bridge only (proxied) | Never send functions through `invoke` payloads |
| Class instances | Values only | **Prototypes dropped** — methods vanish; send DTOs, rehydrate in main |
| Symbols, DOM nodes, Proxies | No / degraded | Symbols dropped; custom elements unsupported |
| Circular references | Yes (structured clone) | But avoid — they make contracts unreadable |

Rule of thumb: **if it isn't JSON-shaped, it doesn't belong in a contract.** Zod schemas enforce exactly that shape at the boundary.

---

## Treat the Contract as Testable

The boundary is a serialization contract, so test it like one:

1. **Handler contract tests** — call registered handlers directly with raw payloads (valid, invalid, oversized, wrong-type). Assert envelopes and error codes. No Electron window needed if services are injected.
2. **Schema round-trip tests** — every DTO: `schema.parse(serialized)` succeeds; unknown keys rejected; bounds enforced.
3. **Sender-validation tests** — spoofed/foreign origins rejected.
4. **Preload surface tests** — the exposed object matches `DesktopApi` exactly; no extra keys; subscriptions unsubscribe cleanly.
5. **End-to-end smoke** — a real window invokes each capability once (catches bridge/registration wiring the unit tests can't).

> Test automation strategy, fixtures, and CI placement are owned by **sdet-engineer** (`references/INTRODUCTION.md`); this skill's test plan lives in [testing-strategy.md](../lifecycle/testing-strategy.md).

---

## Anti-Patterns

| Smell | Fix |
|---|---|
| `api.invoke(channel, args)` generic bridge | Named capabilities only |
| `ipcRenderer.on` exposed directly | Wrapped subscribe with fixed channel + stripped event |
| `ipcRenderer.sendSync` | Blocks the renderer's event loop — use `invoke` |
| Handler does business logic inline | Thin adapter → service |
| `JSON.parse` + `as SomeType` "validation" | Zod `safeParse` at the boundary |
| Channel strings duplicated across files | `IpcChannels` registry |
| Returning class instances / `Buffer` blobs by habit | Plain DTOs; binary as typed arrays with explicit size limits |

---

## Related

- Process model behind this boundary: [electron-mental-model.md](../foundations/electron-mental-model.md)
- Services the handlers delegate to: [app-architecture.md](app-architecture.md)
- Hardening beyond IPC: [hardening-and-auth.md](../security/hardening-and-auth.md)