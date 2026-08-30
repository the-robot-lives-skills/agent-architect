# Eval & Iteration

How to turn "a generated asset" into "a shippable asset." Eval gating is the quality lever for `generate-media-prompt`.

## Why eval

Without an `eval` block, the tool **accepts the first generation**. For anything a human will see — brand art, OG images, heroes — add an `eval` block so a grader scores the output and iterates fallback providers until it passes.

## The `eval` block

```yaml
eval:
  pass_threshold: 0.7          # weighted score to accept (default 0.7)
  max_attempts: 3              # cap on fallback iterations (optional)
  required_pass:               # criteria that MUST pass (by name)
    - composition
    - style_consistency
  criteria:
    composition:
      weight: 3
      description: Centered 1:1 portrait, head-and-shoulders, readable subject
      fail_signals:
        - cropped head
        - off-center
        - too much empty space
    style_consistency:
      weight: 2
      description: Anime digital illustration, not photoreal, palette on-brand
      fail_signals:
        - photorealistic
        - off-brand palette
  reject_if:                   # hard rejects — any match ⇒ reject, regardless of score
    - embedded text, watermark, or logo
    - extra limbs or deformed hands
```

### Fields

| Field | Purpose |
|-------|---------|
| `pass_threshold` | Weighted score (0–1) required to accept. Default `0.7`. |
| `max_attempts` | Cap on provider-fallback iterations. |
| `required_pass[]` | Criteria names that must individually pass (not just contribute to the weighted average). |
| `criteria.<name>` | `weight` (relative), `description` (what good looks like), `fail_signals[]` (concrete failure markers). |
| `reject_if[]` | Hard-reject rules. Any match ⇒ reject immediately, even if the score clears `pass_threshold`. |

### Writing good criteria

- **Weight by importance.** The thing that must be right (composition, brand fidelity) gets a higher `weight` than nice-to-haves.
- **Make fail signals concrete.** "cropped head", "off-center", "watermark" — not "looks bad". The grader matches signals; vague ones don't fire reliably.
- **Use `required_pass` for dealbreakers** you can't afford to average away.
- **Use `reject_if` for absolute exclusions** (text in image, extra limbs, wrong number of subjects).

## How scoring + fallback works

1. Generation produces a candidate.
2. A **Qwen grader** (on the fleet's LAN Qwen endpoint — `EVAL_URL`/`--eval-url` must point at it and is set in the operator environment; if unset, eval grading is skipped — override model via `MEDIA_EVAL_MODEL`/`--eval-model`) scores each criterion and checks `reject_if`.
3. Weighted score ≥ `pass_threshold` AND all `required_pass` pass ⇒ accept.
4. Otherwise, the tool iterates **fallback providers** (next candidate in the quality matrix) up to `max_attempts`.

## Iteration patterns

### `--refine` (interactive)
```bash
generate-media-prompt --refine hero.media.prompt
```
After generation, drops into an interactive loop: see the result, the eval breakdown, and choose to reroll, tweak, or accept. Best for one asset you're dialing in.

### `-n` (variants + vision pick)
```bash
generate-media-prompt -n 4 hero.media.prompt
```
Generates `k` candidates (`hero.2.png`, `hero.3.png`, …), then vision-selects the best. Best when the model is inconsistent and you want options.

### Tighten the rubric (file edit)
If the same defect recurs, it usually means a missing signal. Edit the file:
- Add the defect to the relevant criterion's `fail_signals[]`.
- Or add a `reject_if[]` rule.
Then rerun. The rubric is versioned with the prompt, so the fix sticks.

### Skip eval (raw accept)
```bash
generate-media-prompt --no-eval hero.media.prompt
```
For fast iteration when you're judging by eye, or when eval is misfiring. Don't ship `--no-eval` outputs without a human look.

## Common eval smells

- **Vague `description`** → grader can't score reliably. Make it specific and observable.
- **No `fail_signals`** → the criterion reduces to a vibe check. Add 2–4 concrete signals.
- **Everything `weight: 1`** → no priority. Weight the dealbreaker higher.
- **`reject_if` duplicates a `fail_signal`** → fine and intentional; reject is absolute, signals feed the score.
- **No eval at all on a hero/brand asset** → the tool will accept the first generation. Add at least a minimal block.
