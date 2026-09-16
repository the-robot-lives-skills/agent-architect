# s2 — Extract the seeds: meta.yaml, vars.yaml, branding

Goal: the theme directory exists with its identity facet, its inheritance declared, and
the ~12 seeds in `style-guide.vars.yaml` — each one traceable to a treatise signal. The
cascade does the rest; resist the urge to write component CSS here.

## 1. Create the identity facet

Write `{inputs.styleguide_path}/theme-{inputs.theme_slug}/style-guide.meta.yaml`:

- `name` — human label from the treatise's identity section.
- `slug` — `{inputs.theme_slug}` (must equal the directory suffix; routing breaks
  otherwise).
- `base-theme: "theme-style-guide"` — always. Never hand-author a base theme; every
  theme inherits the launcher-provided canonical one.

Write `branding.yaml` alongside it (identity + `font-url` matching the treatise's sans
voice).

## 2. Fill the seeds

Fill `style-guide.vars.yaml` from the s1 signal quotes, using the seed table:

| Seed | Driven by | Mandatory here |
|---|---|---|
| `white` | §3 lightest surface | yes |
| `black` | §3 darkest value (tint it — never default `#000` for dark-native themes) | yes |
| `brand-red` | §3 primary accent | yes |
| `success` `warning` `error` `info` | §9 + §3 (error must stay distinguishable from brand-red) | yes |
| `font-sans` | §4, matching `branding.yaml` `font-url` | yes |
| `radius` | §6 | yes |
| `brand-blue` `brand-yellow` | §3 secondary/tertiary | only when named |
| `font-mono` | §4 | only when named |

Record every seed in `{runs_dir}/seed-worksheet.md`, one line each, citing its source —
the gate rejects any `seed:` line without `source:`:

```
seed: brand-red | value: "#c2410c" | source: §3 Color Story — "burnt orange as the single loud voice"
seed: radius | value: "8px" | source: §6 Shape — "friendly, not playful; 8px on everything"
```

Prefer hex values from the treatise verbatim; when the treatise names a color in words,
pick the closest value, note the interpretation in `source:`, and let the graphic-designer
critique in s3 challenge it.

## 3. Leave the cascade alone

No facet overrides yet, no scoped-vars, no snippets — seeds first. If the treatise
signal seems to demand a component-level deviation, note it in the seed worksheet's
`notes:` and carry it to s3, where the facet decision table decides override-vs-inherit.

## Done when

- `style-guide.meta.yaml` exists with the `base-theme` line; `branding.yaml` written.
- `style-guide.vars.yaml` carries the nine always-touched seeds.
- Every `seed:` line in the worksheet carries `source:`.
