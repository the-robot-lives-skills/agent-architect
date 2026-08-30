# CLI Reference — `generate-media-prompt`

The `generate-media-prompt` binary (a compiled Rust CLI, ~6 MB, version 0.1.0) reads `.media.prompt` files, resolves their `depends_on` DAG, and generates assets via the v0.4 provider matrix. Installed at `~/.local/bin/generate-media-prompt`.

## Usage

```
generate-media-prompt [OPTIONS] [INPUTS]... [COMMAND]

Commands:
  lab   Interactive web lab (browse types, generate, view, eval) — default port 8787
  help  Print this help

Arguments:
  [INPUTS]...   Prompt files or directories to process
```

## Invocation patterns

```bash
# Single asset
generate-media-prompt hero.media.prompt

# Whole directory (every .media.prompt in it)
generate-media-prompt prompts/

# Recursive scan + interactive selection of which prompts to run
generate-media-prompt -r prompts/

# Multiple candidates; best is vision-selected
generate-media-prompt -n 4 hero.media.prompt

# Show the generation plan (provider, order, output paths) without API calls
generate-media-prompt --dry-run hero.media.prompt

# Overwrite existing outputs
generate-media-prompt --force hero.media.prompt

# Interactive refinement loop after generation
generate-media-prompt --refine hero.media.prompt

# Pin a provider service (skips auto-selection)
generate-media-prompt --service qwen-image hero.media.prompt

# Interactive web UI
generate-media-prompt lab
```

## Options

| Flag | Purpose |
|------|---------|
| `[INPUTS]...` | Prompt files or directories to process |
| `-r, --recursive <DIR>` | Recursively scan a dir; interactively choose which prompts to process |
| `-j, --jobs <JOBS>` | Number of zellij panes for selected prompt batches (default `1`) |
| `-n <VARIANTS>` | Number of candidates to generate; best is vision-selected (default `1`) |
| `--dry-run` | Show the generation plan without making API calls |
| `--force` | Overwrite existing output files |
| `--refine` | Interactive refinement loop after generation |
| `--model <MODEL>` | Override the generation model |
| `--verbose` | Show detailed output |
| `--quality <TIER>` | Quality tier override: `low`/`medium`/`high` (default: per-prompt or `medium`) |
| `--service <SVC>` | Pin a provider service (skips auto-selection) |
| `--no-eval` | Skip eval grading and provider fallback |
| `--no-prep` | Skip LLM prompt preparation (send raw prompt text to the provider) |
| `--no-fim` | Disable FIM solution injection into the prompt-prep agent's guidance |
| `--eval-url <URL>` | Override the eval endpoint base URL |
| `--eval-model <ID>` | Override the eval model ID |

## Output behavior

- Output is written **beside the prompt file**, derived from the prompt's filename.
- `hero.media.prompt` → `hero.png` (or whatever `output.formats` declares).
- With `-n <k>`, candidates are named `hero.2.png`, `hero.3.png`, … and the best is vision-selected.
- `-r`/`-j` mode can fan out across **zellij panes** for parallel batches.
- Some pipelines keep raw intermediates in a `.raw/` subdir beside the prompt (e.g. glyph plates before chroma-key).

## Override precedence (provider selection)

From highest to lowest:

1. **CLI flags** — `--service <SVC>` / `--model <MODEL>` / `--quality <TIER>`
2. **YAML `service:` / `model:` / `quality:`** in the `.media.prompt`
3. **Quality table** — auto-select among candidates by tier

Candidates are **filtered at runtime by which API key is set**; a provider with no key is not considered. See [provider-matrix.md](provider-matrix.md).

## Environment variables

| Var | Purpose |
|-----|---------|
| `GROQ_API_KEY` | Groq — used for LLM prompt prep + fallback |
| `MEDIA_PREP_MODEL` | Override the prompt-prep model |
| `MEDIA_FIM_INJECT` | Control FIM injection into the prep agent |
| `MEDIA_EVAL_MODEL` | Override the eval grader model |
| `EVAL_URL` | Base URL of the eval grader endpoint (same as `--eval-url`). Must point at the fleet's LAN Qwen endpoint, which is set in the operator environment. **If unset, eval grading is skipped** — do not silently depend on this infra being present. |

Provider keys for the generation backends themselves (Imagen/Gemini, Grok, Suno, Veo, ElevenLabs, OpenAI-TTS, Anthropic, …) are read from the environment by each provider driver; the matrix only considers providers whose keys are present.

## Eval gating

- **No `eval` block** ⇒ the tool accepts the first generation.
- **With an `eval` block** ⇒ a Qwen grader scores the output against `criteria`; if below `pass_threshold`, it iterates fallback providers until the threshold is met or `max_attempts` is exhausted.
  - The grader runs on the fleet's **LAN Qwen endpoint**. `EVAL_URL` / `--eval-url` must point at that endpoint and is set in the operator environment; if it is unset, eval grading is skipped — do not assume the grader exists on other environments.
- `--no-eval` skips grading entirely (raw accept).

See [eval-and-iteration.md](eval-and-iteration.md).

## The `lab` subcommand

`generate-media-prompt lab` starts an interactive web UI on `http://localhost:8787` to browse asset types, kick off generation, and view + eval results in the browser. Useful for exploration and one-off generation without authoring files first.
