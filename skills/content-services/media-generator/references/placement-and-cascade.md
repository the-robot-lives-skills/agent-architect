# Placement & Cascade

Where `.media.prompt` files live and how dependent assets chain.

## Placement rules

Two valid locations — pick by what the art belongs to:

| Location | When | Example |
|----------|------|---------|
| **Repo-root `media/<id>.media.prompt`** | Standalone marketing/brand art not tied to one code asset | `media/mascot-emo-robot.media.prompt` |
| **Asset-sibling `<stem>.<ext>.media.prompt`** | Art tied to a specific target file (sits beside it) | `public/products/tee-v6.jpg.media.prompt` next to `tee-v6.jpg` |

- The double extension is **`.media.prompt`** always. For an asset-sibling, the full form is `<stem>.<imgext>.media.prompt` (e.g. `og-image.png.media.prompt`, `hero.jpg.media.prompt`).
- Output is written beside the prompt. For asset-siblings, that means the generated file lands next to its target — convenient and discoverable.
- Raw intermediates (e.g. a plate before background removal) go in a **`.raw/`** subdir beside the prompt, not in the final location.

## The `depends_on` DAG

When one asset depends on another, declare it. The tool resolves the **full graph topologically** and processes in dependency order.

```yaml
depends_on:
  - ref: brand-palette            # id or path of another .media.prompt
    as: palette                   # alias used in this prompt's context
    collapse: inline              # file | inline | context  — how the dep's output is fed in
    optional: false               # if true, missing dep is not fatal
```

| Field | Purpose |
|-------|---------|
| `ref` | The dependency's `id` or its `.media.prompt` path |
| `as` | Alias for the dependency within this prompt |
| `collapse` | `file` (reference the output path) / `inline` (embed output) / `context` (pass as context) |
| `optional` | Bool — if true, a missing/unresolved dependency is skipped, not fatal |

Typical uses: a hero image that depends on a generated palette swatch; a set of icons that depend on a master glyph; a composite that layers a generated foreground over a generated background.

## Running a cascade

```bash
# Put the related .media.prompt files in one directory (or let ref paths cross dirs).
generate-media-prompt prompts/        # tool resolves the DAG and runs in topological order
generate-media-prompt --dry-run prompts/   # see the resolved order + chosen providers first
```

Fan out large batches across zellij panes: `generate-media-prompt -r prompts/ -j 4`.

## Special pipelines that bypass the CLI

Not every asset goes through `generate-media-prompt`. Some pipelines generate a raw plate one way, then post-process. The canonical example is the **Robot glyph** set:

1. Author a schema-0.4 `type: image` `.media.prompt` describing the glyph on a **magenta plate** (1:1).
2. Generate the plate via the direct `image_gen` path (Grok/"Imagine"), **not** the CLI.
   > `image_gen` refers to the fleet's local image-generation CLI available in this environment. On other environments, gate with an availability check (`command -v image_gen`) and fall back to author-only mode per the documented degradation path.
3. Key out the magenta background to transparent RGBA with the project's own `_tools/` post-processing script[^chroma]:
   ```bash
   python3 <project>/_tools/chroma_key.py <raw-plate.png> <out.png>
   ```
4. Raw plates land in a `.raw/` subdir beside the prompts; finals beside them.

[^chroma]:
    Fleet-internal example path: in the original monorepo this script lives at
    `Assets/PNGs/Glyphs/Robots/_tools/chroma_key.py`. Treat that as one instance of the
    general convention — each project keeps its post-processing scripts in a
    project-local `_tools/` directory beside the assets they serve.

Recognize these pipelines by the presence of a `_tools/` post-processing script and a `.raw/` convention. When you see one, follow it exactly — do not reroute through the CLI unless the script is being retired.

## `post_processing` in-file

For simpler transforms, declare them in the prompt instead of a separate script:

```yaml
post_processing:
  - action: resize
    params: { width: 512, height: 512 }
  - action: optimize
    params: {}
```

Supported actions: `convert`, `resize`, `optimize`, `crop`, `trim`, `normalize`, `render`. These run after generation, before eval.
