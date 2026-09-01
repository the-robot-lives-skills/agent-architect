# Chain-of-Thought Prompting Elicits Reasoning in Large Language Models

- **Authors:** Jason Wei, Xuezhi Wang, Dale Schuurmans, Maarten Bosma, Brian Ichter, Fei Xia, Ed H. Chi, Quoc V. Le, Denny Zhou (Google Research, Brain Team)
- **Year:** 2022 (NeurIPS 2022) · **arXiv:** 2201.11903 · https://arxiv.org/abs/2201.11903
- **License:** arXiv non-exclusive license — vendored for internal research use; verify before external redistribution.
- **File:** `papers/chain-of-thought.pdf`

## Key claims

- Chain-of-thought (CoT) prompting = augmenting each few-shot exemplar with a written series of intermediate natural-language reasoning steps leading to the final answer (papers/chain-of-thought.pdf pp.1-2, Fig. 1).
- Striking empirical gains: on GSM8K math word problems, PaLM 540B jumps from 18% (standard prompting) to ~57% (CoT), achieving then-state-of-the-art and surpassing finetuned GPT-3 with a verifier (papers/chain-of-thought.pdf pp.1-2, Fig. 2).
- Four attractive properties: decomposes multi-step problems (more computation where needed); gives an interpretable window into model behavior; generalizes across arithmetic/commonsense/symbolic domains; requires nothing but exemplars in the prompt (papers/chain-of-thought.pdf p.3).
- **Emergent ability of model scale**: CoT gains only appear at ~100B+ parameters; small models produce fluent but illogical chains that lower performance vs standard prompting (papers/chain-of-thought.pdf p.4).
- Gains hold across model families (GPT-3, LaMDA, PaLM, UL2, Codex) and across five math benchmarks plus commonsense and symbolic tasks (papers/chain-of-thought.pdf pp.3-4).
- Exemplars were hand-written without prompt engineering; robustness to exemplar style studied separately (papers/chain-of-thought.pdf p.3).

## Use when
Deciding whether/how to add worked-reasoning exemplars to a prompt for multi-step reasoning tasks, and for citing the scale caveat (don't expect CoT gains from small local models).
