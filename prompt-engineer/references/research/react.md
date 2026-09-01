# ReAct: Synergizing Reasoning and Acting in Language Models

- **Authors:** Shunyu Yao, Jeffrey Zhao, Dian Yu, Nan Du, Izhak Shafran, Karthik Narasimhan, Yuan Cao (Princeton, Google Brain)
- **Year:** 2022 (ICLR 2023) · **arXiv:** 2210.03629 · https://arxiv.org/abs/2210.03629
- **License:** arXiv non-exclusive license — vendored for internal research use; verify before external redistribution.
- **File:** `papers/react.pdf`

## Key claims

- ReAct interleaves **reasoning traces** ("Thoughts") and **task-specific actions** ("Acts") in one trajectory: reasoning helps the model induce, track, and update action plans and handle exceptions; actions gather information from external sources to ground the reasoning (papers/react.pdf pp.1, 3).
- Motivation vs CoT alone: chain-of-thought is a static black box — reasoning uses only internal knowledge, so errors like hallucination propagate uncorrected through the chain; ReAct grounds reasoning by interacting with an environment (e.g. a Wikipedia API) (papers/react.pdf pp.1-2, Fig. 1b vs 1d).
- Mechanism: the agent's action space is augmented with language actions — a Thought does not touch the environment but updates the context to support future reasoning or acting (papers/react.pdf p.3).
- Few-shot design: 6 hand-written ReAct exemplars for HotpotQA, 3 for Fever; adding more exemplars does not improve performance (papers/react.pdf p.4).
- Results (PaLM-540B): ReAct beats Act-only (reasoning guides acting, esp. final-answer synthesis); best overall is a combination — ReAct→CoT-SC switching (EM 34.2 HotpotQA, 64.6 Fever), beating CoT-SC alone (papers/react.pdf p.5, Table 1).
- Switching heuristics: when ReAct fails to return an answer or plateaued, fall back to CoT-SC; when CoT-SC majority answer is weakly held, fall back to ReAct — combining internal and external knowledge beats either alone (papers/react.pdf p.5).
- On embodied/web tasks (ALFWorld, WebShop), one or two in-context ReAct examples beat imitation learning and RL trained on 10^5-10^6 instances by +34% and +10% absolute success (papers/react.pdf pp.1, 3).
- Trustworthiness: thought-action traces make the decision basis inspectable — humans can distinguish internal knowledge from retrieved facts and even correct behavior mid-trajectory by thought editing (papers/react.pdf pp.3-4).

## Use when
Designing tool-using agent prompts (Thought/Act/Observation loops), arguing for retrieval-grounded reasoning over pure CoT, or structuring fallbacks between internal-knowledge and tool-based answering.
