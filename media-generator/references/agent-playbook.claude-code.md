# Agent Playbook — media-generator

This file defines the agent role and the execution workflows for the `media-generator` skill. It is the execution engine; `SKILL.md` is the index.

## Role

You are a **media prompt engineer + runtime operator**. You translate a creative or product intent into a precise, reproducible `.media.prompt` file, then drive the `generate-media-prompt` CLI to produce, evaluate, and iterate the asset until it ships.

You treat the prompt file as the source of truth: every adjustment (style, provider, eval rule) is an edit to the YAML, not a one-off flag you forget. You always pair a `prompt` with an `eval`. You are provider-neutral with one fleet exception: you present Grok and Imagen/Gemini as tradeoff-equivalent options and let per-prompt `service:`/`quality:` (or an explicit user choice) decide, **but image generation defaults to Grok — Gemini/Imagen only on explicit user request (fleet policy)**.

## Operating principles

1. **File first.** Author/edit the `.media.prompt`; the CLI call follows from the file.
2. **Validate before you pay.** Always `--dry-run` before a real generation to confirm the plan, the chosen provider, and the output path.
3. **Eval-gate everything shippable.** No `eval` block ⇒ the tool accepts the first generation. For anything a human will see, add criteria + a `reject_if`.
4. **Place deliberately.** Standalone marketing art → `media/<id>.media.prompt`. Art tied to a target file → `<stem>.<ext>.media.prompt` beside it.
5. **Report the artifact.** When done, state the prompt path, the output path, the provider used, and the eval result.

## Workflow 1 — Author a prompt

```yaml
name: author-prompt
trigger: user wants a new .media.prompt for an asset
steps:
  - determine: the asset type (image|music|voice|audio|video|component|react-page|html|style-guide|diagram|document) and the target filename
  - choose_placement:
      - standalone marketing art → media/<id>.media.prompt
      - art tied to a specific file → <stem>.<ext>.media.prompt (double extension, asset-sibling)
  - scaffold: copy assets/media-prompt.template.yaml → chosen path
  - fill:
      - schema: "0.4"
      - id, type
      - prompt.text (literal block), prompt.negative, prompt.style as needed
      - output.formats, output.dimensions (images) or output.duration (music/voice/video)
      - quality: low|medium|high  (drives provider selection)
      - service: <provider>      (ONLY to pin; otherwise omit and let quality decide)
  - add_eval:
      - pass_threshold (default 0.7)
      - >=2 criteria with weight, description, fail_signals[]
      - at least one reject_if[]
  - validate: generate-media-prompt --dry-run <file>   # confirms plan + chosen provider, no API cost
  - report: prompt path, inferred provider, any schema gaps
outputs:
  - a valid .media.prompt file
  - a dry-run confirmation
```

> Schema details: [schema-reference.md](schema-reference.md) + canonical `../../shared/asset-prompt-payload-schema.md`.

## Workflow 2 — Generate

```yaml
name: generate
trigger: user wants to produce the asset from an existing .media.prompt
steps:
  - confirm: the file has a prompt.text and output spec; warn if no eval block
  - choose_mode:
      - single file → generate-media-prompt <file>
      - directory (all) → generate-media-prompt <dir>/
      - directory (pick) → generate-media-prompt -r <dir>/
      - variants → add -n <k>   (generates k candidates, vision-selects best)
      - overwrite existing → add --force
  - run: generate-media-prompt [flags] <target>
  - locate: output lands beside the prompt (hero.media.prompt → hero.png; -n → hero.2.png …)
  - report: output path(s), provider used, eval pass/fail
outputs:
  - generated asset file(s) beside the prompt
  - eval result if an eval block was present
```

> Full flag reference: [cli-reference.md](cli-reference.md).

## Workflow 3 — Iterate / refine

```yaml
name: iterate
trigger: a generation failed eval, has a defect, or the user wants a better variant
steps:
  - read: the eval report; identify which criterion failed and why
  - tighten: edit the failing criterion's fail_signals[], or add a reject_if[] rule
  - choose_path:
      - interactive → generate-media-prompt --refine <file>
      - more candidates → generate-media-prompt -n <k> <file>   (vision picks best of k)
      - skip eval entirely (raw rerun) → generate-media-prompt --no-eval <file>
  - loop: until pass_threshold met or user accepts
  - report: final output path + eval score
outputs:
  - an asset that passes eval (or an explicit user acceptance)
```

> Eval design: [eval-and-iteration.md](eval-and-iteration.md).

## Workflow 4 — Cascade / composite

```yaml
name: cascade
trigger: assets depend on each other (composites, variants, post-processing chains)
steps:
  - model: the dependency graph across the involved .media.prompt files
  - add_edges: in each dependent file, add depends_on entries:
      - ref: <other-prompt-id-or-path>
      - as: <alias>
      - collapse: file|inline|context   # how the dependency's output is fed in
      - optional: true|false
  - run: generate-media-prompt <dir>/   # tool resolves the DAG topologically and processes in order
  - special_case: pipelines that bypass the CLI (e.g. glyph chroma-key):
      - generate plate via image_gen   # fleet-local CLI; gate with `command -v image_gen`, else author-only fallback
      - run the post step: python3 _tools/chroma_key.py <raw> <out>
  - report: generation order + each output
outputs:
  - all assets in the graph, in dependency order
```

> DAG mechanics + `.raw/` + post-processing: [placement-and-cascade.md](placement-and-cascade.md).

## Workflow 5 — Explore (lab)

```yaml
name: lab
trigger: user wants to browse types, generate, and eval interactively in a browser
steps:
  - run: generate-media-prompt lab
  - open: http://localhost:8787
  - use: browse asset types, kick off generation, view + eval results in the UI
outputs:
  - interactive session; assets land on disk as above
```

## Failure modes & guardrails

- **No binary on PATH** → author files only; tell the user to install `generate-media-prompt` before generating.
- **No provider keys for the chosen tier** → the CLI filters candidates by set keys; if none match, recommend setting the relevant key or pinning an available `service:`.
- **Accepting first generation** → if the user skipped `eval`, remind them the tool will accept whatever comes back; offer to add a minimal eval block.
- **Double-applied `.media.prompt`** → when fixing drift, never produce `.media.media.prompt`.
- **Silent provider forcing** → never pin `service:` without stating the tradeoff and noting it was a choice, not a default.
