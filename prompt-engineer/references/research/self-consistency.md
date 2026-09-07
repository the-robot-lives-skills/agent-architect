# Self-Consistency Improves Chain of Thought Reasoning in Language Models

- **Authors:** Xuezhi Wang, Jason Wei, Dale Schuurmans, Quoc Le, Ed H. Chi, Sharan Narang, Aakanksha Chowdhery, Denny Zhou (Google Research, Brain Team)
- **Year:** 2022 (ICLR 2023) · **arXiv:** 2203.11171 · https://arxiv.org/abs/2203.11171
- **License:** arXiv non-exclusive license — vendored for internal research use; verify before external redistribution.
- **File:** `papers/self-consistency.pdf`

## Key claims

- Self-consistency = a decoding strategy on top of CoT prompting: (1) prompt with CoT exemplars, (2) replace greedy decode with sampling a diverse set of reasoning paths, (3) marginalize and take the most consistent final answer (majority vote over parsed answers) (papers/self-consistency.pdf pp.1-2, Fig. 1).
- Absolute accuracy gains over CoT greedy: +17.9% GSM8K, +11.0% SVAMP, +12.2% AQuA, +6.4% StrategyQA, +3.9% ARC-challenge; new state of the art on most tasks (papers/self-consistency.pdf pp.1, 5, Tables 2-3).
- Entirely unsupervised and task-agnostic: works off-the-shelf with pretrained models, no verifier/auxiliary model/fine-tuning/human annotations (papers/self-consistency.pdf p.2).
- Aggregation detail: plain unweighted majority vote performs nearly identically to probability-weighted aggregation; normalized weighted sum helps most (e.g. GSM8K 74.1 vs 56.5 greedy on PaLM-540B) (papers/self-consistency.pdf p.3, Table 1).
- Accuracy improves monotonically with number of sampled paths — 40 sampled paths consistently beat 1-20; diminishing but positive returns (papers/self-consistency.pdf p.6, Fig. 2).
- Self-consistency also repairs CoT's regressions: on NLP tasks where adding CoT hurts vs standard prompting (ANLI, e-SNLI, RTE), self-consistency robustly outperforms standard prompting (papers/self-consistency.pdf p.6, Table 5).
- Sampling setup used: temperature 0.5-0.7, top-k 40 truncation; diversity of paths matters, not just count (papers/self-consistency.pdf p.4).
- Limitation: applies naturally only when the final answer comes from a fixed answer set; open-ended generation needs a defined consistency metric (papers/self-consistency.pdf p.4).

## Use when
Designing high-stakes reasoning prompts where cost-per-answer matters less than accuracy — the canonical citation for sample-N-times-and-vote, and for the right temperature/top-k sampling settings.
