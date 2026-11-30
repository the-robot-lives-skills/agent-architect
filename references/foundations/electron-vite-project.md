# electron-vite Project Setup (React + TypeScript)

Scaffold, structure, config, env, dev loop, and build output for the default stack: Electron + React + TypeScript via electron-vite.

---

## Why electron-vite

One tool builds all three process targets with one config file: Node-targeted builds for main/preload, a Chromium-targeted Vite app for the renderer. You get per-process env isolation, real renderer HMR, ESM output, and sane defaults (electron + Node built-ins externalized, build targets auto-matched to the Electron version). It is the maintained successor to hand-rolled webpack setups and the basis of the official `create-electron` scaffolder.

> Verified: 2026-11-11 against electron-vite.org (guide, config, env-and-mode, hmr-and-hot-reloading, dev, typescript pages) and the official electron-vite-boilerplate. Current stable Electron at verification: **45**. Note: the canonical docs site is **electron-vite.org** (not .dev). Pin `electron`, `electron-vite`, and `electron-builder` to the versions the scaffolder installs — do not copy version numbers from old tutorials.

---

## Scaffold

```bash
npm create @quick-start/electron@latest my-app -- --template react-ts
# yarn:  yarn create @quick-start/electron my-app --template react-ts
# pnpm:  pnpm create @quick-start/electron my-app --template react-ts
```

The `--` before `--template` is required on npm 7+. Available templates:

| JS | TypeScript |
|---|---|
| `vanilla`, `vue`, `react`, `svelte`, `solid` | `vanilla-ts`, `vue-ts`, **`react-ts`**, `svelte-ts`, `solid-ts` |

