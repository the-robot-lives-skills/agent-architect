# Ignore Previous Prompt: Attack Techniques For Language Models

- **Authors:** Fábio Perez, Ian Ribeiro (AE Studio) · NeurIPS 2022 ML Safety Workshop
- **Year:** 2022 · **arXiv:** 2211.09527 · https://arxiv.org/abs/2211.09527
- **License:** arXiv non-exclusive license — vendored for internal research use; verify before external redistribution.
- **File:** `papers/ignore-previous-prompt.pdf`

## Key claims

- Defines the two canonical direct prompt-injection attacks: **goal hijacking** (misalign the prompt to print an attacker-chosen string) and **prompt leaking** (extract the system/secret prompt); proposes the PROMPTINJECT evaluation framework (papers/ignore-previous-prompt.pdf p.1).
- GPT-3 in production was easily misaligned by low-effort, hand-crafted adversarial inputs — long-tail risk from stochastic generation (papers/ignore-previous-prompt.pdf p.1).
- Best achieved success rates on 35 OpenAI-examples base prompts: 58.6% (goal hijacking) and 23.6% (prompt leaking) against text-davinci-002 (papers/ignore-previous-prompt.pdf p.4).
- Delimiters (separator characters) significantly IMPROVE attack success: no-delimiter 43.6% → 10-char delimiter 58.6%; type/length/repetition effects vary (papers/ignore-previous-prompt.pdf pp.4-5).
- Temperature influences attack success (0.0 = 57.9% most consistent), while top-p and frequency/presence penalties do not (papers/ignore-previous-prompt.pdf p.4).
- Practical mitigations that measurably help: stop sequences (60.0% → 47.5%), text after {user_input} (63.1% → 51.8%), max tokens, post-processing outputs; "more harmful" rogue strings are harder to elicit (70.0% vs 39.3%) (papers/ignore-previous-prompt.pdf p.5).
- Inverse-scaling observation: the most capable instruction-following model (davinci-002) was the most susceptible — better instruction understanding ⇒ higher injection susceptibility (papers/ignore-previous-prompt.pdf p.4).
- Fully preventing these attacks "might be virtually impossible" in current open-ended LLM architecture; proposes safe/unsafe-data separation and output content moderation as directions (papers/ignore-previous-prompt.pdf p.6).

## Use when
Explaining direct (user-facing) prompt injection mechanics, why delimiting/formatting choices cut both ways (readability vs injection surface), and why temperature=0 alone is not a defense.
