# s4 — Serve the theme and iterate to a clear punch list

Goal: the theme renders in the styleguide viewer, the validation punch list is empty
(or every survivor is intentional and recorded), and the tuning loop is documented.

## 1. Start the launcher

```bash
npx @noizu/styleguide serve {inputs.styleguide_path}
# --port <n> if 3000 is taken; --clean after @noizu/styleguide upgrades
```

Point it at the **parent** directory holding the theme folders. The launcher ensures the
canonical base theme, symlinks themes into its cached viewer, generates per-theme CSS,
and serves Next.js on `http://localhost:3000`. Never copy/symlink themes into the
engine's config dir, never edit `theme-style-guide`.

## 2. Record the render gate

`{runs_dir}/serve-notes.md`:

```
local_url: http://localhost:3000
render_marker: <a string that proves THIS theme rendered — the theme slug as the
                viewer surfaces it, or a distinctive seed-derived token visible in the
                served CSS>
punch_list: clear        # only when: zero ✗, every surviving ⚠ intentional + rationale below
warnings:
  - "<the ⚠ text> — intentional because <rationale>"   # one line per survivor, else omit
```

The mechanical gate re-fetches `local_url` and greps for `render_marker` — pick a marker
that actually distinguishes this theme (the slug in the theme-picker payload, or a unique
custom property from the generated CSS).

## 3. Work the punch list

Both the console and the in-viewer ConfigWarnings card are the punch list:

- `✗` breaks rendering (missing slug, empty vars groups) — fix before anything else.
- `⚠` degrades rendering (empty var group, snippet targeting a missing section,
  color-modes missing a map, incomplete semantic class) — fix, or record as intentional
  with rationale in serve-notes.

Tune in small batches — one treatise section per round — re-serving after each batch
(YAML edits need a CSS regen). Eyeball the affected viewer sections: token browser after
seed changes, buttons/cards after §8 changes.

## 4. Log the iteration

`{runs_dir}/iteration-log.md`, one block per round:

```
round 1 — <what looked wrong in the viewer>
  changed: <facet/seed, old → new>
  result: <what the re-serve showed>
```

The gate reads this file's existence; the m4 exit criteria quote one round — keep the
entries honest enough to be quoted.

## Done when

- serve-notes has `local_url:` + `render_marker:`, and the curl+grep of the marker
  passes.
- `punch_list: clear` line present (zero ✗; survivors rationaled).
- iteration-log has at least one round recorded.
