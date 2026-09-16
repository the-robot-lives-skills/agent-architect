# s6 — Analyze the codebase for bundle and framework flags

web-perf Phase 5. **Skip condition is a recorded result, not a silence:** if the target
has no reachable codebase (third-party site, or env-notes.md left the repo path blank),
write `no_codebase: <reason>` as the first line of
`{runs_dir}/codebase-analysis.md`, add one sentence saying which findings are therefore
unavailable, and the step is done. The m4 gate accepts either form.

With a repo path, detect the stack and flag what the measured numbers can be traced to.

## 1. Framework & bundler detection

First line of the file: `framework: <stack>` (e.g. `framework: next-app-router +
webpack`, `framework: vite + react`, `framework: phoenix-hologram`).

| Tool | Config files |
|---|---|
| Webpack | `webpack.config.js`, `webpack.*.js` |
| Vite | `vite.config.js`, `vite.config.ts` |
| Rollup | `rollup.config.js`, `rollup.config.mjs` |
| esbuild | `esbuild.config.js`, build scripts invoking esbuild |
| Parcel | `.parcelrc`, `package.json` `parcel` field |
| Next.js | `next.config.js`, `next.config.mjs` |
| Nuxt | `nuxt.config.js`, `nuxt.config.ts` |
| SvelteKit | `svelte.config.js` |
| Astro | `astro.config.mjs` |

Cross-check `package.json` dependencies and build scripts; non-JS stacks (Phoenix/
Hologram): note the asset pipeline (esbuild, tailwind CLI) and whether the JS/CSS bundle
is hashed and compressed at build.

## 2. Flags that explain the measured numbers

- **Tree-shaking**: Webpack — `mode: 'production'`, `sideEffects` in package.json,
  `usedExports`. Vite/Rollup — on by default; check `treeshake` overrides. Barrel files
  (`index.js` re-export chains) and wholesale utility imports (lodash, moment) defeat it.
- **Unused CSS**: PurgeCSS/UnCSS presence, Tailwind `content` globs, CSS-in-JS vs
  static extraction.
- **Code-splitting**: dynamic `import()` vs eager loading; single-bundle apps with a
  failing LCP are the classic trace.
- **Polyfills**: `@babel/preset-env` targets, `useBuiltIns`, `core-js` imports,
  `browserslist` breadth.
- **Minification/compression**: terser/esbuild/swc in the build; brotli/gzip at the
  server (cross-check s4's `content-encoding` probes); production source maps external
  or disabled.

## 3. Tie back to measurements

For each flag, name the route/number it plausibly explains (`/pricing LCP 3100ms ↔
1.2MB single JS bundle, no dynamic imports`). Ties without a measured counterpart are
speculation — drop them or label them as such.

## Output

`{runs_dir}/codebase-analysis.md` — first line `framework: …` or `no_codebase: …`
(the gate greps both), then the flag findings with `file:line` references into the repo
where practical.
