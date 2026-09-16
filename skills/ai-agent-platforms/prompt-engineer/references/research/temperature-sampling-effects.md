# The Effect of Sampling Temperature on Problem Solving in Large Language Models

- **Authors:** Matthew Renze, Erhan Guven (Johns Hopkins University)
- **Year:** 2024 · **arXiv:** 2402.05201 · https://arxiv.org/abs/2402.05201
- **License:** arXiv non-exclusive license — vendored for internal research use; verify before external redistribution.
- **File:** `papers/temperature-sampling-effects.pdf`

## Key claims

- Central empirical result: across 9 LLMs (GPT-4, GPT-3.5, Claude 3 Opus, Gemini Pro variants, Command R+, Llama 2 70B, Mistral Large), 5 prompt-engineering techniques, and 10 problem domains (MCQA exams), temperature 0.0→1.0 has **no statistically significant effect on problem-solving accuracy** (Kruskal-Wallis p>0.05 in nearly all conditions) (papers/temperature-sampling-effects.pdf pp.1, 5-6, Tables 3-4).
- Community folklore ("low temperature for factual/precision tasks, high for creativity") is largely anecdotal; even GPT-4's default temperature was a "best-guess" per the GPT-4 technical report (papers/temperature-sampling-effects.pdf pp.1-2).
- Accuracy DOES collapse above ~1.0: GPT-3.5 with CoT stays flat 0.0-1.0 (p=0.403), then degrades after 1.0 and reaches ~0 accuracy by temperature 1.6 as text becomes incoherent (papers/temperature-sampling-effects.pdf pp.4-5, Fig. 2).
- Results generalize across prompt techniques: baseline, domain-expertise, self-recitation, chain-of-thought, and composite prompts all show stable accuracy vs temperature; CoT was the best-performing prompt overall (papers/temperature-sampling-effects.pdf pp.3, 6, Fig. 4).
- Stable across most domains, with exceptions (LSAT-AR, SAT-Math showed significant differences) — domain-specific variation exists but is the exception (papers/temperature-sampling-effects.pdf p.6).
- Practical guidance: don't tune temperature expecting accuracy gains on reasoning/problem-solving tasks; pick any value in 0-1 (default is fine) and spend effort on prompt design instead (papers/temperature-sampling-effects.pdf pp.1, 5).

## Use when
Setting sampling defaults for product prompts, or when a stakeholder insists temperature is hurting accuracy — this is the citable evidence that temperature matters for diversity/creativity, not for problem-solving accuracy within 0-1.
