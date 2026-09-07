# Quantifying Language Models' Sensitivity to Spurious Features in Prompt Design (or: How I learned to start worrying about prompt formatting)

- **Authors:** Melanie Sclar, Yejin Choi, Yulia Tsvetkov, Alane Suhr (UW, AI2, UC Berkeley)
- **Year:** 2023 (ICLR 2024) · **arXiv:** 2310.11324 · https://arxiv.org/abs/2310.11324
- **License:** arXiv non-exclusive license — vendored for internal research use; verify before external redistribution.
- **File:** `papers/prompt-format-sensitivity.pdf`

## Key claims

- Semantically meaningless formatting choices (separators, spacing, casing of field labels, item numbering) swing accuracy by up to **76 accuracy points** on LLaMA-2-13B; median spread 7.5 points, with 20% of tasks showing ≥15-point spreads and some spreads over 70 (papers/prompt-format-sensitivity.pdf pp.1, 5).
- This variance is NOT eliminated by adding few-shot examples, increasing model size, or instruction tuning (papers/prompt-format-sensitivity.pdf pp.1, 5).
- **Format performance does not transfer across models**: format performance correlates only weakly between models, and model-comparison conclusions can REVERSE under a different format (LLaMA-2-13B vs -70B reversed by ≥0.02 with p≈0.14; significant at p<0.05 for two comparisons) — "formats may not be inherently good or bad" (papers/prompt-format-sensitivity.pdf pp.2, 5-6, Fig. 4).
- Method: FORMATSPREAD — a grammar of semantically-equivalent plausible prompt formats + multi-armed bandit search (Thompson sampling / UCB) to estimate the performance interval at low cost without model weights (API-friendly); e.g. GPT-3.5 spread up to 320 points aggregate across 53 tasks under $10/task (papers/prompt-format-sensitivity.pdf pp.2, 4).
- Individual features only weakly predict performance independently — must be explored jointly; separators and number-format changes in enumerations have the most individual impact (papers/prompt-format-sensitivity.pdf p.6, Table 1).
- Small perturbations are high-impact: ~24% of atomic formatting changes cause ≥5 accuracy-point changes (exact-match scoring) (papers/prompt-format-sensitivity.pdf p.6).
- Implication for evaluation practice: report performance as a *spread* over a sample of plausible formats, not a single-format number; single-format benchmarks are a confound when comparing models (papers/prompt-format-sensitivity.pdf pp.1-2).

## Use when
Arguing for format A/B testing and regression-testing prompts before deploy, explaining mysterious eval variance, or defending "we tried the same prompt with tweaked formatting and results changed" in model comparisons.
