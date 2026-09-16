# s1 — Intake: read the treatise, locate the theme target

Goal: end this step treating the treatise as the contract — knowing which of its
canonical 10 sections exist, what seed signals it carries, and where `theme-{slug}/`
will live. No YAML is written yet.

## 1. Read the treatise

Read `{inputs.treatise_path}` end to end. The canonical 10 sections (theme-designer's
intake model): identity, color story, typographic voice, space & density, shape &
surface, motion & feedback, component inflections, shells, accessibility commitments,
facet-mapping appendix. Section numbering/titles vary by treatise — map by content,
not by heading number.

Record in `{runs_dir}/intake.md`:

```
treatise: <path>
theme_dir: <{inputs.styleguide_path}/theme-{inputs.theme_slug}>
modes: <verbatim from inputs, normalized to a comma list>
fresh: yes|no        # theme dir absent (fresh realization) vs existing (tune-in-place)
sections:
  - identity: present|absent
  - color-story: present|absent
  - typography: present|absent
  - spacing: present|absent
  - shape: present|absent
  - motion: present|absent
  - components: present|absent
  - shells: present|absent
  - accessibility: present|absent
  - appendix: present|absent
notes: <quirks, contradictions, waivable commitments spotted>
```

A missing color story or accessibility section is a **BLOCK** (m1 is `then: halt` by
design): a theme cannot be seeded without a color story, and cannot be verified without
§9's contrast commitments. Escalate to the user to amend the treatise or explicitly
waive the section (a waived §9 gets recorded in the conformance note and downgrades the
m5 matrix to advisory).

## 2. Extract the seed signals

Pull the raw signals the seed table consumes (do not tune yet):

- **Color:** canvas/paper treatment, darkest value, primary accent, secondary/tertiary
  accents if named, semantic-color temperament — hex values where given, named colors
  where not.
- **Type:** sans voice (must eventually match `branding.yaml` `font-url`), mono voice
  if named.
- **Shape:** radius stance — sharp (0–2px), friendly (6–8px), soft (12px+).
- **§9 commitments:** AA vs AAA, focus-indicator spec, any not-color-alone requirements.

Quote these verbatim into intake notes — s2 will cite them per seed.

## 3. Survey the theme target

Check `{inputs.styleguide_path}/theme-{inputs.theme_slug}/`:

- Absent → fresh realization (Quick Start Path 1).
- Present → tune-in-place: read the existing facets first, and record in intake which
  facets already deviate from base (the s3 delta pass reconciles treatise vs existing
  YAML, per the skill's Path 2).

Also confirm no hand-authored `theme-style-guide` sits in the parent directory — the
base theme is launcher-provided and never hand-edited. If one exists, flag it and stop
at escalation; building on a forged base poisons every downstream render.

## Done when

- `{runs_dir}/intake.md` has `treatise:`, `modes:`, and a `sections:` inventory.
- Seed signals quoted verbatim in the notes.
- Fresh-vs-tune verdict and base-theme hygiene recorded.
