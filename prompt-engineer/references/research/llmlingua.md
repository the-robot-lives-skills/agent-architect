# LLMLingua: Compressing Prompts for Accelerated Inference of Large Language Models

- **Authors:** Huiqiang Jiang, Qianhui Wu, Chin-Yew Lin, Yuqing Yang, Lili Qiu (Microsoft)
- **Year:** 2023 · **arXiv:** 2310.05736 · https://arxiv.org/abs/2310.05736
- **License:** arXiv non-exclusive license — vendored for internal research use; verify before external redistribution.
- **File:** `papers/llmlingua.pdf`

## Key claims

- Prompt compression for inference speed/cost without fine-tuning the target LLM: a small LM scores tokens by perplexity and low-information tokens are dropped, based on the observation that low-perplexity tokens contribute little to the model's overall entropy (papers/llmlingua.pdf pp.1-2).
- Reported up to **20x compression with little performance loss**, state-of-the-art across GSM8K/BBH (reasoning), ShareGPT (conversation), Arxiv-March23 (summarization) (papers/llmlingua.pdf p.1).
- Coarse-to-fine framework (Fig. 1): (0) distribution alignment of the small compressor model to the target LLM via instruction tuning, (I) a budget controller, (II) iterative token-level compression, then (III) compressed-prompt execution by the black-box LLM (papers/llmlingua.pdf pp.3-5).
- Budget controller allocates compression ratios per prompt component: instructions and questions get *smaller* compression ratios (preserve fully; defaults τ_ins=0.85, τ_que=0.9) while redundant demonstrations absorb the aggressive cuts (papers/llmlingua.pdf pp.4-5).
- Demonstration-level pruning first: drop whole low-perplexity demonstrations (ranked via small-LM perplexity) before token-level cuts (papers/llmlingua.pdf p.4).
- Iterative token-level compression (ITPC) fixes the naive token-independence assumption: prompts are split into segments, each segment's conditional probabilities estimated given previously compressed segments (papers/llmlingua.pdf pp.4-5).
- Sentence-level dropping is preferred over pure token-level when compression is extreme, to preserve linguistic integrity of what remains (papers/llmlingua.pdf p.4).
- Evaluation detail: works with API-only frontier LLMs (GPT-3.5-Turbo, Claude-v1.3) — compression happens outside the target model, unlike quantization/distillation approaches (papers/llmlingua.pdf pp.1, 5).

## Use when
Prompt/context budgets are the constraint (long retrieved context, many few-shot demonstrations) and you need principled guidance on what to cut first: demonstrations before instructions, low-perplexity tokens before load-bearing ones.
