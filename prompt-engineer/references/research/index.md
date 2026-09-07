# Research Corpus — Prompt Engineering Technique Evidence

Vendored research corpus for the prompt-engineer skill's general technique guidance. Each paper has a sibling digest `.md` with page-anchored claims (`papers/<file>.pdf p.N`) — cite from digests, read PDFs for depth. All PDFs are arXiv non-exclusive-license copies vendored for internal research use; verify before external redistribution.

## How to use this corpus
1. Start with `the-prompt-report.md` for the technique taxonomy, then drop to the specific-evidence papers below.
2. Digests carry verified page numbers — cite as `papers/<file>.pdf p.N` directly.
3. Most results are GPT-3/PaLM/LLaMA-2-era; treat directions as robust, exact magnitudes as model-dependent. When precision matters, run a small A/B on the target model (see prompt-format-sensitivity for why single-format evals mislead).

## Topic index

| Topic | Paper | Digest note | Key pages |
|---|---|---|---|
| Technique taxonomy (survey) | the-prompt-report.pdf (2406.06608) | 58 text techniques in 6 families; prompt components (directive/examples/format); security+eval sections | 1-2, 5-8 |
| Chain-of-thought | chain-of-thought.pdf (2201.11903) | Worked-reasoning exemplars; PaLM 540B 18→57% GSM8K; emergent only ~100B+ params | 1-4 |
| Self-consistency | self-consistency.pdf (2203.11171) | Sample-N + majority vote over CoT paths; +17.9% GSM8K; 40 paths, T 0.5-0.7, top-k 40 | 1-6 |
| ReAct (reasoning + acting) | react.pdf (2210.03629) | Thought/Act/Observation loops; grounds CoT against hallucination; ReAct→CoT-SC switching best | 1-5 |
| Prompt compression | llmlingua.pdf (2310.05736) | Perplexity-based token dropping, up to 20x; cut demonstrations before instructions | 1, 3-5 |
| Prompt-format sensitivity | prompt-format-sensitivity.pdf (2310.11324) | Formatting swings accuracy up to 76 points; not fixed by scale/few-shot/instruction tuning; FORMATSPREAD | 1-2, 5-6 |
| Temperature effects | temperature-sampling-effects.pdf (2402.05201) | Temp 0-1 has no significant accuracy effect on problem solving; collapse above ~1.0 | 1-2, 5-6 |

## Caveats
- CoT/self-consistency gains measured on 175B-540B models — don't promise them for small local models.
- Temperature paper is MCQA/problem-solving only; temperature still matters for creative diversity and sampling-based methods (self-consistency needs T>0).
- Format-sensitivity spreads are distribution estimates from bandit sampling, not exhaustive sweeps.