There is **no Lit template** — see [Adapting to other stacks](#adapting-to-lit-or-other-stacks) below.

---

## Project Structure

```
my-app/
├── electron.vite.config.ts      # one config, three targets (main/preload/renderer)
├── package.json                 # "main": "./out/main/index.js"
├── tsconfig.json                # solution file: references only
├── tsconfig.node.json           # main + preload (Node world)
├── tsconfig.web.json            # renderer (DOM world)
├── resources/                   # icons, entitlements, installer assets
├── src/
│   ├── main/
│   │   ├── index.ts             # app entry: lifecycle, windows, IPC registration
│   │   └── services/            # privileged logic (see app-architecture.md)
│   ├── preload/
│   │   └── index.ts             # contextBridge allowlist — keep thin
│   ├── shared/                  # IPC contract: types, zod schemas, channel names
│   │   └── ipc.ts               # imported by all three targets (pure TS, no Node)
│   └── renderer/
│       ├── index.html           # renderer entry (Vite root = src/renderer)
│       └── src/
│           ├── main.tsx         # React root
│           ├── App.tsx
│           └── env.d.ts         # import.meta.env + window.api typings
└── out/                         # build output (gitignored): main/ preload/ renderer/
```

Default entries (auto-discovered): `src/main/{index|main}.{js|ts,...}`, `src/preload/{index|preload}.*`, renderer root `src/renderer` with `index.html`. Output lands in `out/{main,preload,renderer}`. `src/shared/` is a convention of this skill, not the scaffolder — it keeps the IPC contract in one place ([ipc-contracts.md](../architecture/ipc-contracts.md)).

### package.json scripts (as scaffolded)

```jsonc
{
  "main": "./out/main/index.js",
  "scripts": {
    "dev": "electron-vite dev",
    "build": "npm run typecheck && electron-vite build",
    "build:win": "npm run build && electron-builder --win",
    "build:mac": "npm run build && electron-builder --mac",
    "build:linux": "npm run build && electron-builder --linux",
    "postinstall": "electron-builder install-app-deps"
  }
}
```

`install-app-deps` rebuilds native modules against Electron's Node — keep it. Installer config (`electron-builder.yml` or `build` key) is covered in [packaging-and-signing.md](../lifecycle/packaging-and-signing.md).

---

## electron.vite.config.ts

```ts
import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

export default defineConfig({
  main: {
    // externalize package.json deps; electron + node built-ins already external
    plugins: [externalizeDepsPlugin()],
    resolve: { alias: { '@shared': resolve('src/shared') } }
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
    resolve: { alias: { '@shared': resolve('src/shared') } }
  },
  renderer: {
    resolve: {
      alias: {
        '@renderer': resolve('src/renderer/src'),
        '@shared': resolve('src/shared')
      }
    },
    plugins: [react()]
    // Multi-window app? Add rollupOptions.input entries per HTML page:
    // build: { rollupOptions: { input: {
    //   main: resolve('src/renderer/index.html'),
    //   settings: resolve('src/renderer/settings.html')
    // } } }
  }
})
```

Notes:

- Main/preload build as ESM (`es`) on Electron 28+; the scaffolder sets `"type": "module"` accordingly. If you must stay CommonJS, set `build.rollupOptions.output.format: 'cjs'` per target.
- `build.target` auto-matches the Electron version's Node/Chromium — don't hand-pin `es2020`-style targets.
- The preload **must be bundled** (one file): sandboxed preloads cannot `require` sibling modules.

---

## TypeScript Project References

Three configs, two worlds. The root is a solution file that compiles nothing:

```jsonc
// tsconfig.json
{ "files": [], "references": [{ "path": "./tsconfig.node.json" }, { "path": "./tsconfig.web.json" }] }
```

```jsonc
// tsconfig.node.json — main + preload + shared
{
  "compilerOptions": {
    "composite": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "target": "ESNext",
    "strict": true,
    "types": ["electron-vite/node"],   // import.meta.env + node-side typings
    "paths": { "@shared/*": ["./src/shared/*"] }
  },
  "include": ["src/main/**/*", "src/preload/**/*", "src/shared/**/*", "electron.vite.config.ts"]
}
```

```jsonc
// tsconfig.web.json — renderer + shared
{
  "compilerOptions": {
    "composite": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "target": "ESNext",
    "lib": ["ESNext", "DOM", "DOM.Iterable"],
    "jsx": "react-jsx",
    "strict": true,
    "types": ["vite/client"],
    "paths": { "@renderer/*": ["./src/renderer/src/*"], "@shared/*": ["./src/shared/*"] }
  },
  "include": ["src/renderer/src/**/*", "src/shared/**/*", "src/preload/index.d.ts"]
}
```

The split is the point: **renderer code must not type-check against Node APIs**, and main code must not accidentally depend on DOM types. `src/shared` is included in both — keep it pure TS (types, zod schemas, constants), no `electron` imports. Wire `typecheck` to `tsc --noEmit -p tsconfig.node.json && tsc --noEmit -p tsconfig.web.json` (the scaffolder generates equivalents).

---

## Env Handling

electron-vite loads `.env` files from the project root (Vite semantics) and exposes variables via `import.meta.env`, **scoped per process by prefix**:

| Prefix | Visible to |
|---|---|
| `MAIN_VITE_*` | main process only |
| `PRELOAD_VITE_*` | preload scripts only |
| `RENDERER_VITE_*` | renderer only |
| `VITE_*` | all three |
| unprefixed | nowhere (build-time only) |

```bash
# .env
MAIN_VITE_API_BASE=https://api.example.com
RENDERER_VITE_APP_NAME=My App
```

Rules:

- **`RENDERER_VITE_*` and `VITE_*` are public.** They are inlined into shipped JS. Never put secrets, tokens, or signing material there. Secrets live in the OS keychain / main-process secure storage, never in env files shipped to users.
- These are **build-time** values. For runtime configuration (user settings, per-machine paths), use main-process storage and IPC, not env.
- `dev` runs in `development` mode, `build` in `production`; override with `--mode`. `.env.[mode]` files layer as in Vite.
- Type them in `src/renderer/src/env.d.ts`:

```ts
/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly RENDERER_VITE_APP_NAME: string
}
interface ImportMeta { readonly env: ImportMetaEnv }
```

---

## Dev Loop

`npm run dev` runs all three targets. Reload behavior differs per process:

| You edit… | What happens | State |
|---|---|---|
| Renderer (`src/renderer/**`) | Vite **HMR** (React Fast Refresh) | Preserved |
| Preload (`src/preload/**`) | Rebuild + **renderer reload** | Renderer state lost |
| Main (`src/main/**`) | Rebuild + **full Electron restart** | All state lost |

The renderer gets HMR because dev loads the Vite dev server URL, not a file:

```ts
// src/main/index.ts
if (!app.isPackaged && process.env['ELECTRON_RENDERER_URL']) {
  mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
} else {
  mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
}
```

`ELECTRON_RENDERER_URL` is injected by electron-vite in dev only. If you load a file path in dev, every change becomes a full reload — that's the classic "HMR isn't working" bug. Multi-page apps append the page path in dev (`${ELECTRON_RENDERER_URL}/settings.html`).

Debugging:

- Renderer: Chromium DevTools (open in dev via `webContents.openDevTools()`).
- Main: `electron-vite dev --inspect` (also `--inspect-brk`, `--remote-debugging-port`), then attach VS Code or `chrome://inspect`. The scaffolder ships a `.vscode/launch.json` for this.
- Pass arbitrary Electron args after `--`: `electron-vite dev -- --trace-warnings`.
- Watch mode for main/preload is on by default in `dev`; `--watch`/`-w` is the explicit form.

---

## Build Output

```
out/
├── main/index.js          # bundled ESM main entry (package.json "main")
├── preload/index.js       # bundled preload (single file — sandbox requirement)
└── renderer/
    ├── index.html
    └── assets/*.js|css    # hashed, production-minified
```

`npm run build` type-checks then produces `out/`; `electron-builder` packages `out/` + `resources/` into installers. In production the window loads `out/renderer/index.html` via `loadFile` (or a custom protocol — see [app-architecture.md](../architecture/app-architecture.md)). Never point production at `src/`.

---

## Secure webPreferences (default posture)

```ts
const win = new BrowserWindow({
  width: 1200,
  height: 800,
  show: false,                       // show on 'ready-to-show' — no white flash
  webPreferences: {
    preload: join(__dirname, '../preload/index.js'),
    contextIsolation: true,          // default since Electron 12 — keep
    sandbox: true,                   // default since Electron 20 — keep
    nodeIntegration: false,          // default since Electron 5 — keep
    webSecurity: true                // default — keep
  }
})
win.once('ready-to-show', () => win.show())
```

Defaults are already secure on Electron 45; writing them explicitly documents intent and survives copy-paste from old tutorials. Add navigation guards (`will-navigate`, `setWindowOpenHandler`) — full checklist in [hardening-and-auth.md](../security/hardening-and-auth.md).

---

## Adapting to Lit (or Other Stacks)

The renderer is **just a web app** — electron-vite's renderer section is a standard Vite config. To swap React for Lit:

1. Start from `vanilla-ts` (or strip React out of `react-ts`): remove `@vitejs/plugin-react` and `react`/`react-dom`.
2. Lit needs **no Vite plugin** — `npm i lit`, write components, import them from `src/renderer/src/main.ts`. Keep `jsx` settings out of `tsconfig.web.json`; enable `experimentalDecorators` + `useDefineForClassFields: false` only if you use decorator syntax.
3. Everything else (main, preload, IPC contract, env, build, packaging) is unchanged.

Same recipe for Vue/Svelte/Solid (templates exist) or a plain web-components design system.

> For Lit component patterns, shadow DOM, and the tobor-kit toolkit, see **lit-dev** (`references/noizu/noizu-tobor-kit.md`).
> For React renderer architecture (state, routing, performance), see **react-engineer** (`SKILL.md`).

---

## Related

- Mental model: [electron-mental-model.md](electron-mental-model.md)
- IPC contract design: [ipc-contracts.md](../architecture/ipc-contracts.md)
- Packaging the output: [packaging-and-signing.md](../lifecycle/packaging-and-signing.md)
- CI builds per OS: [ci-release.md](../lifecycle/ci-release.md)