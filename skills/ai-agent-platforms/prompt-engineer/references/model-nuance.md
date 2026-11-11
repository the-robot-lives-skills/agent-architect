# Model Nuance — prompt shape, sampling, and thinking budgets

Prompts are not portable by default. Structure, system-prompt placement, delimiter choice, and sampling hyperparameters interact with model family and size. This reference is the adaptation layer; the research corpus (`references/research/index.md`) holds the page-anchored evidence for sensitivity claims.

> Verify exact parameter names/limits against the target vendor's current API docs at use time — this file describes stable families and directionally-stable behavior, not pinned API versions.

## Prompt-shape preferences by family

| Family | Structure preference | System prompt | Delimiting | Notes |
|---|---|---|---|---|
| Claude (Anthropic) | Long, explicit, well-sectioned; XML-style tags honored strongly | First-class top-level system parameter (not a role message) | XML tags (`<doc>`, `<instructions>`) are the idiomatic fence | Follows multi-step instructions verbatim; over-long preambles dilute — put critical constraints last or repeat at close |
| OpenAI GPT family | Markdown headings + numbered steps | `system`/`developer` role message | Markdown code blocks, triple-quotes, JSON blocks | Developer/system instructions outrank user; function/tool schemas consume attention — keep them tight |
| Gemini (Google) | Structured sections, explicit role labels | `system_instruction` field | Markdown + XML both accepted | Sensitive to instruction ordering; prefers examples early |
| Qwen / GLM / DeepSeek (open, CN-lineage) | Dense structured prompts; strong on Chinese+English mixed instructions | System role or template slot per chat template | Chat-template control tokens (`<|im_start|>` family) | Check the model's chat template — raw-text prompts bypass trained formatting and degrade sharply |
| Llama / Mistral (open, community) | Compact, directive | Chat-template system slot | Template-mandated tokens | Smaller variants drift without few-shot anchors; keep prompts short and examples concrete |

### Cross-family rules

1. **Use the model's chat template.** For open-weight models, always render through the published template; hand-rolled concatenation is the top cause of "the same prompt works in the vendor playground but not my stack."
2. **One instruction hierarchy, stated explicitly.** Mark which input is trusted instruction vs. untrusted data — this doubles as the first-line injection defense (see `references/security/index.md` → instruction-hierarchy paper).
3. **Examples before rules beat rules before examples** for small models; large models tolerate either.
4. **Re-eval after any family switch.** Variant scores are model-conditioned; a best-eval symlink pinned on one family is not transferable.

## Sampling hyperparameters

| Parameter | Effect | Guidance |
|---|---|---|
| `temperature` | Distribution flatness | Deterministic tasks (extraction, classification, code transform): 0–0.3. Creative/drafting: 0.7–1.0. Agentic tool-calling: ≤0.5. Prompt *evals* must fix temperature or average over seeds — otherwise scores are noise |
| `top_p` | Nucleus cutoff | Tune one of temperature/top_p, not both; default nucleus (0.9–0.95) + low temperature for precision work |
| penalty terms (presence/frequency) | Repetition suppression | Mostly relevant to open-weight completions-style use; leave defaults for chat models — they distort structured output (e.g. repeated JSON keys) |
| `max_tokens` / output budget | Truncation point | Always reserve headroom for reasoning tokens in thinking models — a reasoning model with a tight output cap burns the cap on thinking and truncates the answer |
| stop sequences | Early termination | Prefer structured output modes over stop-sequence hacks |

## Thinking / reasoning budgets

- Reasoning-capable models expose a thinking-effort or thinking-token budget (family-dependent naming). **Map task difficulty, not habit**: routine transforms → minimal/none; multi-step analysis, planning, auditing → medium; adversarial review, threat modeling, architecture → high.
- Higher budget ≠ better for extraction/classification; it increases latency and can *increase* overthinking-driven errors on simple tasks.
- When compressing a prompt for a thinking model, do not strip the scaffolding the model's reasoning relies on (explicit success criteria, output schema) — compress prose, preserve contract.
- Pair with prompt structure: an explicit "think step by step" is redundant on native reasoning models; keep it for non-reasoning fallbacks (see `references/research/index.md` → chain-of-thought paper for where elicitation still helps).

## Adapting this file

Per-model specifics drift fast. When a deployment target matters, (1) check vendor docs, (2) run the eval corpus on the target model, (3) record the winning variant in the `.prompt` store with the model noted in the spec — do not silently overwrite a cross-model baseline.
