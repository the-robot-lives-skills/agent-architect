# s3 — Delta facet overrides: only what the treatise demands, each cited

Goal: the theme deviates from base **only** where the treatise demands it, every
deviation is logged with its citation, and real light + dark maps exist. Inheritance is
the default; an override is an argument to win.

## 1. Walk the facet decision table

For each treatise section present in the s1 inventory, decide override vs inherit
(theme-designer's decision table, abridged):

| Treatise signal | Facet | Override when |
|---|---|---|
| Identity | `style-guide.meta.yaml`, `branding.yaml` | done in s2 — always |
| Mode behavior | `style-guide.color-modes.yaml` | always — real light AND dark maps; a production theme without both is a defect |
| Palette worth documenting | `style-guide.color-palette.yaml` | named groups exist |
| Custom type scale | `style-guide.typography.yaml` | seeds alone can't carry the scale/weights/letter-spacing |
| Non-default rhythm | `style-guide.spacing.yaml`, `page-layouts.yaml` | §5 demands non-8px rhythm or non-1200px widths |
| Per-surface treatments | `style-guide.scoped-vars.yaml` | beyond what the `radius` seed says |
| Transitions/feedback | `style-guide.css-snippets.yaml` (accumulates) | §7 specifies motion |
| Component inflections | snippets + component vars in `vars.yaml`, `semantic-classes.yaml` | named btn-*/card-* deviations |
| App shells | `style-guide.shell-layouts.yaml` | §7/§8 specifies nav chrome |

Rule of thumb: a one-line seed change beats fifty component overrides. Escalate to a
facet only when the cascade's *derivation* is wrong, not merely incomplete.

## 2. Write the color-modes maps

`style-guide.color-modes.yaml` needs a genuine light map and a genuine dark map — not a
dark map that merely inverts `white`/`black`. Dark-native canvases get the tinted dark
value from the seed work (§3's darkest value), and accents often need brightening in
dark mode to hold 4.5:1 — s5 will prove it either way. If `{inputs.modes}` includes
high-contrast, add that map too.

## 3. Log every override with its citation

Record each facet written in `{runs_dir}/overrides.md` — the gate rejects any `facet:`
line without `source:`:

```
facet: style-guide.typography.yaml | source: §4 Typographic Voice — "headings set tight, -2% tracking, display weight 700"
facet: style-guide.css-snippets.yaml | source: §7 Motion — "hover lifts 2px with 150ms ease-out, never instant"
```

No freelancing: if you want an override the treatise doesn't demand, either find its
citation or drop it. Genuinely missing theory goes back to the treatise author (flag in
the conformance note), not into ad-hoc YAML.

## 4. Palette critique round

With the delta set written, run the palette critique (graphic-designer when present;
inline fallback otherwise): temperature clash between accents and canvas, flat tint
ramps, semantic-state hue collisions (error vs brand-red). Record mechanism-named
findings in `{runs_dir}/iteration-log.md` and fold the accepted ones back into the
facets now — s4's serve loop should not be spent discovering them.

## Done when

- `style-guide.color-modes.yaml` carries light and dark maps (high-contrast when
  configured).
- Every `facet:` line in `overrides.md` carries `source:`.
- Critique findings either folded in or explicitly deferred with a reason.
